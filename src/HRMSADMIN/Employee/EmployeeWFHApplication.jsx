// EmployeeWFHApplication.js
import React, { useEffect, useState, useMemo } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import {
  Search,
  X,
  Calendar,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  AlertCircle,
  Filter,
  User,
} from 'lucide-react';
import { toast } from 'react-toastify';
import Modal from '../../components/Modal';
import {
  approveWorkFromHomes,
  getEmployeeWorkFromHomeApplication,
  readWFHapplication,
} from '../../../Api/hrms';
import { getProfileImage } from '../../utils/imgeUtils';
import DateRangePicker from '../../utils/DateRangePicker';
import GlobalLoader from '../../components/GlobalLoader';

function EmployeeWFHApplication() {
  const [wfhData, setWfhData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const { fromDate, toDate, user, refreshApp, setDateRange, globalSearch, setGlobalSearch } =
    useAuth();

  // Effect to fetch data when dates change
  useEffect(() => {
    if (fromDate && toDate) {
      getAllWFHapplication();
    }
  }, [fromDate, toDate]);

  const getAllWFHapplication = async () => {
    const payload = {
      appliedFromDate: fromDate,
      appliedToDate: toDate,
    };
    try {
      setLoading(true);
      const response = await getEmployeeWorkFromHomeApplication(payload);
      console.log('wfh:', response);
      if (response.status === 1) {
        setWfhData(response.data || []);
      }
    } catch (error) {
      console.log('wfh error:', error);
      toast.error('Failed to fetch WFH applications');
    } finally {
      setLoading(false);
    }
  };

  // Handle date range change - This updates the dates in AuthContext
  const handleDateChange = (newFromDate, newToDate) => {
    console.log('Date changed:', newFromDate, newToDate);

    setDateRange({
      fromDate: newFromDate,
      toDate: newToDate,
    });

    // The useEffect will automatically trigger a re-fetch
    // But we can also manually refresh if needed
    // getAllWFHapplication()
  };

  // Filter data based on search term and status filter
  const filteredData = useMemo(() => {
    let data = wfhData;

    if (filterStatus !== 'all') {
      data = data.filter(
        (item) => item.ApprovalStatus?.toLowerCase() === filterStatus.toLowerCase()
      );
    }

    const searchVal = (globalSearch || '').trim();
    if (searchVal) {
      const searchLower = searchVal.toLowerCase();
      data = data.filter((item) => {
        const employeeName = (item.EmployeeName || '').toLowerCase();
        const employeeCode = (item.EmployeeCode || '').toLowerCase();
        const department = (item.DepartmentName || '').toLowerCase();
        const designation = (item.DesignationName || '').toLowerCase();
        const reason = (item.Reason || '').toLowerCase();

        return (
          employeeName.includes(searchLower) ||
          employeeCode.includes(searchLower) ||
          department.includes(searchLower) ||
          designation.includes(searchLower) ||
          reason.includes(searchLower)
        );
      });
    }

    return data;
  }, [wfhData, globalSearch, filterStatus]);

  const formatDate = (dateTime) => {
    if (!dateTime) return '-';
    const date = new Date(dateTime);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime) return '-';
    const date = new Date(dateTime);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status) => {
    const styles = {
      Pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      Approved: 'bg-green-100 text-green-800 border-green-200',
      Rejected: 'bg-red-100 text-red-800 border-red-200',
    };
    return styles[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusIcon = (status) => {
    const icons = {
      Pending: <Clock size={14} className="text-yellow-600" />,
      Approved: <CheckCircle size={14} className="text-green-600" />,
      Rejected: <XCircle size={14} className="text-red-600" />,
    };
    return icons[status] || <AlertCircle size={14} className="text-gray-600" />;
  };

  const handleViewDetails = async (request) => {
    const payload = {
      workFromHomeId: request?.WorkFromHomeId,
    };
    try {
      const response = await readWFHapplication(payload);
      console.log('read wfh:', response);
      setSelectedRequest(request);
      setIsModalOpen(true);
      refreshApp();
    } catch (error) {
      toast.error('server error');
    }
  };

  const handleApproveReject = async (actionType) => {
    if (!selectedRequest) return;

    setSubmitting(true);
    try {
      const payload = {
        workFromHomeId: selectedRequest.WorkFromHomeId,
        approvedBy: user?.UserId || 0,
        actionType: actionType,
      };

      const response = await approveWorkFromHomes(payload);
      console.log('Approval response:', response);
      if (response.status === 1) {
        toast.success(
          response.message || `Request ${actionType === 1 ? 'approved' : 'rejected'} successfully!`
        );
        setIsModalOpen(false);
        setSelectedRequest(null);
        getAllWFHapplication();
      } else {
        toast.error(response.message || 'Failed to process request');
      }
    } catch (error) {
      console.log('Approval error:', error);
      toast.error('Error processing request');
    } finally {
      setSubmitting(false);
    }
  };

  const clearSearch = () => {
    if (setGlobalSearch) setGlobalSearch('');
  };

  // Details Modal Component
  const DetailsModal = ({ isOpen, onClose, data }) => {
    if (!isOpen || !data) return null;

    return (
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Work From Home Request Details"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
            <div className="h-14 w-14 rounded-full bg-gradient-to-r from-[#042E41] to-[#063a52] flex items-center justify-center !text-white font-bold text-xl overflow-hidden flex-shrink-0">
              {data?.ProfilePhoto ? (
                <img
                  src={getProfileImage(data.ProfilePhoto)}
                  alt={data?.EmployeeName || 'Employee'}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.textContent =
                      data?.EmployeeName?.charAt(0)?.toUpperCase() || '?';
                    e.target.parentElement.className =
                      'h-14 w-14 rounded-full bg-gradient-to-r from-[#042E41] to-[#063a52] flex items-center justify-center text-white font-bold text-xl flex-shrink-0';
                  }}
                />
              ) : (
                data?.EmployeeName?.charAt(0)?.toUpperCase() || '?'
              )}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{data.EmployeeName}</h3>
              <p className="text-sm text-gray-500">{data.EmployeeCode}</p>
              <div className="flex flex-wrap gap-2 mt-1">
                <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full">
                  {data.DepartmentName}
                </span>
                <span className="text-xs px-2 py-0.5 bg-purple-50 text-purple-700 rounded-full">
                  {data.DesignationName}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm text-gray-600">Status</span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(data.ApprovalStatus)}`}
            >
              {data.ApprovalStatus}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">From Date</p>
              <p className="text-sm font-medium text-gray-900">{formatDate(data.FromDate)}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">To Date</p>
              <p className="text-sm font-medium text-gray-900">{formatDate(data.ToDate)}</p>
            </div>
          </div>

          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 mb-1">Reason</p>
            <p className="text-sm text-gray-900">{data.Reason || 'No reason provided'}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">Applied On</p>
              <p className="text-sm font-medium text-gray-900">
                {formatDateTime(data.CreatedDate)}
              </p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">Branch</p>
              <p className="text-sm font-medium text-gray-900">{data.BranchName || 'N/A'}</p>
            </div>
          </div>

          {data.ApprovalStatus === 'Pending' && (
            <div className="flex gap-3 pt-4 border-t border-gray-200">
              <button
                onClick={() => handleApproveReject(1)}
                disabled={submitting}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle size={18} />
                    Approve
                  </>
                )}
              </button>
              <button
                onClick={() => handleApproveReject(2)}
                disabled={submitting}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <XCircle size={18} />
                    Reject
                  </>
                )}
              </button>
            </div>
          )}

          {(data.ApprovalStatus === 'Approved' || data.ApprovalStatus === 'Rejected') && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">Approved/Rejected By</p>
              <p className="text-sm font-medium text-gray-900">{data.ApprovedByName || 'N/A'}</p>
              {data.ApprovedDate && (
                <p className="text-xs text-gray-500 mt-1">
                  On: {formatDateTime(data.ApprovedDate)}
                </p>
              )}
            </div>
          )}
        </div>
      </Modal>
    );
  };

  if (loading) {
    return <GlobalLoader />;
  }

  return (
    <div className="mx-auto">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Left: title */}
        <div>
          <h1 className="text-md font-bold text-gray-800">Work From Home Applications</h1>
          <p className="text-xs text-gray-600 mt-1">Total Applications: {wfhData.length}</p>
        </div>

        {/* Right: filters */}
        <div className="flex flex-wrap items-center gap-3">
          <DateRangePicker
            fromDate={fromDate}
            toDate={toDate}
            onDateChange={handleDateChange}
            modal={true}
          />

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Filter size={16} className="text-gray-400" />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="pl-9 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042E41] focus:border-[#042E41] outline-none transition-colors text-sm appearance-none bg-white"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <button
            onClick={getAllWFHapplication}
            className="px-4 py-2 bg-[#042E41] text-white rounded-lg hover:bg-[#063a52] transition-colors text-sm font-medium flex items-center justify-center gap-2"
          >
            <Calendar size={16} />
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date Range
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.length > 0 ? (
                filteredData.map((item) => (
                  <tr key={item.WorkFromHomeId} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-14 xs rounded-full bg-gradient-to-r from-[#042E41] to-[#063a52] flex items-center justify-center text-white font-bold text-xl overflow-hidden flex-shrink-0">
                          {item?.ProfilePhoto ? (
                            <img
                              src={getProfileImage(item.ProfilePhoto)}
                              alt={item?.EmployeeName || 'Employee'}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.parentElement.textContent =
                                  item?.EmployeeName?.charAt(0)?.toUpperCase() || '?';
                                e.target.parentElement.className =
                                  'h-14 w-14 rounded-full bg-gradient-to-r from-[#042E41] to-[#063a52] flex items-center justify-center text-white font-bold text-xl flex-shrink-0';
                              }}
                            />
                          ) : (
                            <span className="text-xs !text-white">
                              {item?.EmployeeName?.charAt(0)?.toUpperCase() || '?'}
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-medium text-gray-900">
                            {item.EmployeeName || '-'}
                          </div>
                          <div className="text-xs text-gray-500">{item.EmployeeCode || '-'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <div className="text-sm text-gray-900">{item.DepartmentName || '-'}</div>
                        <div className="text-xs text-gray-500">{item.DesignationName || '-'}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-gray-900">{formatDate(item.FromDate)}</div>
                      <div className="text-xs text-gray-500">to {formatDate(item.ToDate)}</div>
                    </td>
                    <td
                      onClick={() => handleViewDetails(item)}
                      className="px-4 py-3 cursor-pointer group"
                     >
                      <div className="flex flex-col gap-1">
                        {/* Status badge */}
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-semibold rounded-full border w-fit ${getStatusBadge(
                            item.ApprovalStatus
                          )}`}
                        >
                          <span className="flex-shrink-0">
                            {getStatusIcon(item.ApprovalStatus)}
                          </span>
                          <span className="tracking-wide">{item.ApprovalStatus || 'Unknown'}</span>
                        </span>

                        {/* Approved by */}
                        {item?.ApprovedByUserName ? (
                          <div className="flex flex-col gap-0.5 text-[10px] text-gray-600">
                            {/* Row 1: icon + Action By + name */}
                            <div className="flex items-center gap-1.5">
                              <User
                                size={10}
                                className="text-gray-400 flex-shrink-0"
                                aria-hidden="true"
                              />
                              <span className="text-gray-400 italic whitespace-nowrap">
                                Action By:{' '}
                                <span
                                  className="font-medium text-gray-400 capitalize truncate max-w-[140px] inline-block align-bottom"
                                  title={item?.ApprovedByUserName}
                                >
                                  {item?.ApprovedByUserName}
                                </span>
                              </span>
                            </div>

                            {/* Row 2: date, indented under the name */}
                            {item?.ApprovedDate && (
                              <div className="flex items-center gap-1.5  text-gray-400 italic">
                                <Clock
                                  size={10}
                                  className="text-gray-400 flex-shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="whitespace-nowrap">
                                  {formatDateTime(item?.ApprovedDate)}
                                </span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 italic">Not approved yet</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <FileText size={32} className="text-gray-300" />
                      <span>No work from home applications found</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <DetailsModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedRequest(null);
        }}
        data={selectedRequest}
      />
    </div>
  );
}

export default EmployeeWFHApplication;
