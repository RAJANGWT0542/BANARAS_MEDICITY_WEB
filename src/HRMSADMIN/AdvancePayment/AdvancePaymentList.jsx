import { Search, Download, Pencil } from 'lucide-react';

import {
  getAdvanceRequestsApi,
  updateAdvanceStatusApi,
  getDepartments,
} from '../../../Api/hrms';

import { useAuth } from '../../../hook/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

const statusClass = (status) => {
  switch (status) {
    case 'Pending':
      return 'bg-orange-100 text-orange-700';

    case 'InReview':
      return 'bg-blue-100 text-blue-700';

    case 'Approved':
      return 'bg-emerald-100 text-emerald-700';

    case 'Rejected':
      return 'bg-red-100 text-red-700';
      
    default:
      return 'bg-slate-100 text-slate-600';
  }
};

const formatDate = (dateValue) => {
  if (!dateValue) return '---';

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return '---';
  }

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
};

const formatAmount = (amount) => {
  if (amount === null || amount === undefined || amount === '') {
    return '0';
  }

  return Number(amount).toLocaleString('en-IN');
};

const AdvancePaymentList = () => {
  const [advanceRequests, setAdvanceRequests] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [departments, setDepartments] = useState([]);
  const [highlightedRowId, setHighlightedRowId] = useState(null);

  const { user } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  // ==========================================
  // Edit Advance Request
  // ==========================================
  const handleEdit = (item) => {
    // Employee details are now directly available
    // inside advance request API response.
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

  // ==========================================
  // Update Advance Status
  // ==========================================
  const handleStatusChange = async (item, status) => {
    const payload = {
      advanceRequestId: item.AdvanceRequestId,
      status: status,
      modifiedBy: user?.UserId,
      remarks: `Status changed to ${status}`,
    };
    
    try {
      const response = await updateAdvanceStatusApi(payload);

      if (response?.Status === 1) {
        // Update status in table
        setAdvanceRequests((prev) =>
          prev.map((advance) =>
            advance.AdvanceRequestId === item.AdvanceRequestId
              ? {
                  ...advance,
                  RequestStatus: status,
                }
              : advance
          )
        );

        // Highlight updated row
        setHighlightedRowId(item.AdvanceRequestId);

        setTimeout(() => {
          setHighlightedRowId(null);
        }, 2000);

        // Success toast
        toast.success(
          response?.Message || `Status changed to ${status}.`
        );
      } else {
        // Error toast from API
        toast.error(
          response?.Message || 'Failed to update advance status.'
        );
      }
    } catch (error) {
      console.error('UPDATE STATUS ERROR:', error);

      toast.error(
        error?.response?.data?.Message ||
          'Something went wrong while updating status.'
      );
    }
  };

  // ==========================================
  // Highlight Newly Created Advance Request
  // ==========================================
  useEffect(() => {
    const newAdvanceRequestId =
      location.state?.highlightAdvanceRequestId;

    if (!newAdvanceRequestId) return;

    // Highlight new request
    setHighlightedRowId(newAdvanceRequestId);

    // Remove highlight after 2 seconds
    const timer = setTimeout(() => {
      setHighlightedRowId(null);
    }, 2000);

    // Remove navigation state so refresh
    // does not highlight the same row again
    window.history.replaceState({}, document.title);

    return () => clearTimeout(timer);
  }, [location.state]);

  // ==========================================
  // Get Advance Requests
  // ==========================================
  useEffect(() => {
    const fetchAdvanceRequests = async () => {
      try {
        const advanceResponse = await getAdvanceRequestsApi(
          selectedDepartment
            ? {
                departmentId: Number(selectedDepartment),
              }
            : {}
        );

        console.log(
          'ADVANCE REQUESTS RESPONSE:',
          advanceResponse
        );

        if (
          advanceResponse?.status === 1 &&
          Array.isArray(advanceResponse?.data)
        ) {
          setAdvanceRequests(advanceResponse.data);
        }
      } catch (error) {
        console.error(
          'ADVANCE PAYMENT LIST API ERROR:',
          error
        );
      }
    };

    fetchAdvanceRequests();
  }, [selectedDepartment]);

  // ==========================================
  // Get Departments
  // ==========================================
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await getDepartments(5, 1);

        console.log(
          'DEPARTMENT RESPONSE:',
          response
        );

        if (
          response?.status === 1 &&
          Array.isArray(response?.data)
        ) {
          setDepartments(response.data);
        }
      } catch (error) {
        console.error(
          'DEPARTMENT API ERROR:',
          error
        );
      }
    };

    fetchDepartments();
  }, []);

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

          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search by Employee ID..."
              className="h-8 w-full rounded-md border border-slate-300 px-2.5 pr-8 text-[12px] outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41] sm:w-44"
            />

            <Search className="absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </div>

          <button
            type="button"
            className="flex h-8 items-center justify-center gap-1 rounded-md bg-[#042e41] px-3 text-[12px] font-semibold text-white hover:bg-[#063c53]"
          >
            <Search className="h-3.5 w-3.5" />
            Search
          </button>

          <button
            type="button"
            className="flex h-8 items-center justify-center gap-1 rounded-md bg-emerald-600 px-3 text-[12px] font-semibold text-white hover:bg-emerald-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="max-h-[470px] overflow-auto">
        <table className="min-w-[1200px] w-full">
          <thead>
            <tr className="bg-slate-50">
              <th className="px-2 py-2 text-center text-[11px] font-bold text-slate-600">#</th>

              <th className="px-2 py-2 text-left text-[11px] font-bold text-slate-600">
                Advance ID
              </th>

              <th className="px-2 py-2 text-left text-[11px] font-bold text-slate-600">Employee</th>

              <th className="px-2 py-2 text-left text-[11px] font-bold text-slate-600">
                Department
              </th>

              <th className="px-2 py-2 text-left text-[11px] font-bold text-slate-600">
                Request Date
              </th>

              <th className="px-2 py-2 text-right text-[11px] font-bold text-slate-600">
                Amount (₹)
              </th>

              <th className="px-2 py-2 text-right text-[11px] font-bold text-slate-600">
                Paid (₹)
              </th>

              <th className="px-2 py-2 text-right text-[11px] font-bold text-slate-600">
                Recovered (₹)
              </th>

              <th className="px-2 py-2 text-right text-[11px] font-bold text-slate-600">
                Outstanding (₹)
              </th>

              <th className="px-2 py-2 text-center text-[11px] font-bold text-slate-600">
                Installments
              </th>

              <th className="px-2 py-2 text-left text-[11px] font-bold text-slate-600">
                Next Deduction
              </th>

              <th className="px-2 py-2 text-center text-[11px] font-bold text-slate-600">Status</th>

              <th className="px-2 py-2 text-center text-[11px] font-bold text-slate-600">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {advanceRequests.map((item, index) => {

              return (
                <tr
                  key={item.AdvanceRequestId}
                  className={`border-t border-slate-100 transition-all duration-300 ${
                    highlightedRowId === item.AdvanceRequestId
                      ? 'bg-amber-50 ring-1 ring-amber-400'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  {/* S.No */}
                  <td className="px-2 py-2 text-center text-[10px] text-slate-600">{index + 1}</td>

                  {/* Advance ID */}
                  <td className="px-2 py-2 text-[10px] font-medium text-[#042e41]">
                    {item.AdvanceNumber || '---'}
                  </td>

                  {/* Employee */}
                  <td className="px-2 py-2 text-[10px] text-slate-700">
                    {item?.EmployeeName || '---'}
                  </td>

                  {/* Department */}
                  <td className="px-2 py-2 text-[10px] text-slate-600">
                    {item?.DepartmentName || '---'}
                  </td>

                  {/* Request Date */}
                  <td className="whitespace-nowrap px-2 py-2 text-[10px] text-slate-600">
                    {formatDate(item.RequestDate)}
                  </td>

                  {/* Amount */}
                  <td className="px-2 py-2 text-right text-[10px] text-slate-700">
                    {formatAmount(item.RequestedAmount)}
                  </td>

                  {/* Paid */}
                  <td className="px-2 py-2 text-right text-[10px] text-slate-700">
                    {formatAmount(item.TotalPaidAmount)}
                  </td>

                  {/* Recovered */}
                  <td className="px-2 py-2 text-right text-[10px] text-slate-700">
                    {formatAmount(item.TotalRecoveredAmount)}
                  </td>

                  {/* Outstanding */}
                  <td className="px-2 py-2 text-right text-[10px] font-semibold text-red-600">
                    {formatAmount(item.OutstandingAmount)}
                  </td>

                  {/* Installments */}
                  <td className="px-2 py-2 text-center text-[10px] text-slate-700">
                    {item.NumberOfInstallments ?? '---'}
                  </td>

                  {/* Next Deduction */}
                  <td className="whitespace-nowrap px-2 py-2 text-[10px] text-slate-600">
                    {formatDate(item.DeductionStartMonth)}
                  </td>

                  <td className="px-2 py-2">
                    <select
                      value={item.RequestStatus || 'Pending'}
                      onChange={(e) => handleStatusChange(item, e.target.value)}
                      className={`rounded-full px-2 py-1 text-[10px] font-medium border-none outline-none cursor-pointer ${statusClass(
                        item.RequestStatus
                      )}`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="InReview">In Review</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </td>

                  {/* Actions */}
                  <td className="px-2 py-2">
                    <div className="flex items-center justify-center gap-1">
                      {item.RequestStatus === 'Pending' && (
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => handleEdit(item)}
                          className="flex h-6 w-6 items-center justify-center rounded text-slate-600 hover:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      )}

                      {/* Approve */}
                      {/* <button
                        type="button"
                        title="Approve"
                        className="flex h-6 w-6 items-center justify-center rounded text-emerald-600 hover:bg-emerald-50"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button> */}
                    </div>
                  </td>
                </tr>
              );
            })}

            {/* No Data */}
            {advanceRequests.length === 0 && (
              <tr>
                <td colSpan="13" className="px-2 py-8 text-center text-[10px] text-slate-500">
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
          Showing {advanceRequests.length > 0 ? `1 to ${advanceRequests.length}` : '0'} of{' '}
          {advanceRequests.length} records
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
