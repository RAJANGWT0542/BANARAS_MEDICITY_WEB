import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, ArrowLeft, Loader2, Clock, Check, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-toastify';

import {
    getAdvancePaymentApprovedRequestApi,
  updateAdvanceStatusApi,
} from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import StatusDropdown from './StatusDropdown';
import { formatDate } from '../../utils/dateUtils.js';
import AdvancePageHeader from './AdvancePageHeader';

const formatAmount = (amount) => {
  if (amount === null || amount === undefined || amount === '') return '0';
  return Number(amount).toLocaleString('en-IN');
};

function AdvancePaymentApprovedRequest() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, globalSearch } = useAuth();

  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filter states
  const [selectedYear, setSelectedYear] = useState(
    location?.state?.selectedYear || location?.state?.financialYearStart || '2026'
  );
  const [departmentId, setDepartmentId] = useState(location?.state?.departmentId || '');
  const [employeeId, setEmployeeId] = useState('');

  // Fetch pending requests from API using selectedYear & departmentId
  const fetchPendingRequests = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getAdvancePaymentApprovedRequestApi(
        selectedYear,
        employeeId || undefined,
        departmentId ? Number(departmentId) : undefined
      );

      console.log('ADVANCE PENDING LIST RESPONSE:', response);

      if (response?.status === 1 && Array.isArray(response?.data)) {
        setPendingRequests(response.data);
      } else if (Array.isArray(response)) {
        setPendingRequests(response);
      } else {
        setPendingRequests([]);
      }
    } catch (error) {
      console.error('ADVANCE PENDING LIST API ERROR:', error);
      toast.error('Unable to fetch pending advance requests.');
    } finally {
      setLoading(false);
    }
  }, [selectedYear, employeeId, departmentId]);

  useEffect(() => {
    fetchPendingRequests();
  }, [fetchPendingRequests]);

  // Handle status update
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
        await fetchPendingRequests();
        toast.success(response?.Message || response?.message || 'Status updated successfully.');
      } else {
        toast.error(response?.Message || response?.message || 'Failed to update advance status.');
      }
    } catch (error) {
      console.error('STATUS UPDATE ERROR:', error);
      toast.error('Unable to update advance status.');
    }
  };

  // Filtered requests based on search term & globalSearch
  const filteredRequests = useMemo(() => {
    const query = (globalSearch || '').trim().toLowerCase();
    if (!query) return pendingRequests;

    return pendingRequests.filter((item) => {
      const employeeName = item?.EmployeeName?.toLowerCase() || '';
      const employeeCode = item?.EmployeeCode?.toLowerCase() || '';
      const deptName = item?.DepartmentName?.toLowerCase() || '';
      const reason = item?.Reason?.toLowerCase() || item?.Remarks?.toLowerCase() || '';
      const status = item?.RequestStatus?.toLowerCase() || item?.Status?.toLowerCase() || '';
      const amount = String(item?.RequestedAmount ?? '').toLowerCase();
      const dateStr = item?.RequestDate ? formatDate(item.RequestDate).toLowerCase() : '';

      return (
        employeeName.includes(query) ||
        employeeCode.includes(query) ||
        deptName.includes(query) ||
        reason.includes(query) ||
        status.includes(query) ||
        amount.includes(query) ||
        dateStr.includes(query)
      );
    });
  }, [pendingRequests, globalSearch]);

  return (
    <div className="min-h-screen bg-slate-50 p-2 sm:p-3 lg:p-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            title="Go back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-[#042e41] flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-[#042e41]" />
              Approved Advance Requests
            </h1>
            <p className="text-xs text-slate-500">
              Here is the list of approved requests for advance payment
            </p>
          </div>
        </div>

        
      </div>

      {/* Advance Page Header for selecting Year and Department */}
      <AdvancePageHeader
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        selectedDepartment={departmentId}
        setSelectedDepartment={setDepartmentId}
        advanceRequests={filteredRequests}
      />

      {/* Main Table Card */}
      <section className="rounded-lg border border-slate-200 bg-white shadow-sm mt-1">
        <div className="max-h-[520px] overflow-auto">
          <table className="min-w-[1000px] w-full whitespace-nowrap">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="sticky top-0 z-20 bg-slate-50 px-3 py-2.5 text-center text-xs font-bold text-slate-600">
                  S No.
                </th>
                <th className="sticky top-0 z-20 bg-slate-50 px-3 py-2.5 text-left text-xs font-bold text-slate-600">
                  Employee
                </th>
                <th className="sticky top-0 z-20 bg-slate-50 px-3 py-2.5 text-left text-xs font-bold text-slate-600">
                  Department
                </th>
                <th className="sticky top-0 z-20 bg-slate-50 px-3 py-2.5 text-left text-xs font-bold text-slate-600">
                  Request Date
                </th>
                <th className="sticky top-0 z-20 bg-slate-50 px-3 py-2.5 text-right text-xs font-bold text-slate-600">
                  Amount (₹)
                </th>
                <th className="sticky top-0 z-20 bg-slate-50 px-3 py-2.5 text-center text-xs font-bold text-slate-600">
                  Installments
                </th>
                <th className="sticky top-0 z-20 bg-slate-50 px-3 py-2.5 text-left text-xs font-bold text-slate-600">
                  Reason / Remarks
                </th>
                <th className="sticky top-0 z-20 bg-slate-50 px-3 py-2.5 text-center text-xs font-bold text-slate-600">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-3 py-10 text-center text-slate-500">
                    <div className="flex items-center justify-center gap-2 text-xs font-medium">
                      <Loader2 className="h-4 w-4 animate-spin text-[#042e41]" />
                      Loading pending advance requests...
                    </div>
                  </td>
                </tr>
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-3 py-10 text-center text-xs text-slate-500">
                    No pending advance requests found.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((item, index) => (
                  <tr
                    key={item.AdvanceRequestId || index}
                    className="border-t border-slate-100 hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-3 py-2.5 text-center text-xs text-slate-600 font-medium">
                      {index + 1}
                    </td>

                    <td className="px-3 py-2.5 text-xs font-semibold text-slate-700">
                      <div>{item?.EmployeeName || '---'}</div>
                      {item?.EmployeeCode && (
                        <div className="text-[10px] text-slate-400 font-normal">
                          {item.EmployeeCode}
                        </div>
                      )}
                    </td>

                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      {item?.DepartmentName || '---'}
                    </td>

                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      {formatDate(item?.RequestDate)}
                    </td>

                    <td className="px-3 py-2.5 text-right text-xs font-bold text-[#042e41]">
                      {formatAmount(item?.RequestedAmount)}
                    </td>

                    <td className="px-3 py-2.5 text-center text-xs text-slate-600">
                      {item?.NumberOfInstallments ?? '---'}
                    </td>

                    <td className="px-3 py-2.5 text-xs text-slate-600 max-w-[200px] truncate">
                      {item?.Reason || item?.Remarks || '---'}
                    </td>

                    <td className="px-3 py-2.5 text-center">
                      <StatusDropdown
                        value={item?.RequestStatus || item?.Status || 'Pending'}
                        onChange={(status) => handleStatusChange(item, status)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-2 border-t border-slate-100 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Showing {filteredRequests.length > 0 ? `1 to ${filteredRequests.length}` : '0'} of{' '}
            {filteredRequests.length} records
          </p>
        </div>
      </section>
    </div>
  );
}

export default AdvancePaymentApprovedRequest;
