import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { Menu, Bell, User, Leaf, Building2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { getEmployeeLeaveApplications } from '../../app/features/LeaveRequest/leaveApplicationsSlice';
import { useAuth } from '../../../hook/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { FcLeave } from 'react-icons/fc';
import { FaCheckCircle, FaSignOutAlt, FaFilePdf, FaFileExcel, FaChevronDown } from 'react-icons/fa';
import {
  getDepartments,
  getDepartmentByEmployeeIdApi,
  getEmployeeDeatilsByEmployeeId,
  getEmployeeWorkFromHomeApplication,
  getUnreadResignApplicationApi,
  getTodayAttendanceDetailsApi,
} from '../../../Api/hrms';
import Modal from '../../components/Modal';
import AllDepartment from './AllDepartment';
import AdminCheckedIn from './AdminCheckedIn';
import { FaPersonRunning } from 'react-icons/fa6';
import { FiSearch, FiX } from 'react-icons/fi';
import DateRangePicker from '../../utils/DateRangePicker';
import DepartmentListByEmployee from './DepartmentListByEmployee';
import BranchListByCompany from './BranchListByCompany';

function TopNav({ isCollapsed, setIsCollapsed }) {
  const dispatch = useDispatch();
  const {
    fromDate,
    toDate,
    dateRange,
    setDateRange,
    refreshKey,
    refreshApp,
    profileData,
    setProfileData,
    user,
    setDownload,
    setDownloadExcel,
    isDownloading,
    attendanceMonth,
    setAttendanceMonth,
    attendanceYear,
    setAttendanceYear,
    selectedDepartment,
    setSelectedDepartment,
    selectedDepartments,
    setSelectedDepartments,
    selectedDepartmentIds,
    isMultiDepartmentMode,
    setIsMultiDepartmentMode,
    allBranchesList,
    selectedBranches,
    setSelectedBranches,
    selectedBranchIds,
    branchesLoaded,
    globalSearch,
    setGlobalSearch,
    withoutTime,
    setWithoutTime,
    logout,
  } = useAuth();
  const employeeId = user?.EmployeeId;
  const companyId = user?.CompanyId;
  const brachId = user?.BranchId;
  const roleName = user?.RoleName ?? user?.roleName ?? '';
  const roleLower = String(roleName).trim().toLowerCase();
  const isSuperAdmin = roleLower === 'super admin';
  const isAdmin = roleLower === 'admin';
  const [wfhRead, setWfhRead] = useState(null);
  const location = useLocation();
  const isAttendanceReportPage = location?.pathname?.includes('attendance-report');
  const isDutyRoasterPage = location?.pathname === '/duty-roaster';
  const isNewAdminDashboardPage =
    location?.pathname === '/new-admin-dashboard' || location?.pathname === '/';
  const isAllEmployeesPage = location?.pathname?.includes('all-employees');
  const isLeaveApplicationPage = location?.pathname?.includes('employee-leave-application');
  const isSalarySlipPage = location?.pathname?.includes('salary-slip');
  const isAllocateLeavePage = location?.pathname?.includes('allocate-leave');
  const showReportControls = isAttendanceReportPage || isDutyRoasterPage;
  const showBranchFilter =
    isNewAdminDashboardPage ||
    isLeaveApplicationPage ||
    isSalarySlipPage ||
    isAllocateLeavePage;
  const { data } = useSelector((state) => state.leaveApplications);
  const [departmentModal, setDepartMentModal] = useState(false);
  const [branchModal, setBranchModal] = useState(false);
  const hasAutoSelectedBranchesRef = useRef(false);
  const [allDepartmentsList, setAllDepartmentsList] = useState([]);
  const [departmentsLoaded, setDepartmentsLoaded] = useState(false);
  const hasAutoSelectedDepartmentsRef = useRef(false);
  const [unreadResignApplication, setUnreadResignApplication] = useState(null);
  const [checkInModalOpen, setCheckInModalOpen] = useState(false);
  const [hasCheckedIn, setHasCheckedIn] = useState(false);
  const [hasCheckedOut, setHasCheckedOut] = useState(false);
  const [downloadDropdownOpen, setDownloadDropdownOpen] = useState(false);

  // Auto-select all branches by default when navigating to /new-admin-dashboard or /employee-leave-application, allowing manual change afterward
  useEffect(() => {
    if (!showBranchFilter) {
      hasAutoSelectedBranchesRef.current = false;
      return;
    }
    if (
      !hasAutoSelectedBranchesRef.current &&
      branchesLoaded &&
      Array.isArray(allBranchesList) &&
      allBranchesList.length > 0
    ) {
      setSelectedBranches(allBranchesList);
      hasAutoSelectedBranchesRef.current = true;
    }
  }, [showBranchFilter, branchesLoaded, allBranchesList, setSelectedBranches]);

  // Fetch all departments for current employee/company
  const fetchAllDepartments = useCallback(async () => {
    const empId = user?.EmployeeId || user?.employeeId;
    let list = [];
    if (empId) {
      try {
        const res = await getDepartmentByEmployeeIdApi(empId);
        list = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.data?.departments)
          ? res.data.departments
          : Array.isArray(res)
          ? res
          : [];
      } catch (err) {
        console.error('Error fetching employee departments in TopNav:', err);
      }
    }
    if (list.length === 0 && (user?.CompanyId || companyId)) {
      try {
        const res = await getDepartments(user?.CompanyId || companyId, user?.BranchId || brachId);
        list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      } catch (err) {
        console.error('Error fetching departments fallback in TopNav:', err);
      }
    }
    setAllDepartmentsList(list);
    setDepartmentsLoaded(true);
    return list;
  }, [user?.EmployeeId, user?.employeeId, user?.CompanyId, companyId, user?.BranchId, brachId]);

  useEffect(() => {
    if (user?.EmployeeId || user?.CompanyId) {
      fetchAllDepartments();
    }
  }, [user?.EmployeeId, user?.CompanyId, fetchAllDepartments]);

  // Reset auto-selected departments flag when employee or company changes
  useEffect(() => {
    hasAutoSelectedDepartmentsRef.current = false;
  }, [user?.EmployeeId, user?.CompanyId]);

  // Pass all department IDs by default on page load, allowing manual change afterward
  useEffect(() => {
    if (
      !hasAutoSelectedDepartmentsRef.current &&
      departmentsLoaded &&
      Array.isArray(allDepartmentsList) &&
      allDepartmentsList.length > 0
    ) {
      if (!selectedDepartments || selectedDepartments.length === 0) {
        setSelectedDepartments(allDepartmentsList);
      }
      hasAutoSelectedDepartmentsRef.current = true;
    }
  }, [departmentsLoaded, allDepartmentsList, selectedDepartments, setSelectedDepartments]);

  // Reset search text when navigating to another page
  useEffect(() => {
    if (typeof setGlobalSearch === 'function') {
      setGlobalSearch('');
    }
  }, [location.pathname, setGlobalSearch]);

  // Fetch leave applications & attendance
  useEffect(() => {
    if (employeeId || user?.UserId) {
      getEmployeeProfileData();
      handlegetunreadresignapplication();
      fetchTodayAttendance();
      dispatch(
        getEmployeeLeaveApplications({
          employeeId: !isSuperAdmin && !isAdmin ? user?.EmployeeId : null,
          companyId: user?.CompanyId || null,
          branchIds: selectedBranchIds || (user?.BranchId != null ? String(user?.BranchId) : null),
          departmentIds: selectedDepartmentIds || null,
          fromDate: null,
          toDate: null,
          pageNumber: 1,
          pageSize: 100,
        })
      );
      // getAllWFHApplication();
    }
  }, [
    dispatch,
    refreshKey,
    employeeId,
    user?.UserId,
    user?.CompanyId,
    user?.BranchId,
    selectedBranchIds,
    selectedDepartmentIds,
    isSuperAdmin,
    isAdmin,
  ]);

  console.log('hhhhh:', data);

  const fetchTodayAttendance = async () => {
    if (!employeeId) return;
    try {
      const response = await getTodayAttendanceDetailsApi(employeeId, companyId, brachId);
      console.log('today attendance:', response);
      const attData = response?.data || response;
      const checkIn = attData?.CheckInTime || attData?.checkInTime;
      const checkOut = attData?.CheckOutTime || attData?.checkOutTime;
      setHasCheckedIn(!!checkIn);
      setHasCheckedOut(!!checkOut);
    } catch (error) {
      console.log('today attendance error:', error);
      setHasCheckedIn(false);
      setHasCheckedOut(false);
    }
  };

  const handlegetunreadresignapplication = async () => {
    try {
      const response = await getUnreadResignApplicationApi(companyId, brachId);
      setUnreadResignApplication(response?.data);
    } catch (error) {
      console.log('unread resign application error:', error);
    }
  };

  const getAllWFHApplication = async () => {
    const paylod = {
      appliedFromDate: fromDate,
      appliedToDate: toDate,
    };
    try {
      const response = await getEmployeeWorkFromHomeApplication(paylod);
      // console.log("wfh:", response)
      const unreadCount = response?.data?.filter((item) => item.IsRead === false).length || 0;
      setWfhRead(unreadCount);
    } catch (error) {
      console.log('wfh error:', error);
    }
  };

  const getEmployeeProfileData = async () => {
    try {
      const response = await getEmployeeDeatilsByEmployeeId(employeeId);
      console.log('profile data:', response);
      if (response.status === 1) {
        setProfileData(response?.data?.employee);
      }
    } catch (error) {
      console.log('profile data error', error);
    }
  };

  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' },
  ];

  const years = [2024, 2025, 2026, 2027, 2028];

  const unreadLeaveCount = useMemo(() => {
    const list = Array.isArray(data)
      ? data
      : Array.isArray(data?.records)
      ? data.records
      : Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.Data)
      ? data.Data
      : [];

    return list.filter(
      (item) => item?.IsRead === false || item?.isRead === false || item?.IsRead === 0 || item?.isRead === 0
    ).length;
  }, [data]);
  return (
    <div className="h-full gap-2 bg-white border-b border-gray-200 px-3 md:px-4 flex items-center justify-between shadow-sm transition-all duration-300">
      {/* Left section: Sidebar toggle menu button & Search */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition focus:outline-none shrink-0 cursor-pointer"
          title={isCollapsed ? 'Open Menu' : 'Close Menu'}
        >
          <Menu className="w-5 h-5 text-[#042e41]" />
        </button>

        {!showReportControls && (
          <div className="w-full max-w-md relative hidden sm:block">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              placeholder="Search by name, email, code, department..."
              value={globalSearch || ''}
              onChange={(e) => setGlobalSearch(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 inputBox text-xs sm:text-sm"
            />

            {globalSearch && (
              <button
                type="button"
                onClick={() => setGlobalSearch('')}
                aria-label="Clear search"
                title="Clear search"
                className="absolute right-3 top-1/2 pointer -translate-y-1/2 text-gray-400 hover:text-gray-700 transition"
              >
                <FiX size={16} />
              </button>
            )}
          </div>
        )}
      </div>
      {/* Right */}
      <div className="flex items-center gap-4">
        {isAttendanceReportPage && (
          <select
            value={withoutTime ? 'true' : 'false'}
            onChange={(e) => setWithoutTime(e.target.value === 'true')}
            name="withoutTime"
            id="withoutTime"
            className="px-2.5 py-1.5 border border-gray-300 rounded-md text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-[#063b67]"
          >
            <option value="true">Without Time</option>
            <option value="false">With Time</option>
          </select>
        )}

        {/* Check In / Check Out Button Logic */}
        {!hasCheckedIn && (
          <button
            type="button"
            onClick={() => setCheckInModalOpen(true)}
            className="px-3.5 py-3 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-md transition shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <FaCheckCircle className="text-white text-xs" />
            <span>Check In</span>
          </button>
        )}

        {hasCheckedIn && !hasCheckedOut && (
          <button
            type="button"
            onClick={() => setCheckInModalOpen(true)}
            className="px-3.5 py-3 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 rounded-md transition shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <FaSignOutAlt className="text-white text-xs" />
            <span>Check Out</span>
          </button>
        )}

        {showBranchFilter && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBranchModal(true)}
              className="addButton px-3 py-3 text-xs font-semibold flex items-center gap-1.5 rounded-md cursor-pointer transition shadow-sm hover:opacity-90"
              title={
                selectedBranches?.length > 0
                  ? selectedBranches.map((b) => b.BranchName || b.branchName).join(', ')
                  : 'Filter by Branch'
              }
            >
              <Building2 className="w-3.5 h-3.5 shrink-0" />
              <span className="max-w-[150px] truncate">
                {allBranchesList?.length > 0 && selectedBranches?.length === allBranchesList.length
                  ? `All Branches (${selectedBranches.length})`
                  : selectedBranches?.length === 1
                    ? selectedBranches[0]?.BranchName || selectedBranches[0]?.branchName
                    : selectedBranches?.length > 1
                      ? `${selectedBranches.length} Branches`
                      : 'Select Branch'}
              </span>
              <FaChevronDown className="text-[10px]" />
            </button>
            {allBranchesList?.length > 0 && selectedBranches?.length < allBranchesList.length && (
              <button
                type="button"
                onClick={() => setSelectedBranches(allBranchesList)}
                className="p-1.5 text-xs text-gray-500 hover:text-[#042E41] hover:bg-gray-100 rounded-md transition cursor-pointer"
                title="Reset to all branches"
              >
                <FiX size={14} />
              </button>
            )}
          </div>
        )}

        {/* {isAllEmployeesPage && ( */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDepartMentModal(true)}
            className="addButton px-3 py-3 text-xs font-semibold flex items-center gap-1.5 rounded-md cursor-pointer transition shadow-sm hover:opacity-90"
            title={
              allDepartmentsList?.length > 0 && selectedDepartments?.length === allDepartmentsList.length
                ? `All Departments (${selectedDepartments.length})`
                : selectedDepartment?.DepartmentName || 'Filter by Department'
            }
          >
            <span className="max-w-[150px] truncate">
              {allDepartmentsList?.length > 0 && selectedDepartments?.length === allDepartmentsList.length
                ? `All Departments (${selectedDepartments.length})`
                : selectedDepartments?.length > 1
                  ? `${selectedDepartments.length} Departments`
                  : selectedDepartment?.DepartmentName || 'All Departments'}
            </span>
            <FaChevronDown className="text-[10px]" />
          </button>
          {((allDepartmentsList?.length > 0 && selectedDepartments?.length < allDepartmentsList.length) ||
            (!allDepartmentsList?.length && selectedDepartments?.length > 0)) && (
            <button
              type="button"
              onClick={() =>
                allDepartmentsList?.length > 0
                  ? setSelectedDepartments(allDepartmentsList)
                  : setSelectedDepartments([])
              }
              className="p-1.5 text-xs text-gray-500 hover:text-[#042E41] hover:bg-gray-100 rounded-md transition cursor-pointer"
              title="Reset to all departments"
            >
              <FiX size={14} />
            </button>
          )}
        </div>
        {/* )} */}

        {showReportControls && (
          <div className="flex items-center gap-2">
            {isDutyRoasterPage ? (
              <>
                <DateRangePicker
                  fromDate={fromDate || '2026-11-01'}
                  toDate={toDate || '2026-11-05'}
                  onDateChange={(start, end) => {
                    if (typeof setDateRange === 'function') {
                      setDateRange({ fromDate: start, toDate: end });
                    }
                    if (start) {
                      const d = new Date(start);
                      if (!isNaN(d.getTime())) {
                        setAttendanceMonth(d.getMonth() + 1);
                        setAttendanceYear(d.getFullYear());
                      }
                    }
                  }}
                />

                <button
                  type="button"
                  onClick={() => setDepartMentModal(true)}
                  className="addButton px-3 py-3 text-xs font-semibold flex items-center gap-1.5 rounded-md cursor-pointer transition shadow-sm hover:opacity-90"
                  title={selectedDepartment?.DepartmentName || 'Select Department'}
                >
                  <span className="max-w-[150px] truncate">
                    {allDepartmentsList?.length > 0 && selectedDepartments?.length === allDepartmentsList.length
                      ? `All Departments (${selectedDepartments.length})`
                      : selectedDepartments?.length > 1
                        ? `${selectedDepartments.length} Departments`
                        : selectedDepartment?.DepartmentName || 'LABORATORY'}
                  </span>
                  <FaChevronDown className="text-[10px]" />
                </button>
              </>
            ) : (
              <>
                <select
                  value={attendanceMonth || new Date().getMonth() + 1}
                  onChange={(e) => setAttendanceMonth(Number(e.target.value))}
                  className="px-2.5 py-1.5 border border-gray-300 rounded-md text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-[#063b67]"
                >
                  {months.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>

                <select
                  value={attendanceYear}
                  onChange={(e) => setAttendanceYear(Number(e.target.value))}
                  className="px-2.5 py-1.5 border border-gray-300 rounded-md text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-[#063b67]"
                >
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>

                {user?.RoleName === 'Super Admin' && (
                  <button
                    onClick={() => setDepartMentModal(true)}
                    className="addButton px-3 py-2 text-xs font-semibold flex items-center gap-1"
                    title={selectedDepartment?.DepartmentName || 'Select Department'}
                  >
                    <span>
                      {allDepartmentsList?.length > 0 && selectedDepartments?.length === allDepartmentsList.length
                        ? `All Departments (${selectedDepartments.length})`
                        : selectedDepartments?.length > 1
                          ? `${selectedDepartments.length} Departments`
                          : selectedDepartment?.DepartmentName || '-- Select Department--'}
                    </span>
                  </button>
                )}
              </>
            )}

            <div className="relative">
              <button
                onClick={() => setDownloadDropdownOpen((prev) => !prev)}
                disabled={isDownloading}
                className="addButton px-4 py-3 text-xs font-semibold text-white rounded-md transition-colors flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
              >
                {isDownloading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Downloading...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {isDutyRoasterPage ? 'Download Duty Roster' : 'Download Attendance Report'}
                    </span>
                    <FaChevronDown
                      className={`text-white text-[10px] transition-transform ${downloadDropdownOpen ? 'rotate-180' : ''}`}
                    />
                  </>
                )}
              </button>

              {downloadDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setDownloadDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-1 w-44 bg-white border border-gray-200 rounded-md shadow-lg z-50 overflow-hidden text-xs">
                    <button
                      onClick={() => {
                        setDownload(true);
                        setDownloadDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left text-gray-700 hover:bg-gray-100 hover:text-red-600 transition-colors font-medium border-b border-gray-100 cursor-pointer"
                    >
                      <FaFilePdf className="text-red-500 text-sm" />
                      <span>Download PDF</span>
                    </button>

                    <button
                      onClick={() => {
                        setDownloadExcel(true);
                        setDownloadDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left text-gray-700 hover:bg-gray-100 hover:text-green-600 transition-colors font-medium cursor-pointer"
                    >
                      <FaFileExcel className="text-green-600 text-sm" />
                      <span>Download Excel</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        <Link
          to="/employee-resignation-application"
          state={{ data: unreadResignApplication }}
          className="relative p-2 rounded-full bgColor text-gray-600 transition-colors pointer"
        >
          <FaPersonRunning className="text-white" />

          {unreadResignApplication?.length > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white">
              {unreadResignApplication?.length > 99 ? '99+' : unreadResignApplication?.length}
            </span>
          )}
        </Link>
        {/* <Link
          to="/work-from-home-applications"
          className="relative p-2 rounded-full bgColor text-gray-600 transition-colors pointer"
         >
          <FaLaptop size={20} color="white" />

          {wfhRead > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold border-2 border-white">
              {wfhRead > 99 ? '99+' : wfhRead}
            </span>
          )}
        </Link> */}
        {/* Notification */}
        <Link
          to="/employee-leave-application"
          className="relative p-2 rounded-full bgColor text-gray-600 transition-colors pointer"
          aria-label="Notifications"
        >
          <FcLeave size={20} color="white" />
          {/* Unread Badge */}
          {unreadLeaveCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
              {unreadLeaveCount > 99 ? '99+' : unreadLeaveCount}
            </span>
          )}
        </Link>

        {/* User / Profile Logout */}
        <button
          type="button"
          onClick={() => logout?.(user?.UserId)}
          title={`Logged in as ${profileData?.FirstName || user?.EmployeeName || 'User'} (Click to Logout)`}
          className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold cursor-pointer overflow-hidden transition-all hover:scale-105 hover:ring-2 hover:ring-rose-500 active:scale-95 focus:outline-none"
        >
          {profileData?.ProfileImage ? (
            <img
              src={
                profileData.ProfileImage.startsWith('data:image')
                  ? profileData.ProfileImage
                  : `data:image/jpeg;base64,${profileData.ProfileImage}`
              }
              alt={profileData?.FirstName || 'Profile'}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{profileData?.FirstName?.charAt(0)?.toUpperCase() || 'U'}</span>
          )}
        </button>
      </div>
      <Modal
        isOpen={departmentModal}
        onClose={() => setDepartMentModal(false)}
        title={isMultiDepartmentMode ? 'Select Multiple Departments' : 'All Departments'}
        maxWidth="max-w-4xl"
      >
        <DepartmentListByEmployee
          selectedDepartment={selectedDepartment}
          selectedDepartments={selectedDepartments}
          isMultiMode={isMultiDepartmentMode}
          onToggleMultiMode={setIsMultiDepartmentMode}
          onSelect={(dept) => {
            if (!dept) {
              setSelectedDepartments(
                allDepartmentsList?.length > 0 ? allDepartmentsList : []
              );
            } else {
              setSelectedDepartment(dept);
            }
            setDepartMentModal(false);
          }}
          onMultiSelect={(depts) => {
            if (!depts || depts.length === 0) {
              setSelectedDepartments(
                allDepartmentsList?.length > 0 ? allDepartmentsList : []
              );
            } else {
              setSelectedDepartments(depts);
            }
            setDepartMentModal(false);
          }}
          onClose={() => setDepartMentModal(false)}
        />
      </Modal>

      <Modal
        isOpen={branchModal}
        onClose={() => setBranchModal(false)}
        title="Select Branches"
        maxWidth="max-w-3xl"
      >
        <BranchListByCompany
          selectedBranches={selectedBranches}
          onApply={(branches) => {
            setSelectedBranches(branches);
            setBranchModal(false);
          }}
          onClose={() => setBranchModal(false)}
        />
      </Modal>

      {/* Admin Check In / Out Modal */}
      <AdminCheckedIn
        isOpen={checkInModalOpen}
        onClose={() => setCheckInModalOpen(false)}
        isCheckOut={hasCheckedIn && !hasCheckedOut}
        onSuccess={() => {
          if (typeof refreshApp === 'function') refreshApp();
          fetchTodayAttendance();
        }}
      />
    </div>
  );
}

export default TopNav;
