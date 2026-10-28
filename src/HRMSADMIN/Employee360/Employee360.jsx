import { useEffect, useMemo, useState } from 'react';
import {
  FaSearch,
  FaUser,
  FaChevronDown,
  FaTimes,
  FaBuilding,
} from 'react-icons/fa';

import ProfileHeader from './ProfileHeader';
import StatCard from './StatCard';
import AttendanceSummary from './AttendanceSummary';
import SalaryDetails from './SalaryDetails';
import LeaveBalance from './LeaveBalance';
import { useAuth } from '../../../hook/AuthContext';
import {
  getEmployee360AttendanceApi,
  getEmployee360LeaveBalanceApi,
  getEmployee360StatsCardApi,
} from '../../../Api/hrms';
import { useDispatch, useSelector } from 'react-redux';
import {
  getAllDepartmentsApi,
  getEmployeesByDepartmentId,
  setSelectedDepartmentId,
} from '../../app/features/adminHrSlice';

const Employee360ProfilePage = () => {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const CompanyId = user?.CompanyId ?? user?.companyId;
  const BranchId  = user?.BranchId ?? user?.branchId;

  /* ---------- Employee and department lists from Redux ---------- */
  const allDepartments = useSelector((state) => state.adminHr.allDepartments) || [];
  const allEmployees = useSelector((state) => state.adminHr.allEmployees) || [];
  const departmentEmployees = useSelector((state) => state.adminHr.employeesByDepartmentId) || [];
  const reduxSelectedDeptId = useSelector((state) => state.adminHr.selectedDepartmentId) || '';
  const employeesLoading = useSelector((state) => state.adminHr.loading) || false;

  const currentD = new Date();
  const currentYear = currentD.getFullYear();
  const [month, setMonth] = useState(currentD.getMonth() + 1);
  const [year,  setYear]  = useState(currentYear);

  const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

  const months = [
    { value: 1,  label: 'January'   },
    { value: 2,  label: 'February'  },
    { value: 3,  label: 'March'     },
    { value: 4,  label: 'April'     },
    { value: 5,  label: 'May'       },
    { value: 6,  label: 'June'      },
    { value: 7,  label: 'July'      },
    { value: 8,  label: 'August'    },
    { value: 9,  label: 'September' },
    { value: 10, label: 'October'   },
    { value: 11, label: 'November'  },
    { value: 12, label: 'December'  },
  ];

  const [selectedDepartmentId, setLocalSelectedDepartmentId] = useState(reduxSelectedDeptId);
  const [selectedEmployee, setSelectedEmployee]           = useState(null);
  const [attendanceSummaryData, setAttendanceSummaryData] = useState({});
  const [attendanceData, setAttendanceData]               = useState(null);
  const [leaveBalance, setLeaveBalance]                   = useState([]);
  const [activeTab, setActiveTab]                         = useState('overview');
  const [search, setSearch]                               = useState('');
  const [dropdownOpen, setDropdownOpen]                   = useState(false);

  /* ---------- Fetch departments if not loaded ---------- */
  useEffect(() => {
    if (allDepartments.length === 0 && CompanyId && BranchId) {
      dispatch(getAllDepartmentsApi({ companyId: CompanyId, branchId: BranchId }));
    }
  }, [allDepartments.length, CompanyId, BranchId, dispatch]);

  /* ---------- Sync local department state if Redux changes ---------- */
  useEffect(() => {
    if (reduxSelectedDeptId && reduxSelectedDeptId !== selectedDepartmentId) {
      setLocalSelectedDepartmentId(reduxSelectedDeptId);
    }
  }, [reduxSelectedDeptId]);

  /* ---------- Fetch employee data on month/year change ---------- */
  useEffect(() => {
    const empId = getEmpId(selectedEmployee);
    if (empId) {
      fetchAttendanceDataemployee360(empId, month, year);
      fetchStatsdataemployee360(empId, month, year);
      fetchLeaveBalanceemployee360(empId, year);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, year]);

  /* ---------- Available employees based on selected department ---------- */
  const availableEmployees = useMemo(() => {
    if (selectedDepartmentId) {
      return departmentEmployees;
    }
    return allEmployees;
  }, [selectedDepartmentId, departmentEmployees, allEmployees]);

  /* ---------- Filtered employee list ---------- */
  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return availableEmployees;

    return availableEmployees.filter((e) =>
      getEmpName(e).toLowerCase().includes(q) ||
      getEmpCode(e).toLowerCase().includes(q) ||
      getDeptName(e).toLowerCase().includes(q) ||
      getDesigName(e).toLowerCase().includes(q) ||
      (e?.mobileNo || e?.MobileNo)?.includes(q)
    );
  }, [availableEmployees, search]);

  /* ---------- Handlers ---------- */
  const handleDepartmentChange = (deptId) => {
    setLocalSelectedDepartmentId(deptId);
    dispatch(setSelectedDepartmentId(deptId));
    handleClearSelection();
    if (deptId || user?.DepartmentId) {
      dispatch(getEmployeesByDepartmentId(deptId || user?.DepartmentId));
    }
  };

  const handleSelectEmployee = (emp) => {
    const empId = getEmpId(emp);
    setSelectedEmployee(emp);
    setAttendanceSummaryData({});
    setAttendanceData(null);
    setLeaveBalance([]);
    setDropdownOpen(false);
    setSearch('');
    setActiveTab('overview');

    if (empId) {
      fetchAttendanceDataemployee360(empId, month, year);
      fetchStatsdataemployee360(empId, month, year);
      fetchLeaveBalanceemployee360(empId, year);
    }
  };

  const fetchStatsdataemployee360 = async (employeeId, m = month, y = year) => {
    if (!employeeId) return;
    try {
      const response = await getEmployee360StatsCardApi(CompanyId, BranchId, employeeId, m, y);
      setAttendanceSummaryData(response?.data || {});
    } catch (error) {
      console.log('error 360:', error);
    }
  };

  const fetchAttendanceDataemployee360 = async (employeeId, m = month, y = year) => {
    if (!employeeId) return;
    try {
      const response = await getEmployee360AttendanceApi(CompanyId, BranchId, employeeId, m, y);
      setAttendanceData(response?.data || null);
    } catch (error) {
      console.log('error 360:', error);
    }
  };

  const fetchLeaveBalanceemployee360 = async (employeeId, y = year) => {
    if (!employeeId) return;
    try {
      const response = await getEmployee360LeaveBalanceApi(CompanyId, BranchId, employeeId, y);
      setLeaveBalance(response?.data?.[0] || response?.data || []);
    } catch (error) {
      console.log('error 360:', error);
    }
  };

  const handleClearSelection = () => {
    setSelectedEmployee(null);
    setAttendanceSummaryData({});
    setAttendanceData(null);
    setLeaveBalance([]);
    setSearch('');
    setActiveTab('overview');
  };

  return (
    <main className="min-h-screen">
      <div className="space-y-3">

        {/* ============ STEP 1: DEPARTMENT, EMPLOYEE SELECTOR & MONTH/YEAR ============ */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#042e41]/10 flex items-center justify-center text-[#042e41]">
                <FaUser size={18} />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Select Employee &amp; Period
                </h2>
                <p className="text-xs text-slate-500">
                  Choose department, employee, and month/year to view 360° profile
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#042e41] shadow-sm cursor-pointer"
              >
                {months.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>

              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#042e41] shadow-sm cursor-pointer"
              >
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>

              {selectedEmployee && (
                <button
                  type="button"
                  onClick={handleClearSelection}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 transition"
                >
                  <FaTimes size={10} />
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Department & Employee Dropdown Selectors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* 1. Department Dropdown */}
            {user?.RoleName==="Super Admin"&&<div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <FaBuilding className="text-[#042e41]" size={12} />
                Select Department
              </label>
              <select
                value={selectedDepartmentId}
                onChange={(e) => handleDepartmentChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41] shadow-sm cursor-pointer"
              >
                <option value="">-- All Departments / Select Department --</option>
                {allDepartments.map((dept) => {
                  const id = dept?.DepartmentId ?? dept?.departmentId;
                  const name = dept?.DepartmentName ?? dept?.departmentName;
                  return (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  );
                })}
              </select>
            </div>}

            {/* 2. Employee Searchable Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <FaUser className="text-[#042e41]" size={12} />
                Select Employee
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDropdownOpen((v) => !v)}
                  disabled={employeesLoading}
                  className="w-full flex items-center justify-between gap-3 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-left hover:border-slate-400 focus:border-[#042e41] outline-none transition disabled:bg-slate-50 disabled:cursor-not-allowed shadow-sm"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FaSearch size={13} className="text-slate-400 shrink-0" />
                    <span
                      className={`truncate ${
                        selectedEmployee ? 'text-slate-800 font-medium' : 'text-slate-400'
                      }`}
                    >
                      {employeesLoading
                        ? 'Loading employees…'
                        : selectedEmployee
                          ? `${getEmpName(selectedEmployee)} (${getEmpCode(selectedEmployee)})`
                          : selectedDepartmentId
                            ? 'Search or select employee from department…'
                            : 'Search or select an employee…'}
                    </span>
                  </div>
                  <FaChevronDown
                    size={12}
                    className={`text-slate-400 shrink-0 transition-transform ${
                      dropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {dropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setDropdownOpen(false)}
                    />

                    <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
                      <div className="p-2 border-b border-slate-100">
                        <div className="relative">
                          <FaSearch
                            size={12}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                          />
                          <input
                            autoFocus
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name, code, department…"
                            className="w-full pl-8 pr-3 py-2 text-sm rounded-md border border-slate-200 outline-none focus:border-[#042e41]"
                          />
                        </div>
                      </div>

                      <div className="max-h-72 overflow-y-auto">
                        {filteredEmployees.length === 0 ? (
                          <div className="px-4 py-8 text-center text-sm text-slate-500">
                            {employeesLoading
                              ? 'Loading employees…'
                              : selectedDepartmentId
                                ? 'No employees found in this department'
                                : 'No employees found'}
                          </div>
                        ) : (
                          filteredEmployees.map((emp) => {
                            const empId = getEmpId(emp);
                            const empName = getEmpName(emp);
                            const empCode = getEmpCode(emp);
                            const desigName = getDesigName(emp);
                            const empActive = getEmpActive(emp);
                            const photo = getEmpPhoto(emp);
                            const isSelected = getEmpId(selectedEmployee) === empId;

                            return (
                              <button
                                key={empId}
                                type="button"
                                onClick={() => handleSelectEmployee(emp)}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors border-b border-slate-50 last:border-0 ${
                                  isSelected ? 'bg-[#042e41]/5' : 'hover:bg-slate-50'
                                }`}
                              >
                                {photo ? (
                                  <img
                                    src={photo}
                                    alt={empName}
                                    className="w-9 h-9 rounded-full object-cover shrink-0"
                                  />
                                ) : (
                                  <div className="w-9 h-9 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-semibold shrink-0">
                                    {getInitials(empName)}
                                  </div>
                                )}

                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-slate-800 truncate">
                                    {empName}
                                  </p>
                                  <p className="text-xs text-slate-500 truncate">
                                    {empCode} • {desigName || '—'}
                                  </p>
                                </div>

                                <span
                                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                                    empActive
                                      ? 'bg-green-100 text-green-700'
                                      : 'bg-slate-100 text-slate-500'
                                  }`}
                                >
                                  {empActive ? 'Active' : 'Inactive'}
                                </span>
                              </button>
                            );
                          })
                        )}
                      </div>

                      <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500">
                        {filteredEmployees.length} of {availableEmployees.length} employees
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ============ STEP 2: PROFILE ============ */}
        {!selectedEmployee ? (
          <EmptyProfileState loading={employeesLoading} />
        ) : (
          <>
            <ProfileHeader
              onBack={handleClearSelection}
              onEdit={() => console.log('Edit Profile')}
              onDownload={() => console.log('Download Profile')}
              onMore={() => console.log('More options')}
              employeeId={getEmpId(selectedEmployee)}
            />

            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                icon="▦"
                title="Attendance (YTD)"
                value={`${attendanceSummaryData?.AttendancePercentage ?? 0}%`}
                subtitle={`${attendanceSummaryData?.PresentDays ?? 0} / ${attendanceSummaryData?.TotalWorkingDays ?? 0} Days`}
                iconBg="bg-sky-100"
                iconColor="text-sky-600"
              />
              <StatCard
                icon="₹"
                title="Total Earnings (YTD)"
                value={`₹ ${(attendanceData?.TotalEarnings ?? 0).toLocaleString('en-IN')}`}
                iconBg="bg-emerald-100"
                iconColor="text-emerald-600"
              />
              <StatCard
                icon="▣"
                title="Total Deductions (YTD)"
                value={`₹ ${(attendanceData?.TotalDeductions ?? 0).toLocaleString('en-IN')}`}
                subtitle="Tax, PF, ESI etc."
                iconBg="bg-rose-100"
                iconColor="text-rose-600"
              />
              <StatCard
                icon="▣"
                title="Leave Taken (YTD)"
                value={`${attendanceData?.LeaveDays ?? 0} Days`}
                iconBg="bg-violet-100"
                iconColor="text-violet-600"
              />
            </section>

            <section className="grid grid-cols-1 gap-3 xl:grid-cols-3">
              <AttendanceSummary attendance={attendanceSummaryData || {}} />
              <SalaryDetails
                employeeId={getEmpId(selectedEmployee)}
                companyId={CompanyId}
                branchIds={BranchId}
                month={month}
                year={year}
              />
              <LeaveBalance
                leaveBalance={leaveBalance}
                onViewAll={() => setActiveTab('leave')}
              />
            </section>
          </>
        )}
      </div>
    </main>
  );
};

export default Employee360ProfilePage;

/* =====================================================
   EMPTY STATE
===================================================== */
const EmptyProfileState = ({ loading }) => (
  <div className="bg-white rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center py-20">
    <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-3">
      <FaUser size={24} className="text-slate-400" />
    </div>
    <p className="text-sm font-medium text-slate-600">
      {loading ? 'Loading employees…' : 'No employee selected'}
    </p>
    <p className="text-xs text-slate-400 mt-1">
      Pick a department and employee above to view their 360° profile
    </p>
  </div>
);

/* =====================================================
   HELPERS
===================================================== */
const getEmpId = (emp) => emp?.employeeId ?? emp?.EmployeeId;
const getEmpName = (emp) => (emp?.employeeName ?? emp?.EmployeeName ?? '').trim();
const getEmpCode = (emp) => emp?.employeeCode ?? emp?.EmployeeCode ?? '';
const getDeptName = (emp) => emp?.departmentName ?? emp?.DepartmentName ?? '';
const getDesigName = (emp) => emp?.designationName ?? emp?.DesignationName ?? '';
const getEmpActive = (emp) => emp?.employeeIsActive ?? emp?.IsActive ?? true;
const getEmpPhoto = (emp) => {
  const photo = emp?.profilePhoto ?? emp?.ProfileImageBase64;
  if (!photo) return null;
  if (photo.startsWith('data:')) return photo;
  return `data:${emp?.ProfileImageContentType || 'image/jpeg'};base64,${photo}`;
};

const getInitials = (name = '') =>
  name
    .trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('') || '?';