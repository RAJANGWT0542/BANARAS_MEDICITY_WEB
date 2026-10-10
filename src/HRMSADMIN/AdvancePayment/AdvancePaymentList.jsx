import { Search, Download, Pencil } from 'lucide-react';

import { getAdvanceRequestsApi, updateAdvanceStatusApi, getDepartments } from '../../../Api/hrms';
import { downloadAdvancePaymentExcel } from "./advancePaymentExcel.js";

import { useAuth } from '../../../hook/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import Modal from '../../components/Modal';
import RecordRepaymentForm from './RecordRepaymentForm';
import StatusDropdown from './StatusDropdown';
import {formatDate} from '../../utils/dateUtils.js'



const formatAmount = (amount) => {
  if (amount === null || amount === undefined || amount === '') {
    return '0';
  }

  return Number(amount).toLocaleString('en-IN');
};

const AdvancePaymentList = ({   onStatusUpdated, onEmployeeSelect,selectedEmployeeId }) => {
  const [advanceRequests, setAdvanceRequests] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [departments, setDepartments] = useState([]);
  const [highlightedRowId, setHighlightedRowId] = useState(null);
  const [markaspaidModal, setMarkAsPaidModal] = useState(false);
  const [selectedAdvance, setSelectedAdvance] = useState(null);
  const { user, globalSearch, setGlobalSearch } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const handleEdit = (item) => {
    const employee = {
      EmployeeId: item.EmployeeId,
      EmployeeCode: item.EmployeeCode,
      EmployeeName: item.EmployeeName,
      DepartmentId: item.DepartmentId,
      DepartmentName: item.DepartmentName,
      DesignationId: item.DesignationId,
      CompanyId: item.CompanyId,
      BranchId: item.BranchId,
    };

    navigate('/advance-request-form', {
      state: {
        advanceRequest: item,
        employee: employee,
      },
    });
  };

  const handleStatusChange = async (item, status) => {
    const payload = {
      advanceRequestId: item.AdvanceRequestId,
      status,
      modifiedBy: user?.UserId,
      remarks: `Status changed to ${status}`,
    };

    try {
      const response = await updateAdvanceStatusApi(payload);

      if (response?.Status === 1 || response?.status === 1) {
        await fetchAdvanceRequests();
        onStatusUpdated?.();

        setHighlightedRowId(item.AdvanceRequestId);

        setTimeout(() => {
          setHighlightedRowId(null);
        }, 2000);

        toast.success(response?.Message || response?.message || 'Status updated successfully.');
      } else {
        toast.error(response?.Message || response?.message || 'Failed to update advance status.');
      }
    } catch (error) {
      console.error('STATUS UPDATE ERROR:', error);
      toast.error('Unable to update advance status.');
    }
  };
  useEffect(() => {
    const newAdvanceRequestId = location.state?.highlightAdvanceRequestId;

    if (!newAdvanceRequestId) return;

    setHighlightedRowId(newAdvanceRequestId);

    const timer = setTimeout(() => {
      setHighlightedRowId(null);
    }, 2000);

    window.history.replaceState({}, document.title);

    return () => clearTimeout(timer);
  }, [location.state]);

  const fetchAdvanceRequests = useCallback(async () => {
    try {
      const advanceResponse = await getAdvanceRequestsApi(
        selectedDepartment ? { departmentId: Number(selectedDepartment) } : {}
      );

      console.log('get ADVANCE request:', advanceResponse);

      if (advanceResponse?.status === 1 && Array.isArray(advanceResponse?.data)) {
        setAdvanceRequests(advanceResponse.data);
      }
    } catch (error) {
      console.error('ADVANCE PAYMENT LIST API ERROR:', error);
    }
  }, [selectedDepartment]);

  useEffect(() => {
    fetchAdvanceRequests();
  }, [fetchAdvanceRequests]);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await getDepartments(5, 1);

        console.log('DEPARTMENT RESPONSE:', response);

        if (response?.status === 1 && Array.isArray(response?.data)) {
          setDepartments(response.data);
        }
      } catch (error) {
        console.error('DEPARTMENT API ERROR:', error);
      }
    };

    fetchDepartments();
  }, []);

  const handleMarkAsPaid = (item) => {
    setSelectedAdvance(item);
    setMarkAsPaidModal(true);
  };

  const filteredAdvanceRequests = useMemo(() => {
    if (!globalSearch || !globalSearch.trim()) return advanceRequests;
    const query = globalSearch.trim().toLowerCase();

    return advanceRequests.filter((item) => {
      const employeeName = item?.EmployeeName?.toLowerCase() || '';
      const employeeCode = item?.EmployeeCode?.toLowerCase() || '';
      const departmentName = item?.DepartmentName?.toLowerCase() || '';
      const requestStatus = item?.RequestStatus?.toLowerCase() || '';
      const nextInstallmentStatus = item?.NextInstallmentStatus?.toLowerCase() || '';
      const requestedAmount = String(item?.RequestedAmount ?? '').toLowerCase();
      const paidAmount = String(item?.TotalPaidAmount ?? '').toLowerCase();
      const recoveredAmount = String(item?.TotalRecoveredAmount ?? '').toLowerCase();
      const outstandingAmount = String(item?.OutstandingAmount ?? '').toLowerCase();
      const nextInstallmentAmount = String(item?.NextInstallmentAmount ?? '').toLowerCase();
      const requestDate = item?.RequestDate ? formatDate(item.RequestDate).toLowerCase() : '';

      return (
        employeeName.includes(query) ||
        employeeCode.includes(query) ||
        departmentName.includes(query) ||
        requestStatus.includes(query) ||
        nextInstallmentStatus.includes(query) ||
        requestedAmount.includes(query) ||
        paidAmount.includes(query) ||
        recoveredAmount.includes(query) ||
        outstandingAmount.includes(query) ||
        nextInstallmentAmount.includes(query) ||
        requestDate.includes(query)
      );
    });
  }, [advanceRequests, globalSearch]);

  return (
    <section className="mt-3 rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-100 p-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Title */}
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#042e41]/10">
            <WalletIcon />
          </div>

          <h2 className="text-sm font-bold text-[#042e41]">Advance Payment List</h2>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:justify-end">
          {/* Global Search Input */}
          <div className="relative flex items-center">
            <input
              type="text"
              placeholder="Search..."
              value={globalSearch || ''}
              onChange={(e) => setGlobalSearch?.(e.target.value)}
              className="h-8 w-full rounded-md border border-slate-300 bg-white pl-8 pr-7 text-[12px] outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41] sm:w-44"
            />
            <Search className="absolute left-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
            {globalSearch && (
              <button
                type="button"
                onClick={() => setGlobalSearch?.('')}
                className="absolute right-2 text-slate-400 hover:text-slate-600 text-xs"
              >
                ×
              </button>
            )}
          </div>

          {/* Department */}
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="h-8 w-full appearance-none rounded-md border border-slate-300 bg-white px-2.5 pr-7 text-[12px] outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41] sm:w-32"
          >
            <option value="">All Departments</option>

            {departments.map((department) => (
              <option key={department.DepartmentId} value={department.DepartmentId}>
                {department.DepartmentName}
              </option>
            ))}
          </select>

          {/* Date */}
          <div className="flex items-center rounded-md border border-slate-300 bg-white px-2">
            <input
              type="date"
              defaultValue="2026-09-01"
              className="h-8 w-28 border-0 bg-transparent text-[12px] outline-none"
            />

            <span className="px-1 text-[12px] text-slate-400">-</span>

            <input
              type="date"
              defaultValue="2026-09-30"
              className="h-8 w-28 border-0 bg-transparent text-[12px] outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => downloadAdvancePaymentExcel(filteredAdvanceRequests)}
            className="flex h-8 items-center justify-center gap-1 rounded-md bg-emerald-600 px-3 text-[12px] font-semibold text-white hover:bg-emerald-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>




        </div>
      </div>

      {/* Table */}
      <div className="max-h-[470px] overflow-auto">
        <table className="min-w-[1200px] w-full whitespace-nowrap">
          <thead>
            <tr className="bg-slate-50">
              <th className=" sticky top-0 left-0 z-40 w-[60px] min-w-[60px] bg-slate-50 px-2 py-2 text-center text-xs font-bold text-slate-600">S No.</th>

              <th className="sticky top-0 left-0 z-40 w-[60px] min-w-[60px] bg-slate-50 px-2 py-2 text-left text-xs font-bold text-slate-600">Employee</th>

              <th className="sticky top-0 left-0 z-40 w-[60px] min-w-[60px] bg-slate-50 px-2 py-2 text-left text-xs font-bold text-slate-600">
                Department
              </th>

              <th className="sticky top-0 left-0 z-40 w-[60px] min-w-[60px] bg-slate-50 px-2 py-2 text-left text-xs font-bold text-slate-600">
                Request Date
              </th>

              <th className="sticky top-0 left-0 z-40 w-[60px] min-w-[60px] bg-slate-50 px-2 py-2 text-right text-xs font-bold text-slate-600">
                <span>Amount (₹)</span>
              </th>

              <th className="sticky top-0 left-0 z-40 w-[60px] min-w-[60px] bg-slate-50 px-2 py-2 text-right text-xs font-bold text-slate-600">
                Paid (₹)
              </th>

              <th className="sticky top-0 left-0 z-40 w-[60px] min-w-[60px] bg-slate-50 px-2 py-2 text-right text-xs font-bold text-slate-600">
                Recovered (₹)
              </th>

              <th className="sticky top-0 left-0 z-40 w-[60px] min-w-[60px] bg-slate-50 px-2 py-2 text-right text-xs font-bold text-slate-600">
                Outstanding (₹)
              </th>

              <th className="sticky top-0 left-0 z-40 w-[60px] min-w-[60px] bg-slate-50 px-2 py-2 text-center text-xs font-bold text-slate-600">
                Installments
              </th>

              {/* Next Installment Amount */}
              <th className="sticky top-0 left-0 z-40 w-[60px] min-w-[60px] bg-slate-50 px-2 py-2 text-right text-xs font-bold text-slate-600 whitespace-nowrap">
                <span>Next Installment (₹)</span>
              </th>

              {/* Next Installment Status */}
              <th className="sticky top-0 left-0 z-40 w-[60px] min-w-[60px] bg-slate-50 px-2 py-2 text-center text-xs font-bold text-slate-600 whitespace-nowrap">
                Installment Status
              </th>

              <th className="sticky top-0 left-0 z-40 w-[60px] min-w-[60px] bg-slate-50 px-2 py-2 text-left text-xs font-bold text-slate-600">
                Installment Date
              </th>

              <th className="sticky top-0 left-0 z-40 w-[60px] min-w-[60px] bg-slate-50 px-2 py-2 text-center text-xs font-bold text-slate-600">Status</th>

              <th className="sticky top-0 left-0 z-40 w-[60px] min-w-[60px] bg-slate-50 px-2 py-2 text-center text-xs font-bold text-slate-600">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {filteredAdvanceRequests.map((item, index) => {
              return (
                      <tr
                  key={item.AdvanceRequestId}
                  onClick={() => onEmployeeSelect?.(item.EmployeeId)}
                  className={`cursor-pointer border-t border-slate-100
                    transition-all duration-200
                    ${
                      selectedEmployeeId === item.EmployeeId
                        ? "bg-amber-100 ring-1 ring-inset ring-amber-300"
                        : "hover:bg-slate-100"
                    }
                    ${
                      highlightedRowId === item.AdvanceRequestId
                        ? "bg-amber-50 ring-1 ring-inset ring-amber-300"
                        : ""
                    }
                  `}
                >
                  {/* S.No */}
                  <td className="px-2 py-2 text-center text-[10px] text-slate-600">{index + 1}</td>

                  {/* Employee */}
                  <td className="px-2 py-2 text-xs font-medium text-slate-700">
                    {item?.EmployeeName || '---'}
                  </td>

                  {/* Department */}
                  <td className="px-2 py-2 text-xs font-medium text-slate-600">
                    {item?.DepartmentName || '---'}
                  </td>

                  {/* Request Date */}
                  <td className="whitespace-nowrap px-2 py-2 text-xs font-medium text-slate-600">
                    {formatDate(item.RequestDate)}
                  </td>

                  {/* Amount */}
                  <td className="px-2 py-2 text-right text-xs font-semibold text-slate-700">
                    {formatAmount(item.RequestedAmount)}
                  </td>

                  {/* Paid */}
                  <td className="px-2 py-2 text-right text-xs font-medium] text-slate-700">
                    {formatAmount(item.TotalPaidAmount)}
                  </td>

                  {/* Recovered */}
                  <td className="px-2 py-2 text-right text-xs font-medium text-slate-700">
                    {formatAmount(item.TotalRecoveredAmount)}
                  </td>

                  {/* Outstanding */}
                  <td className="px-2 py-2 text-right text-xs font-medium text-red-600">
                    {formatAmount(item.OutstandingAmount)}
                  </td>

                  {/* Installments */}
                  <td className="px-2 py-2 text-center text-xs font-medium text-slate-700">
                    {item.NumberOfInstallments ?? '---'}
                  </td>

                  {/* Next Installment Amount */}
                  <td className="px-2 py-2 text-right text-xs font-medium text-slate-700 whitespace-nowrap">
                    ₹{formatAmount(item.NextInstallmentAmount)}
                  </td>

                  {/* Next Installment Status */}
                  <td className="px-2 py-2 text-center whitespace-nowrap">
                    {item?.NextInstallmentStatus && (
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          item.NextInstallmentStatus === 'Pending'
                            ? 'bg-orange-100 text-orange-700'
                            : item.NextInstallmentStatus === 'Paid'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item?.NextInstallmentStatus}
                      </span>
                    )}
                  </td>

                  {/* Next Deduction */}
                  <td className="whitespace-nowrap px-2 py-2 text-xs font-medium text-slate-600">
                    {item.NextInstallmentDate == null ? '' : formatDate(item.NextInstallmentDate)}
                  </td>

                  <td className="px-2 py-2">
                    <StatusDropdown
                      value={item.RequestStatus || 'Pending'}
                      onChange={(status) => handleStatusChange(item, status)}
                    />
                  </td>

                  {/* Actions */}
                  <td className="px-3 py-2">
                    <div className="flex min-w-max items-center justify-center gap-3">
                      {/* Edit Pending Request */}
                      {item.RequestStatus === 'Pending' && (
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => handleEdit(item)}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-slate-600 hover:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      )}

                      {/* Mark as Approved */}
                      {item.RequestStatus === 'Approved' && item.RepaymentId && (
                        <button
                          onClick={() => handleMarkAsPaid(item)}
                          className="addButton inline-flex items-center justify-center whitespace-nowrap rounded-md px-1 py-1 !text-[11px] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0"
                        >
                          Mark as Paid
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}

            {/* No Data */}
            {filteredAdvanceRequests.length === 0 && (
              <tr>
                <td colSpan="14" className="px-2 py-8 text-center text-[10px] text-slate-500">
                  No advance requests found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-2 border-t border-slate-100 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[10px] text-slate-500">
          Showing {filteredAdvanceRequests.length > 0 ? `1 to ${filteredAdvanceRequests.length}` : '0'} of{' '}
          {filteredAdvanceRequests.length} records
        </p>

        <div className="flex items-center gap-1">
          <button
            type="button"
            className="h-7 rounded border border-slate-200 px-2 text-[10px] text-slate-500"
          >
            Previous
          </button>

          <button
            type="button"
            className="h-7 w-7 rounded bg-[#042e41] text-[10px] font-semibold text-white"
          >
            1
          </button>

          <button
            type="button"
            className="h-7 rounded border border-slate-200 px-2 text-[10px] text-slate-500"
          >
            Next
          </button>
        </div>
      </div>

            <Modal
              isOpen={markaspaidModal}
              title="Mark As Paid"
              maxWidth="max-w-3xl"
              onClose={() => {
                setMarkAsPaidModal(false);
                setSelectedAdvance(null);
              }}
            >
              {selectedAdvance && (
                <RecordRepaymentForm
                  advanceRequest={selectedAdvance}
                  onClose={() => {
                    setMarkAsPaidModal(false);
                    setSelectedAdvance(null);
                  }}
                  onSuccess={fetchAdvanceRequests}
                />
              )}
            </Modal>
          </section>
        );
      };

/* Small custom icon */
      const WalletIcon = () => {
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-4 w-4 text-[#042e41]"
          >
            <rect x="3" y="5" width="18" height="15" rx="2" />

            <path d="M3 8h18" />

            <path d="M16 13h3" />
          </svg>
        );
      };

export default AdvancePaymentList;
