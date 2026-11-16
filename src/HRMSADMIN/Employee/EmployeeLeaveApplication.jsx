import React, { useState, useEffect, useMemo } from 'react';
import {
  FiSearch,
  FiX,
  FiClock,
  FiFileText,
  FiCheckCircle,
  FiXCircle,
  FiClock as FiClockIcon,
} from 'react-icons/fi';

import { DateRangePicker as ReactDateRangePicker, Calendar } from 'react-date-range';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import {
  getEmployeeLeaveApplications,
  handleLeaveApplicationStatusApi,
  upadteLeaveStatusApiByAdmin_HR,
  markLeaveApplicationAsReadApi,
  getDepartmentByEmployeeIdApi,
} from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import { formatDateTime, formatDisplayDate } from '../../utils/dateUtils';
import GlobalLoader, { InlineLoader } from '../../components/GlobalLoader';
import { Clock, User } from 'lucide-react';

const EmployeeLeaveApplication = () => {
  const {
    user,
    refreshApp,
    refreshKey,
    globalSearch,
    setGlobalSearch,
    selectedDepartments,
    selectedDepartment,
    selectedDepartmentIds,
    assignedDepartmentIds,
    selectedBranchIds,
  } = useAuth();
  const [loading, setLoading] = useState(false);
  const [leaveApplications, setLeaveApplications] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedLeaveType, setSelectedLeaveType] = useState('All');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [activeStep, setActiveStep] = useState(1); // 1: Step 1 (HR), 2: Step 2 (Final)
  const [isViewOnlyModal, setIsViewOnlyModal] = useState(false);
  const [approvalRemarks, setApprovalRemarks] = useState('');
  const [remarksError, setRemarksError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusAction, setStatusAction] = useState(''); // "approve" or "reject"
  const [allDepartmentsList, setAllDepartmentsList] = useState([]);

  const roleName = user?.RoleName ?? user?.roleName ?? '';
  const roleLower = String(roleName).trim().toLowerCase();
  const isSuperAdmin = roleLower === 'super admin';
  const isAdmin = roleLower === 'admin';

  // Helper to determine if current user can take action on Step 1 (Admin Approval)
  const canActOnStep1 = (app) => {
    const hrStatus = String(app?.HRApproved || 'Pending').toLowerCase();
    if (hrStatus !== 'pending') return false;
    return isAdmin || isSuperAdmin || roleLower.includes('Admin');
  };

  // Helper to determine if current user can take action on Step 2 (Final Approval)
  const canActOnStep2 = (app) => {
    const hrStatus = String(app?.HRApproved || 'Pending').toLowerCase();
    const finalStatus = String(app?.Status || 'Pending').toLowerCase();
    // Step 2 can only be acted on once HR has Approved
    if (hrStatus !== 'approved' || finalStatus !== 'pending') return false;
    return isSuperAdmin;
  };

  // Open modal in action or view mode
  const openApprovalModal = async (application, step = 1, isView = false) => {
    if (!application) return;

    setSelectedApplication(application);
    setActiveStep(step);
    setIsViewOnlyModal(isView);
    setApprovalRemarks('');
    setRemarksError('');
    setStatusAction('');
    setShowStatusModal(true);

    try {
      if (!application.IsRead) {
        await markLeaveApplicationAsReadApi(application.LeaveApplicationId);
        if (typeof refreshApp === 'function') refreshApp();
      }
    } catch (error) {
      console.error('Error marking leave application as read:', error);
    }
  };

  // Fetch departments for Super Admin to know the total count
  useEffect(() => {
    if (isSuperAdmin && user?.EmployeeId) {
      getDepartmentByEmployeeIdApi(user.EmployeeId)
        .then((res) => {
          if (res?.status === 1 || res?.status === '1') {
            const list = Array.isArray(res?.data)
              ? res.data
              : Array.isArray(res?.data?.departments)
                ? res.data.departments
                : [];
            setAllDepartmentsList(list);
          }
        })
        .catch((err) => {
          console.error('Error fetching departments for super admin:', err);
        });
    }
  }, [isSuperAdmin, user?.EmployeeId]);

  // Compute effective departmentIds:
  // For Super Admin:
  // - If "All Departments" is selected (empty or null) or all departments are selected: send null
  // - If manually selected single or multiple departments: send selectedDepartmentIds (comma-separated)
  // For Admin: TopNav selection -> assigned departments -> user.DepartmentId
  // For others: user.DepartmentId
  const effectiveDepartmentIds = useMemo(() => {
    if (isSuperAdmin) {
      if (!selectedDepartmentIds || !selectedDepartments || selectedDepartments.length === 0) {
        return null;
      }
      if (
        allDepartmentsList.length > 0 &&
        selectedDepartments.length >= allDepartmentsList.length
      ) {
        return null;
      }
      return selectedDepartmentIds;
    }

    if (isAdmin) {
      if (selectedDepartmentIds) return selectedDepartmentIds;
      if (assignedDepartmentIds) return assignedDepartmentIds;
      return user?.DepartmentId ? String(user.DepartmentId) : null;
    }

    return user?.DepartmentId ? String(user.DepartmentId) : null;
  }, [
    isSuperAdmin,
    isAdmin,
    selectedDepartmentIds,
    selectedDepartments,
    allDepartmentsList,
    assignedDepartmentIds,
    user?.DepartmentId,
  ]);

  // Compute effective branchIds:
  // Use selectedBranchIds from TopNav/AuthContext, fallback to user.BranchId
  const effectiveBranchIds = useMemo(() => {
    if (selectedBranchIds) return selectedBranchIds;
    return user?.BranchId != null ? String(user.BranchId) : null;
  }, [selectedBranchIds, user?.BranchId]);

  // APPLIED DATE RANGE (default null -> sends fromDate: null, toDate: null)
  const [appliedDateRange, setAppliedDateRange] = useState(null);

  // DATE RANGE STATE FOR CALENDAR PICKER
  const [dateRange, setDateRange] = useState([
    {
      startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      endDate: new Date(),
      key: 'selection',
    },
  ]);

  const [startCalendarDate, setStartCalendarDate] = useState(
    () => new Date(dateRange[0].startDate)
  );

  const [endCalendarDate, setEndCalendarDate] = useState(() => new Date(dateRange[0].endDate));

  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 50,
    totalRecords: 0,
    totalPages: 0,
  });

  // FORMAT DATE FOR API
  const formatDateForApi = (date) => {
    if (!date) return null;
    const d = new Date(date);
    if (isNaN(d.getTime())) return null;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // FETCH LEAVE APPLICATIONS
  const fetchLeaveApplications = async (
    startDate = appliedDateRange?.startDate || null,
    endDate = appliedDateRange?.endDate || null,
    page = 1,
    deptIds = effectiveDepartmentIds,
    brIds = effectiveBranchIds
  ) => {
    setLoading(true);

    const fromDateParam = startDate ? formatDateForApi(startDate) : null;
    const toDateParam = endDate ? formatDateForApi(endDate) : null;

    console.log('Fetching Leave Applications:', {
      departmentIds: deptIds,
      branchIds: brIds,
      fromDate: fromDateParam,
      toDate: toDateParam,
      isSuperAdmin,
      roleName,
      page,
      pageSize: pagination.pageSize,
    });

    try {
      const response = await getEmployeeLeaveApplications({
        employeeId: !isSuperAdmin && !isAdmin ? user?.EmployeeId : null,
        companyId: user?.CompanyId || null,
        branchIds: brIds,
        departmentIds: deptIds,
        fromDate: fromDateParam,
        toDate: toDateParam,
        pageNumber: page,
        pageSize: pagination.pageSize,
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

  // Fetch when department, branch or refreshKey changes (by default sends fromDate: null, toDate: null)
  useEffect(() => {
    fetchLeaveApplications(
      appliedDateRange?.startDate || null,
      appliedDateRange?.endDate || null,
      1,
      effectiveDepartmentIds,
      effectiveBranchIds
    );
  }, [effectiveDepartmentIds, effectiveBranchIds, refreshKey]);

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
        const leaveCode = String(item?.LeaveCode || '').toLowerCase();
        const reason = String(item?.Reason || '').toLowerCase();
        const finalStatus = String(item?.Status || '').toLowerCase();
        const hrStatus = String(item?.HRApproved || '').toLowerCase();
        const hrApprovedByName = String(item?.HRApprovedByName || '').toLowerCase();
        const approvedByName = String(item?.ApprovedByName || '').toLowerCase();

        return (
          employeeName.includes(searchLower) ||
          employeeCode.includes(searchLower) ||
          leaveName.includes(searchLower) ||
          leaveCode.includes(searchLower) ||
          reason.includes(searchLower) ||
          finalStatus.includes(searchLower) ||
          hrStatus.includes(searchLower) ||
          hrApprovedByName.includes(searchLower) ||
          approvedByName.includes(searchLower)
        );
      });
    }

    // STATUS
    if (selectedStatus !== 'All') {
      const target = selectedStatus.toLowerCase();
      filtered = filtered.filter((item) => {
        const hrStatus = String(item?.HRApproved || 'pending').toLowerCase();
        const finalStatus = String(item?.Status || 'pending').toLowerCase();

        if (target === 'pending') {
          return (
            (hrStatus === 'pending' || (hrStatus === 'approved' && finalStatus === 'pending')) &&
            hrStatus !== 'rejected' &&
            finalStatus !== 'rejected'
          );
        }
        if (target === 'approved') {
          return finalStatus === 'approved';
        }
        if (target === 'rejected') {
          return hrStatus === 'rejected' || finalStatus === 'rejected';
        }
        return hrStatus === target || finalStatus === target;
      });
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
    setAppliedDateRange({ startDate, endDate });
    setShowDateFilter(false);
    fetchLeaveApplications(startDate, endDate, 1);
  };

  const handleStartCalendarChange = (date) => {
    setDateRange((prev) => [
      {
        ...prev[0],
        startDate: date,
        endDate: date > prev[0].endDate ? date : prev[0].endDate,
        key: 'selection',
      },
    ]);
  };

  const handleEndCalendarChange = (date) => {
    setDateRange((prev) => [
      {
        ...prev[0],
        startDate: prev[0].startDate,
        endDate: date < prev[0].startDate ? prev[0].startDate : date,
        key: 'selection',
      },
    ]);
  };

  // HANDLE DATE CLEAR - Reset dates to null
  const handleDateClear = () => {
    setAppliedDateRange(null);
    setShowDateFilter(false);
    fetchLeaveApplications(null, null, 1);
  };

  // CLEAR FILTERS
  const clearFilters = () => {
    if (setGlobalSearch) setGlobalSearch('');
    setSelectedStatus('All');
    setSelectedLeaveType('All');
  };

  // Handle status update by Admin / HR (calls AdminHr/HRApproval)
  const handleUpdateStatusByAdmin_hr = async (customPayload) => {
    const payload = customPayload || {
      leaveApplicationId: selectedApplication?.LeaveApplicationId || 0,
      hrUserId: user?.UserId ?? user?.userId ?? user?.EmployeeId ?? 0,
      hrApproved: statusAction === 'approve' ? 'Approved' : 'Rejected',
      hrApprovalRemarks: approvalRemarks.trim(),
    };
    try {
      const response = await upadteLeaveStatusApiByAdmin_HR(payload);
      console.log('response', response);
      return response;
    } catch (error) {
      console.log('error', error);
      throw error;
    }
  };

  // HANDLE STATUS UPDATE (SUPER ADMIN CALLS BOTH, ADMIN CALLS ONLY HR APPROVAL)
  const handleStatusUpdate = async (action) => {
    if (!selectedApplication) return;

    const statusText = action === 'approve' ? 'Approved' : 'Rejected';

    // In case of reject, remarks are compulsory
    if (action === 'reject' && !approvalRemarks.trim()) {
      setRemarksError('Approval remarks are compulsory when rejecting the leave application.');
      return;
    }

    setRemarksError('');
    setUpdatingStatus(true);
    setStatusAction(action);

    const currentUserId = user?.UserId ?? user?.userId ?? user?.EmployeeId ?? 0;

    try {
      if (isSuperAdmin) {
        // Super Admin calls both status APIs
        const hrPayload = {
          leaveApplicationId: selectedApplication?.LeaveApplicationId || 0,
          hrUserId: currentUserId,
          hrApproved: statusText,
          hrApprovalRemarks:
            approvalRemarks.trim() || (statusText === 'Approved' ? 'Approved by Super Admin' : ''),
          LeaveApplicationId: selectedApplication?.LeaveApplicationId || 0,
          HrUserId: currentUserId,
          HRApproved: statusText,
          HRApprovalRemarks:
            approvalRemarks.trim() || (statusText === 'Approved' ? 'Approved by Super Admin' : ''),
        };

        const finalPayload = {
          leaveApplicationId: selectedApplication?.LeaveApplicationId || 0,
          status: statusText,
          approvalRemarks:
            approvalRemarks.trim() || (statusText === 'Approved' ? 'Approved by Super Admin' : ''),
          actionBy: currentUserId,
          userId: currentUserId,
          roleName: user?.RoleName || 'Super Admin',
          isHrApproval: false,
          step: 2,
          LeaveApplicationId: selectedApplication?.LeaveApplicationId || 0,
          Status: statusText,
          ApprovalRemarks:
            approvalRemarks.trim() || (statusText === 'Approved' ? 'Approved by Super Admin' : ''),
          ActionBy: currentUserId,
          UserId: currentUserId,
          RoleName: user?.RoleName || 'Super Admin',
        };

        console.log('Super Admin updating both statuses:', { hrPayload, finalPayload });

        const [hrRes, finalRes] = await Promise.all([
          upadteLeaveStatusApiByAdmin_HR(hrPayload),
          handleLeaveApplicationStatusApi(finalPayload),
        ]);
        console.log('Super Admin status updated successfully:', { hrRes, finalRes });
      } else {
        // Admin / HR role calls only handleUpdateStatusByAdmin_hr (upadteLeaveStatusApiByAdmin_HR)
        const hrPayload = {
          leaveApplicationId: selectedApplication?.LeaveApplicationId || 0,
          hrUserId: currentUserId,
          hrApproved: statusText,
          hrApprovalRemarks: approvalRemarks.trim(),
          LeaveApplicationId: selectedApplication?.LeaveApplicationId || 0,
          HrUserId: currentUserId,
          HRApproved: statusText,
          HRApprovalRemarks: approvalRemarks.trim(),
        };

        console.log('Admin updating status via handleUpdateStatusByAdmin_hr:', hrPayload);
        const response = await handleUpdateStatusByAdmin_hr(hrPayload);
        console.log('Admin status updated successfully:', response);
      }

      setShowStatusModal(false);
      setSelectedApplication(null);
      setApprovalRemarks('');
      setRemarksError('');
      setStatusAction('');
      fetchLeaveApplications(
        appliedDateRange?.startDate || null,
        appliedDateRange?.endDate || null,
        pagination.currentPage
      );
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status. Please try again.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Render two-step approval flow component matching the design:
  // Header: APPROVAL FLOW (STEP 1: HR → STEP 2: FINAL)
  // Step 1: HR Approval (Admin/HR)
  // Step 2: Final Approval (Super Admin)
  const renderApprovalFlow = (app) => {
    const hrStatus = String(app?.HRApproved || 'Pending').toLowerCase();
    const finalStatus = String(app?.Status || 'Pending').toLowerCase();

    const isHrPending = hrStatus === 'pending';
    const isHrApproved = hrStatus === 'approved';
    const isHrRejected = hrStatus === 'rejected';

    const isFinalPending = finalStatus === 'pending';
    const isFinalApproved = finalStatus === 'approved';
    const isFinalRejected = finalStatus === 'rejected';

    // Step 1 pill styling and content
    let step1Class = 'border-amber-400 bg-amber-50 text-[#032e40]';
    let step1Icon = <FiClock className="text-amber-500" size={13} />;
    let step1Text = 'Step 1 (Admin): Pending';

    if (isHrApproved) {
      step1Class = 'border-emerald-500 bg-emerald-50 text-emerald-950';
      step1Icon = <FiCheckCircle className="text-emerald-600" size={13} />;
      step1Text = 'Step 1 (Admin): Approved';
    } else if (isHrRejected) {
      step1Class = 'border-red-400 bg-red-50 text-red-950';
      step1Icon = <FiXCircle className="text-red-600" size={13} />;
      step1Text = 'Step 1 (Admin): Rejected';
    }

    // Step 2 pill styling and content
    let step2Class = 'border border-dashed border-gray-300 bg-gray-50/80 text-[#032e40]';
    let step2Icon = <FiClock className="text-gray-400" size={13} />;
    let step2Text = 'Step 2: Waiting';

    if (isHrRejected) {
      step2Class = 'border border-dashed border-gray-200 bg-gray-50 text-gray-400';
      step2Icon = <FiXCircle className="text-gray-300" size={13} />;
      step2Text = 'Step 2: Cancelled';
    } else if (isHrApproved) {
      if (isFinalApproved) {
        step2Class = 'border-emerald-500 bg-emerald-50 text-emerald-950';
        step2Icon = <FiCheckCircle className="text-emerald-600" size={13} />;
        step2Text = 'Step 2: Approved';
      } else if (isFinalRejected) {
        step2Class = 'border-red-400 bg-red-50 text-red-950';
        step2Icon = <FiXCircle className="text-red-600" size={13} />;
        step2Text = 'Step 2: Rejected';
      } else {
        // Step 2 Pending
        step2Class = 'border-amber-400 bg-amber-50 text-[#032e40]';
        step2Icon = <FiClock className="text-amber-500" size={13} />;
        step2Text = 'Step 2: Pending';
      }
    }

    return (
      <div className="flex flex-col items-start gap-1 py-1">
        {/* Pills Row */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Step 1 Pill */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openApprovalModal(app, 1, !canActOnStep1(app));
            }}
            className={`
              inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition select-none
              ${step1Class}
              ${
                canActOnStep1(app)
                  ? 'cursor-pointer hover:shadow-sm hover:opacity-90 active:scale-95'
                  : 'cursor-pointer hover:opacity-90'
              }
            `}
            title={
              canActOnStep1(app)
                ? 'Click to take action on Step 1 (Admin Approval)'
                : isHrPending
                  ? 'Admin Approval pending'
                  : `Admin Approved by ${app?.HRApprovedByName || 'Admin'}. Click to view details.`
            }
          >
            <span className="flex-shrink-0">{step1Icon}</span>
            <span className="tracking-tight">{step1Text}</span>
          </button>

          {/* Separator */}
          <span className="text-gray-300 font-bold text-sm select-none">›</span>

          {/* Step 2 Pill */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (isHrApproved) {
                openApprovalModal(app, 2, !canActOnStep2(app));
              }
            }}
            disabled={!isHrApproved}
            className={`
              inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition select-none
              ${step2Class}
              ${
                isHrApproved && canActOnStep2(app)
                  ? 'cursor-pointer hover:shadow-sm hover:opacity-90 active:scale-95'
                  : isHrApproved
                    ? 'cursor-pointer hover:opacity-90'
                    : 'cursor-default opacity-80'
              }
            `}
            title={
              isHrRejected
                ? 'Step 2 cancelled due to Step 1 rejection'
                : !isHrApproved
                  ? 'Waiting for Step 1 (HR) approval'
                  : canActOnStep2(app)
                    ? 'Click to take action on Step 2 (Final Approval)'
                    : isFinalPending
                      ? 'Final approval pending (Super Admin)'
                      : `Final action by ${app?.ApprovedByName || 'Super Admin'}. Click to view details.`
            }
          >
            <span className="flex-shrink-0">{step2Icon}</span>
            <span className="tracking-tight">{step2Text}</span>
          </button>
        </div>

        {/* Subtext description matching the user's design image */}
        <div className="flex items-center gap-1.5 text-[11px] leading-tight mt-0.5">
          {isHrPending && (
            <>
              <FiClock className="text-amber-600 flex-shrink-0" size={12} />
              {canActOnStep1(app) ? (
                <span
                  className="text-amber-700 italic cursor-pointer hover:underline"
                  onClick={(e) => {
                    e.stopPropagation();
                    openApprovalModal(app, 1, false);
                  }}
                >
                  Admin Approval pending — Click &quot;Step 1&quot; to take action
                </span>
              ) : (
                <span className="text-amber-700 italic">Admin Approval pending</span>
              )}
            </>
          )}

          {isHrApproved && isFinalPending && (
            <>
              <FiClock className="text-amber-600 flex-shrink-0" size={12} />
              {canActOnStep2(app) ? (
                <span
                  className="text-amber-700 italic cursor-pointer hover:underline"
                  onClick={(e) => {
                    e.stopPropagation();
                    openApprovalModal(app, 2, false);
                  }}
                >
                  Final Approval pending — Click &quot;Step 2&quot; to take action
                </span>
              ) : (
                <span className="text-amber-700 italic">Final Approval pending (Super Admin)</span>
              )}
            </>
          )}

          {isHrApproved && isFinalApproved && (
            <>
              <FiCheckCircle className="text-emerald-600 flex-shrink-0" size={12} />
              <span className="text-emerald-700 italic">
                Fully Approved (Final: {app?.ApprovedByName || 'Super Admin'})
              </span>
            </>
          )}

          {isHrRejected && (
            <>
              <FiXCircle className="text-red-600 flex-shrink-0" size={12} />
              <span className="text-red-700 italic">
                Rejected by Admin ({app?.HRApprovedByName || 'HR'})
              </span>
            </>
          )}

          {isHrApproved && isFinalRejected && (
            <>
              <FiXCircle className="text-red-600 flex-shrink-0" size={12} />
              <span className="text-red-700 italic">
                Rejected at Final step by {app?.ApprovedByName || 'Super Admin'}
              </span>
            </>
          )}
        </div>
      </div>
    );
  };

  // RENDER
  return (
    <div className="min-h-screen">
      <div className="mx-auto w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div className="mb-2">
            <h1 className="text-md md:text-md font-bold text-gray-800">Leave Applications</h1>
            <p className="text-xs text-gray-500">View and manage your leave requests</p>
            <p className="text-[8px] text-gray-500 mt-1 ml-1 mb-2">
              {filteredData.length} application{filteredData.length !== 1 ? 's' : ''} found
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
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

          <div className="flex items-center gap-2">
            {/* Date Range Button */}
            <button
              type="button"
              onClick={() => setShowDateFilter(true)}
              className="flex pointer addButton items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:border-[#032e40] transition"
            >
              <span className="text-sm font-semibold">
                {appliedDateRange
                  ? `${formatDisplayDate(appliedDateRange.startDate)} - ${formatDisplayDate(appliedDateRange.endDate)}`
                  : 'Date Range'}
              </span>
            </button>
            {appliedDateRange && (
              <button
                type="button"
                onClick={handleDateClear}
                className="p-2 text-xs text-gray-500 hover:text-red-600 hover:bg-gray-100 rounded-xl transition cursor-pointer"
                title="Clear date filter"
              >
                <FiX size={16} />
              </button>
            )}
          </div>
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
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap">
                          Employee
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap">
                          Leave Details
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap">
                          From - To Date
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap">
                          Reason
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-[#032e40] uppercase tracking-wider whitespace-nowrap">
                          APPROVAL FLOW (STEP 1: Admin → STEP 2: FINAL)
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap">
                          Applied On
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredData.map((application, index) => (
                        <tr
                          key={application?.LeaveApplicationId || index}
                          className="hover:bg-gray-50/80 transition"
                        >
                          {/* Employee */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex flex-col">
                              <span className="font-semibold text-gray-800 text-sm">
                                {application?.EmployeeName || 'Unknown'}
                              </span>
                              <span className="text-xs text-gray-500 font-mono">
                                {application?.EmployeeCode
                                  ? `Code: ${application.EmployeeCode}`
                                  : 'N/A'}
                              </span>
                            </div>
                          </td>

                          {/* Leave Details */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex flex-col gap-0.5">
                              <div className="flex items-center gap-1.5">
                                <span className="font-medium text-gray-800 text-sm">
                                  {application?.LeaveName || 'N/A'}
                                </span>
                                {application?.LeaveCode && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                                    {application.LeaveCode}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <span>
                                  {application?.TotalDays != null
                                    ? `${application.TotalDays} ${Number(application.TotalDays) === 1 ? 'day' : 'days'}`
                                    : '-'}
                                </span>
                                {application?.IsHalfDay && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                                    Half Day
                                    {application?.HalfDaySession
                                      ? ` (${application.HalfDaySession})`
                                      : ''}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* From - To Date */}
                          <td className="px-6 py-4 whitespace-nowrap text-gray-700 text-xs">
                            <div className="flex flex-col gap-0.5">
                              <span className="font-medium text-gray-800">
                                {formatDisplayDate(application?.FromDate)}
                              </span>
                              <span className="text-gray-400 text-[10px]">to</span>
                              <span className="font-medium text-gray-800">
                                {formatDisplayDate(application?.ToDate)}
                              </span>
                            </div>
                          </td>

                          {/* Reason */}
                          <td className="px-6 py-4 text-xs text-gray-600 max-w-[200px]">
                            <p
                              className="truncate"
                              title={application?.Reason || 'No reason provided'}
                            >
                              {application?.Reason || (
                                <span className="italic text-gray-400">No reason</span>
                              )}
                            </p>
                          </td>

                          {/* Approval Flow (Step 1: HR -> Step 2: Final) */}
                          <td className="px-6 py-4 whitespace-nowrap align-middle">
                            {renderApprovalFlow(application)}
                          </td>

                          {/* Applied On */}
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
                    appliedDateRange?.startDate || null,
                    appliedDateRange?.endDate || null,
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
                    appliedDateRange?.startDate || null,
                    appliedDateRange?.endDate || null,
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

      {/* =================================================
          DATE FILTER MODAL (DUAL CALENDAR)
      ================================================= */}
      {showDateFilter && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => setShowDateFilter(false)}
          />
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl z-50 p-6 mx-4 max-w-[95vw] overflow-auto">
            <div className="flex flex-col items-center gap-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* START DATE CALENDAR */}
                <div>
                  <h3 className="mb-2 font-semibold text-[#032e40]">Start Date</h3>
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
                  <h3 className="mb-2 font-semibold text-[#032e40]">End Date</h3>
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
          APPROVAL ACTION / DETAILS MODAL
      ================================================= */}
      {showStatusModal && selectedApplication && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => {
              if (!updatingStatus) {
                setShowStatusModal(false);
                setSelectedApplication(null);
                setApprovalRemarks('');
                setStatusAction('');
              }
            }}
          />

          <div className="relative bg-white rounded-2xl shadow-2xl z-10 max-h-[90vh] overflow-y-auto max-w-2xl w-full p-6 sm:p-8">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    activeStep === 1
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-indigo-100 text-[#032e40]'
                  }`}
                >
                  <FiClock size={24} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-800">
                      {activeStep === 1 ? 'Step 1: Admin Approval' : 'Step 2: Final Approval'}
                    </h2>
                    <span
                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                        activeStep === 1
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-indigo-100 text-[#032e40]'
                      }`}
                    >
                      {activeStep === 1 ? 'HR / Admin Level' : 'Super Admin Level'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {isViewOnlyModal
                      ? 'Viewing approval status and history'
                      : activeStep === 1
                        ? 'Review and approve/reject leave application at HR level'
                        : 'Final approval action for this leave application'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!updatingStatus) {
                    setShowStatusModal(false);
                    setSelectedApplication(null);
                    setApprovalRemarks('');
                    setStatusAction('');
                  }
                }}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition"
              >
                <FiX size={20} />
              </button>
            </div>

            {/* Application Overview Card */}
            <div className="my-5 bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-xs space-y-2.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-gray-400 uppercase text-[10px] font-semibold tracking-wider">
                    Employee
                  </span>
                  <p className="font-semibold text-gray-800 text-sm mt-0.5">
                    {selectedApplication?.EmployeeName || 'Unknown'}
                  </p>
                  <p className="text-gray-500 font-mono text-[11px]">
                    Code: {selectedApplication?.EmployeeCode || 'N/A'}
                  </p>
                </div>
                <div>
                  <span className="text-gray-400 uppercase text-[10px] font-semibold tracking-wider">
                    Leave Type & Days
                  </span>
                  <p className="font-semibold text-gray-800 text-sm mt-0.5">
                    {selectedApplication?.LeaveName} ({selectedApplication?.LeaveCode})
                  </p>
                  <p className="text-gray-500 text-[11px]">
                    {selectedApplication?.TotalDays || 1} day(s)
                    {selectedApplication?.IsHalfDay
                      ? ` • Half Day (${selectedApplication?.HalfDaySession || 'First Half'})`
                      : ''}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/60">
                <div>
                  <span className="text-gray-400 uppercase text-[10px] font-semibold tracking-wider">
                    Duration
                  </span>
                  <p className="font-medium text-gray-700 mt-0.5">
                    {formatDisplayDate(selectedApplication?.FromDate)} -{' '}
                    {formatDisplayDate(selectedApplication?.ToDate)}
                  </p>
                </div>
                <div>
                  <span className="text-gray-400 uppercase text-[10px] font-semibold tracking-wider">
                    Applied On
                  </span>
                  <p className="font-medium text-gray-700 mt-0.5">
                    {formatDateTime(selectedApplication?.AppliedDate)}
                  </p>
                </div>
              </div>

              {selectedApplication?.Reason && (
                <div className="pt-2 border-t border-slate-200/60">
                  <span className="text-gray-400 uppercase text-[10px] font-semibold tracking-wider">
                    Reason
                  </span>
                  <p className="text-gray-700 mt-0.5 font-normal whitespace-pre-wrap">
                    {selectedApplication.Reason}
                  </p>
                </div>
              )}
            </div>

            {/* If activeStep === 2, show Step 1 (HR) History */}
            {activeStep === 2 && (
              <div className="mb-4 p-3.5 rounded-xl border border-blue-100 bg-blue-50/50">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-[#032e40] flex items-center gap-1.5">
                    <FiCheckCircle className="text-emerald-600" size={14} /> Step 1 (Admin Approval)
                    Status:
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      String(selectedApplication?.HRApproved).toLowerCase() === 'approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {selectedApplication?.HRApproved || 'N/A'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mt-1">
                  <div>
                    <span className="text-gray-400">Action By: </span>
                    <span className="font-medium text-gray-800">
                      {selectedApplication?.HRApprovedByName ||
                        selectedApplication?.HRApprovedByUserName ||
                        'HR'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400">Date: </span>
                    <span className="font-medium text-gray-800">
                      {formatDateTime(selectedApplication?.HRApprovedDate) || 'N/A'}
                    </span>
                  </div>
                </div>
                {selectedApplication?.HRApprovalRemarks && (
                  <p className="text-xs text-gray-600 mt-1.5 italic bg-white/70 p-2 rounded-lg border border-blue-100">
                    Remarks: &ldquo;{selectedApplication.HRApprovalRemarks}&rdquo;
                  </p>
                )}
              </div>
            )}

            {/* If view only modal, show the selected step's action details */}
            {isViewOnlyModal ? (
              <div className="mb-6 p-4 rounded-xl border border-gray-200 bg-gray-50/70">
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                  {activeStep === 1
                    ? 'Step 1 (HR) Action Details'
                    : 'Step 2 (Final) Action Details'}
                </h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-gray-400 block">Status:</span>
                    <span
                      className={`inline-block mt-0.5 font-bold px-2 py-0.5 rounded-full text-[11px] ${
                        (activeStep === 1
                          ? selectedApplication?.HRApproved
                          : selectedApplication?.Status
                        )?.toLowerCase() === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : (activeStep === 1
                                ? selectedApplication?.HRApproved
                                : selectedApplication?.Status
                              )?.toLowerCase() === 'rejected'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {activeStep === 1
                        ? selectedApplication?.HRApproved || 'Pending'
                        : selectedApplication?.Status || 'Pending'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Action By:</span>
                    <span className="font-semibold text-gray-800 mt-0.5 block">
                      {activeStep === 1
                        ? selectedApplication?.HRApprovedByName ||
                          selectedApplication?.HRApprovedByUserName ||
                          'N/A'
                        : selectedApplication?.ApprovedByName ||
                          selectedApplication?.ApprovedByUserName ||
                          'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Date & Time:</span>
                    <span className="text-gray-700 mt-0.5 block">
                      {formatDateTime(
                        activeStep === 1
                          ? selectedApplication?.HRApprovedDate
                          : selectedApplication?.ApprovedDate
                      ) || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Remarks:</span>
                    <span className="text-gray-700 mt-0.5 block italic">
                      {(activeStep === 1
                        ? selectedApplication?.HRApprovalRemarks
                        : selectedApplication?.ApprovalRemarks) || 'No remarks provided'}
                    </span>
                  </div>
                </div>
                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setShowStatusModal(false);
                      setSelectedApplication(null);
                    }}
                    className="px-5 py-2 rounded-xl bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300 transition text-sm"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              /* Action form with remarks and Approve / Reject buttons */
              <div>
                <div className="mb-5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Remarks{' '}
                    <span className="text-gray-400 font-normal lowercase">
                      (optional for approve,{' '}
                      <span className="text-red-500 font-semibold">compulsory for reject</span>)
                    </span>
                  </label>
                  <textarea
                    value={approvalRemarks}
                    onChange={(e) => {
                      setApprovalRemarks(e.target.value);
                      if (remarksError) setRemarksError('');
                    }}
                    placeholder={`Add remarks for ${activeStep === 1 ? 'Step 1 (HR)' : 'Step 2 (Final)'} action...`}
                    rows={3}
                    className={`w-full px-3.5 py-2.5 text-sm border rounded-xl focus:ring-2 outline-none transition resize-none ${
                      remarksError
                        ? 'border-red-500 focus:ring-red-400'
                        : 'border-gray-300 focus:ring-[#032e40] focus:border-transparent'
                    }`}
                  />
                  {remarksError && (
                    <p className="text-xs text-red-600 mt-1.5 font-medium">{remarksError}</p>
                  )}
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => {
                      setShowStatusModal(false);
                      setSelectedApplication(null);
                      setApprovalRemarks('');
                      setStatusAction('');
                    }}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusUpdate('reject')}
                    disabled={updatingStatus}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 transition text-sm flex items-center justify-center gap-1.5 disabled:opacity-60"
                  >
                    {updatingStatus && statusAction === 'reject' ? (
                      <InlineLoader message="Rejecting..." />
                    ) : (
                      <>
                        <FiXCircle size={16} /> Reject
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusUpdate('approve')}
                    disabled={updatingStatus}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition text-sm flex items-center justify-center gap-1.5 disabled:opacity-60"
                  >
                    {updatingStatus && statusAction === 'approve' ? (
                      <InlineLoader message="Approving..." />
                    ) : (
                      <>
                        <FiCheckCircle size={16} /> Approve
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeLeaveApplication;
