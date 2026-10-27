import React, { useState, useEffect } from 'react';
import {
  FiSearch,
  FiX,
  FiClock,
  FiFileText,
  FiCheckCircle,
  FiXCircle,
  FiClock as FiClockIcon,
} from 'react-icons/fi';

import {
  DateRangePicker as ReactDateRangePicker,
  Calendar,
} from 'react-date-range';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import {
  getEmployeeLeaveApplications,
  handleLeaveApplicationStatusApi,
  markLeaveApplicationAsReadApi,
} from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import { formatDateTime, formatDisplayDate } from '../../utils/dateUtils';
import GlobalLoader, { InlineLoader } from '../../components/GlobalLoader';
import { Clock, User } from 'lucide-react';

const EmployeeLeaveApplication = () => {
  const { user, fromDate, toDate, refreshApp, globalSearch, setGlobalSearch } = useAuth();
  const [loading, setLoading] = useState(false);
  const [leaveApplications, setLeaveApplications] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedLeaveType, setSelectedLeaveType] = useState('All');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [approvalRemarks, setApprovalRemarks] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusAction, setStatusAction] = useState(''); // "approve" or "reject"
  const departmentId=user?.DepartmentId
  const roleName=user?.RoleName

  // DATE RANGE STATE - Initialize with fromDate/toDate from Auth
  const [dateRange, setDateRange] = useState([
    {
      startDate: fromDate
        ? new Date(fromDate)
        : new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      endDate: toDate ? new Date(toDate) : new Date(),
      key: 'selection',
    },
  ]);


const [startCalendarDate, setStartCalendarDate] = useState(
  () => new Date(dateRange[0].startDate)
);

const [endCalendarDate, setEndCalendarDate] = useState(
  () => new Date(dateRange[0].endDate)
);



  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 50,
    totalRecords: 0,
    totalPages: 0,
  });

  // GET DEFAULT DATE RANGE (Fallback)
  const getDefaultDateRange = () => {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { startDate, endDate };
  };

  // FETCH LEAVE APPLICATIONS
  const fetchLeaveApplications = async (startDate, endDate, page = 1) => {
    setLoading(true);

    // Use provided dates or fallback to dateRange state
    const start = startDate || dateRange[0]?.startDate;
    const end = endDate || dateRange[0]?.endDate;


    console.log(departmentId,roleName)

    try {
      const response = await getEmployeeLeaveApplications({
        employeeId: null,
        fromDate: start ? formatDateForApi(start) : fromDate,
        toDate: end ? formatDateForApi(end) : toDate,
        pageNumber: page,
        pageSize: pagination.pageSize,
        departmentId: departmentId,
        roleName: roleName,
      });

      console.log('Leave Applications Response:', response);

      if (response?.status === 1 && response?.data) {
        const records = Array.isArray(response.data.records) ? response.data.records : [];

        setLeaveApplications(records);
        setFilteredData(records);

        setPagination({
          currentPage: response.data.currentPage || page,
          pageSize: response.data.pageSize || pagination.pageSize,
          totalRecords: response.data.totalRecords || records.length,
          totalPages: response.data.totalPages || 1,
        });
      } else {
        setLeaveApplications([]);
        setFilteredData([]);
        setPagination({
          currentPage: 1,
          pageSize: pagination.pageSize,
          totalRecords: 0,
          totalPages: 0,
        });
      }
    } catch (error) {
      console.error(
        'Error fetching leave applications:',
        error?.response?.data || error?.message || error
      );
      setLeaveApplications([]);
      setFilteredData([]);
    } finally {
      setLoading(false);
    }
  };

  // FORMAT DATE FOR API
  const formatDateForApi = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // INITIAL FETCH - Use fromDate/toDate from Auth
  useEffect(() => {
    // If fromDate and toDate are available from Auth, use them
    if (fromDate && toDate) {
      const startDate = new Date(fromDate);
      const endDate = new Date(toDate);

      setDateRange([
        {
          startDate: startDate,
          endDate: endDate,
          key: 'selection',
        },
      ]);

      fetchLeaveApplications(startDate, endDate, 1);
    } else {
      // Fallback to default range
      const defaultRange = getDefaultDateRange();
      setDateRange([
        {
          startDate: defaultRange.startDate,
          endDate: defaultRange.endDate,
          key: 'selection',
        },
      ]);
      fetchLeaveApplications(defaultRange.startDate, defaultRange.endDate, 1);
    }
  }, []); // Run only once on mount

  // APPLY FILTERS
  useEffect(() => {
    applyFilters();
  }, [globalSearch, selectedStatus, selectedLeaveType, leaveApplications]);

  // APPLY FILTER FUNCTION
  const applyFilters = () => {
    if (!leaveApplications || !Array.isArray(leaveApplications) || leaveApplications.length === 0) {
      setFilteredData([]);
      return;
    }

    let filtered = [...leaveApplications];

    // SEARCH
    const searchLower = globalSearch?.trim()?.toLowerCase() || '';
    if (searchLower) {
      filtered = filtered.filter((item) => {
        const employeeName = String(item?.EmployeeName || '').toLowerCase();
        const employeeCode = String(item?.EmployeeCode || '').toLowerCase();
        const leaveName = String(item?.LeaveName || '').toLowerCase();
        const reason = String(item?.Reason || '').toLowerCase();
        const status = String(item?.Status || '').toLowerCase();
        return (
          employeeName.includes(searchLower) ||
          employeeCode.includes(searchLower) ||
          leaveName.includes(searchLower) ||
          reason.includes(searchLower) ||
          status.includes(searchLower)
        );
      });
    }

    // STATUS
    if (selectedStatus !== 'All') {
      filtered = filtered.filter(
        (item) => String(item?.Status || '').toLowerCase() === selectedStatus.toLowerCase()
      );
    }

    // LEAVE TYPE
    if (selectedLeaveType !== 'All') {
      filtered = filtered.filter((item) => item?.LeaveName === selectedLeaveType);
    }

    setFilteredData(filtered);
  };

  // HANDLE DATE APPLY - Use manually selected dates
  const handleDateApply = () => {
    const { startDate, endDate } = dateRange[0];
    setShowDateFilter(false);
    fetchLeaveApplications(startDate, endDate, 1);
  };



const handleStartCalendarChange = (date) => {
  setDateRange((prev) => [
    {
      ...prev[0],
      startDate: date,
      endDate: date > prev[0].endDate ? date : prev[0].endDate,
      key: "selection",
    },
  ]);
};

const handleEndCalendarChange = (date) => {
  setDateRange((prev) => [
    {
      ...prev[0],
      startDate: prev[0].startDate,
      endDate: date < prev[0].startDate ? prev[0].startDate : date,
      key: "selection",
    },
  ]);
};




  // HANDLE DATE CLEAR - Reset to Auth dates or default
  const handleDateClear = () => {
    let startDate, endDate;

    if (fromDate && toDate) {
      // Reset to Auth dates
      startDate = new Date(fromDate);
      endDate = new Date(toDate);
    } else {
      // Reset to default range
      const defaultRange = getDefaultDateRange();
      startDate = defaultRange.startDate;
      endDate = defaultRange.endDate;
    }

    setDateRange([
      {
        startDate: startDate,
        endDate: endDate,
        key: 'selection',
      },
    ]);
    setShowDateFilter(false);
    fetchLeaveApplications(startDate, endDate, 1);
  };

  // CLEAR FILTERS
  const clearFilters = () => {
    if (setGlobalSearch) setGlobalSearch('');
    setSelectedStatus('All');
    setSelectedLeaveType('All');
  };

  // HANDLE STATUS CLICK - OPEN MODAL
  const handleStatusClick = async (application) => {
    if (!application) return;
    const status = String(application?.Status || '').toLowerCase();
    if (status !== 'pending') {
      return;
    }

    setSelectedApplication(application);
    setApprovalRemarks('');
    setStatusAction('');
    setShowStatusModal(true);

    try {
      await markLeaveApplicationAsReadApi(application.LeaveApplicationId);
      refreshApp();
    } catch (error) {
      console.error('Error marking leave application as read:', error);
    }
  };

  // HANDLE STATUS UPDATE
  const handleStatusUpdate = async (action) => {
    if (!selectedApplication) return;

    setUpdatingStatus(true);
    setStatusAction(action);

    const payload = {
      leaveApplicationId: selectedApplication?.LeaveApplicationId || 0,
      status: action === 'approve' ? 'Approved' : 'Rejected',
      approvalRemarks: approvalRemarks.trim() || 'No remarks provided',
      actionBy: user?.UserId,
    };

    console.log('Status Update Payload:', payload);

    try {
      const response = await handleLeaveApplicationStatusApi(payload);
      console.log('Status updated successfully:', response);
      setShowStatusModal(false);
      setSelectedApplication(null);
      setApprovalRemarks('');
      setStatusAction('');
      fetchLeaveApplications(dateRange[0].startDate, dateRange[0].endDate, pagination.currentPage);
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status. Please try again.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200 cursor-pointer hover:bg-yellow-200';
      case 'rejected':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  // GET STATUS ICON
  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return <FiCheckCircle className="text-green-600" size={18} />;
      case 'pending':
        return <FiClockIcon className="text-yellow-600" size={18} />;
      case 'rejected':
        return <FiXCircle className="text-red-600" size={18} />;
      default:
        return <FiClock className="text-gray-600" size={18} />;
    }
  };

  // RENDER
  return (
    <div className="min-h-screen ">
      <div className="mx-auto w-full">
        <div className=" flex flex-row justify-between  items-center ">
          <div className="mb-2">
            <h1 className="text-md md:text-md font-bold text-gray-800">Leave Applications</h1>
            <p className="text-xs text-gray-500 ">View and manage your leave requests</p>
            <p className="text-[8px] text-gray-500 mt-1 ml-1 mb-2">
              {filteredData.length} application{filteredData.length !== 1 ? 's' : ''} found
            </p>
          </div>
          <div className="flex flex-wrap gap-2 ">
            {['All', 'Pending', 'Approved', 'Rejected'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setSelectedStatus(status)}
                className={`
                px-4 py-1.5 rounded-full text-sm font-medium transition pointer
                ${
                  selectedStatus === status
                    ? 'bg-[#032e40] text-white'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }
              `}
              >
                {status}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowDateFilter(true)}
            className="flex pointer addButton items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:border-[#032e40] transition"
          >
            {/* <FaCalendarAlt size={18} /> */}
            <span className="text-sm font-semibold">Date Range</span>
          </button>
        </div>

        {/* LOADING STATE */}
        {loading ? (
          <GlobalLoader message="Loading leave applications..." />
        ) : (
          <>
            {filteredData.length === 0 ? (
              <div className="text-center py-16">
                <FiFileText size={64} className="text-gray-300 mx-auto" />
                <h3 className="text-lg font-semibold text-gray-700 mt-4">
                  No leave applications found
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {globalSearch || selectedStatus !== 'All' || selectedLeaveType !== 'All'
                    ? 'Try adjusting your search or filters'
                    : 'No leave applications available for the selected period'}
                </p>
                {(globalSearch || selectedStatus !== 'All' || selectedLeaveType !== 'All') && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 bg-[#032e40] px-6 py-2 rounded-lg text-white font-semibold hover:bg-[#032e40]/90 transition"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              /* TABLE */
              <div className="bg-white rounded-2xl border border-gray-200 shadow-md overflow-hidden">
                <div className="max-h-[calc(100vh-200px)] overflow-y-auto overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Employee
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Type
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          From Date
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          To Date
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Applied On
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredData.map((application, index) => (
                        <tr
                          key={application?.LeaveApplicationId || index}
                          className="hover:bg-gray-50 transition"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex flex-col">
                              <span className="font-medium text-gray-800">
                                {application?.EmployeeName || 'Unknown'}
                              </span>
                              <span className="text-xs text-gray-500">
                                {application?.EmployeeCode || 'N/A'}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-gray-800">{application?.LeaveName || 'N/A'}</span>
                            <span className="text-xs text-gray-400 ml-1">
                              ({application?.LeaveCode || 'N/A'})
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                            {formatDisplayDate(application?.FromDate)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                            {formatDisplayDate(application?.ToDate)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap align-middle">
                            <div className="flex flex-col items-start gap-1.5">
                              {/* Status badge */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (application?.Status?.toLowerCase() === 'pending') {
                                    handleStatusClick(application);
                                  }
                                }}
                                disabled={application?.Status?.toLowerCase() !== 'pending'}
                                className={`
                                  inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full
                                  text-xs font-semibold border transition
                                  ${getStatusStyle(application?.Status)}
                                  ${
                                    application?.Status?.toLowerCase() === 'pending'
                                      ? 'cursor-pointer hover:shadow-sm hover:opacity-90'
                                      : 'cursor-default'
                                  }
                                `}
                                title={
                                  application?.Status?.toLowerCase() === 'pending'
                                    ? 'Click to update status'
                                    : ''
                                }
                              >
                                <span className="flex-shrink-0">
                                  {getStatusIcon(application?.Status)}
                                </span>
                                <span className="tracking-wide">
                                  {application?.Status || 'Unknown'}
                                </span>
                              </button>

                              {application?.ApprovedByName ? (
                                <div className="flex flex-col gap-1 text-[10px] text-gray-500">
                                  {/* Action By row */}
                                  <div className="flex items-center gap-1.5">
                                    <User
                                      size={10}
                                      className="text-gray-400 flex-shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span className="text-gray-400 italic">
                                      Action By:{' '}
                                      <span
                                        className="font-medium text-gray-400 truncate max-w-[140px] inline-block align-bottom"
                                        title={application.ApprovedByName}
                                      >
                                        {application.ApprovedByName}
                                      </span>
                                    </span>
                                  </div>

                                  {/* Date row */}
                                  {application?.ApprovedDate && (
                                    <div className="flex items-center gap-1.5 text-gray-400 italic">
                                      <Clock
                                      size={10}
                                      className="text-gray-400 flex-shrink-0"
                                      aria-hidden="true"
                                      />
                                      <span>{formatDateTime(application.ApprovedDate)}</span>
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <span className="text-[10px] text-gray-400 italic">
                                  Not Approved yet
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500">
                            {formatDateTime(application?.AppliedDate)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* PAGINATION */}
        {pagination.totalRecords > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 px-2">
            <p className="text-sm text-gray-500">
              Showing {(pagination.currentPage - 1) * pagination.pageSize + 1} to{' '}
              {Math.min(pagination.currentPage * pagination.pageSize, pagination.totalRecords)} of{' '}
              {pagination.totalRecords} applications
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  fetchLeaveApplications(
                    dateRange[0].startDate,
                    dateRange[0].endDate,
                    pagination.currentPage - 1
                  )
                }
                disabled={pagination.currentPage === 1}
                className={`
                  px-4 py-2 rounded-lg border text-sm font-semibold transition
                  ${
                    pagination.currentPage === 1
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                  }
                `}
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() =>
                  fetchLeaveApplications(
                    dateRange[0].startDate,
                    dateRange[0].endDate,
                    pagination.currentPage + 1
                  )
                }
                disabled={pagination.currentPage === pagination.totalPages}
                className={`
                  px-4 py-2 rounded-lg border text-sm font-semibold transition
                  ${
                    pagination.currentPage === pagination.totalPages
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                  }
                `}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
      {showDateFilter && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => setShowDateFilter(false)}
          />
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl z-50 p-6 mx-4 max-w-[95vw] overflow-auto">
            <div className="flex flex-col items-center gap-4">
              {/* <DateRangePicker
                onChange={(item) => setDateRange([item.selection])}
                showSelectionPreview={true}
                moveRangeOnFirstSelection={false}
                months={2}
                ranges={dateRange}
                direction="horizontal"
                className="react-date-range-custom"
              /> */}



<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
  {/* START DATE CALENDAR */}
  <div>
    <h3 className="mb-2 font-semibold text-[#032e40]">
      Start Date
    </h3>

    <Calendar
      date={dateRange[0].startDate}
      shownDate={startCalendarDate}
      onShownDateChange={setStartCalendarDate}
      onChange={handleStartCalendarChange}
      maxDate={dateRange[0].endDate}
      showDateDisplay={false}
      showMonthAndYearPickers={true}
    />
  </div>

  {/* END DATE CALENDAR */}
  <div>
    <h3 className="mb-2 font-semibold text-[#032e40]">
      End Date
    </h3>

    <Calendar
      date={dateRange[0].endDate}
      shownDate={endCalendarDate}
      onShownDateChange={setEndCalendarDate}
      onChange={handleEndCalendarChange}
      minDate={dateRange[0].startDate}
      showDateDisplay={false}
      showMonthAndYearPickers={true}
    />
  </div>
</div>



              <div className="w-full flex justify-end gap-3 pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleDateClear}
                  className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-600 font-semibold hover:bg-gray-50"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={handleDateApply}
                  className="px-5 py-2.5 rounded-xl bg-[#032e40] text-white font-semibold hover:bg-[#032e40]/90"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* =================================================
          STATUS UPDATE MODAL
      ================================================= */}
      {showStatusModal && selectedApplication && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={() => {
              setShowStatusModal(false);
              setSelectedApplication(null);
              setApprovalRemarks('');
              setStatusAction('');
            }}
          />

          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl h-[80vh] overflow-auto z-50 p-8 mx-4 max-w-3xl w-full">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center">
                <FiClockIcon className="text-yellow-600" size={32} />
              </div>
            </div>

            <h2 className="text-xl font-bold text-center text-gray-800 mb-2">
              Update Leave Status
            </h2>
            <p className="text-sm text-center text-gray-500 mb-4">
              Review the application details and choose an action
            </p>

            <div className="bg-gray-50 rounded-xl p-4 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Employee:</span>
                <span className="text-sm font-medium text-gray-800">
                  {selectedApplication?.EmployeeName || 'Unknown'}
                </span>
              </div>

              <div className="flex justify-between items-center mt-1">
                <span className="text-sm text-gray-500">Date Range:</span>
                <span className="text-sm font-medium text-gray-800">
                  {formatDisplayDate(selectedApplication?.FromDate)} -{' '}
                  {formatDisplayDate(selectedApplication?.ToDate)}
                </span>
              </div>

              {selectedApplication?.Reason && (
                <div className="mt-2 pt-2 border-t border-gray-200">
                  <span className="text-sm text-gray-500">Reason:</span>
                  <p className="text-sm text-gray-700 mt-0.5">{selectedApplication.Reason}</p>
                </div>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Remarks <span className="text-gray-400">(optional)</span>
              </label>
              <textarea
                value={approvalRemarks}
                onChange={(e) => setApprovalRemarks(e.target.value)}
                placeholder="Add your remarks here..."
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowStatusModal(false);
                  setSelectedApplication(null);
                  setApprovalRemarks('');
                  setStatusAction('');
                }}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-300 text-gray-600 font-semibold hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleStatusUpdate('reject')}
                disabled={updatingStatus}
                className={`
                  flex-1 px-4 py-2.5 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 transition
                  ${updatingStatus && statusAction === 'reject' ? 'opacity-70 cursor-not-allowed' : ''}
                `}
              >
                {updatingStatus && statusAction === 'reject' ? (
                  <InlineLoader message="Rejecting..." />
                ) : (
                  'Reject'
                )}
              </button>
              <button
                type="button"
                onClick={() => handleStatusUpdate('approve')}
                disabled={updatingStatus}
                className={`
                  flex-1 px-4 py-2.5 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-700 transition
                  ${updatingStatus && statusAction === 'approve' ? 'opacity-70 cursor-not-allowed' : ''}
                `}
              >
                {updatingStatus && statusAction === 'approve' ? (
                  <InlineLoader message="Approving..." />
                ) : (
                  'Approve'
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default EmployeeLeaveApplication;
