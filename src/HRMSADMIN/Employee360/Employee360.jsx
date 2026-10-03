import { useEffect, useMemo, useState } from 'react';
import { FaSearch, FaUser, FaChevronDown, FaTimes, FaArrowLeft } from 'react-icons/fa';

import ProfileHeader from './ProfileHeader';
import StatCard from './StatCard';
import AttendanceSummary from './AttendanceSummary';
import SalaryDetails from './SalaryDetails';
import LeaveBalance from './LeaveBalance';
import PerformanceOverview from './PerformanceOverview';
import TrainingDevelopment from './TrainingDevelopment';
import RecentActivities from './RecentActivities';
import { useAuth } from '../../../hook/AuthContext';
import { getAllEmployeeListApi, getEmployee360AttendanceApi, getEmployee360LeaveBalanceApi, getEmployee360StatsCardApi, getEmployeeDeatilsByEmployeeId } from '../../../Api/hrms';



const Employee360ProfilePage = () => {
  const { user } = useAuth();
  const CompanyId = user?.CompanyId;
  const BranchId = user?.BranchId;

  const currentD = new Date();
  const currentYear = currentD.getFullYear();
  const [month, setMonth] = useState(currentD.getMonth() + 1);
  const [year, setYear] = useState(currentYear);

  // Generate 5 years before and 5 years after current year (11 years in total)
  const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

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

  const [employees, setEmployees] = useState([]);
  const [employeesLoading, setEmployeesLoading] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [attendanceSummaryData, setAttendanceSummaryData] = useState({});
  const [attendanceData, setAttendanceData] = useState(null);
  const [leaveBalance, setLeaveBalance] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  /* ---------- Fetch Employee List ---------- */
  useEffect(() => {
    if (CompanyId && BranchId) fetchEmployees();
  }, [CompanyId, BranchId]);

  /* ---------- Fetch Employee Data on Month / Year Change ---------- */
  useEffect(() => {
    const empId = selectedEmployee?.EmployeeId || selectedEmployee?.employeeId;
    if (empId) {
      fetchAttendanceDataemployee360(empId, month, year);
      fetchStatsdataemployee360(empId, month, year);
      fetchLeaveBalanceemployee360(empId, year);
    }
  }, [month, year]);

  const fetchEmployees = async () => {
    try {
      setEmployeesLoading(true);
      const payload = {
        companyId: Number(CompanyId),
        branchIds: String(BranchId),
      };
      const response = await getAllEmployeeListApi(payload);
      if (response?.status === 1) {
        setEmployees(response.data || []);
      } else {
        setEmployees([]);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
      setEmployees([]);
    } finally {
      setEmployeesLoading(false);
    }
  };

  /* ---------- Filtered list ---------- */
  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (e) =>
        e.EmployeeName?.toLowerCase().includes(q) ||
        e.EmployeeCode?.toLowerCase().includes(q) ||
        e.DepartmentName?.toLowerCase().includes(q) ||
        e.DesignationName?.toLowerCase().includes(q) ||
        e.MobileNo?.includes(q)
    );
  }, [employees, search]);

  /* ---------- Handlers ---------- */
  const handleSelectEmployee = (emp) => {
    const empId = emp?.EmployeeId || emp?.employeeId;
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
      console.log("attendance summary::", response);
    } catch (error) {
      console.log("error 360:", error);
    }
  };

  const fetchAttendanceDataemployee360 = async (employeeId, m = month, y = year) => {
    if (!employeeId) return;
    try {
      const response = await getEmployee360AttendanceApi(CompanyId, BranchId, employeeId, m, y);
      setAttendanceData(response?.data || null);
      console.log("attendance 360:", response);
    } catch (error) {
      console.log("error 360:", error);
    }
  };

  const fetchLeaveBalanceemployee360 = async (employeeId, y = year) => {
    if (!employeeId) return;
    try {
      const response = await getEmployee360LeaveBalanceApi(CompanyId, BranchId, employeeId, y);
      setLeaveBalance(response?.data?.[0] || response?.data || []);
      console.log("leave balance 360:", response);
    } catch (error) {
      console.log("error 360:", error);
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
        {/* ============ STEP 1: EMPLOYEE SELECTOR & MONTH/YEAR ============ */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#042e41]/10 flex items-center justify-center text-[#042e41]">
                <FaUser size={18} />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Select Employee & Period
                </h2>
                <p className="text-xs text-slate-500">
                  Choose an employee and select month/year to view 360° profile
                </p>
              </div>
            </div>

            {/* Month & Year Selectors (5 years before & after current year) */}
            <div className="flex items-center gap-2">
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#042e41] shadow-sm cursor-pointer"
              >
                {months.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>

              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#042e41] shadow-sm cursor-pointer"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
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

          {/* Searchable Select */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setDropdownOpen((v) => !v)}
              disabled={employeesLoading}
              className="w-full flex items-center justify-between gap-3 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-left hover:border-slate-400 focus:border-[#042e41] outline-none transition disabled:bg-slate-50 disabled:cursor-not-allowed"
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
                    ? `${selectedEmployee.EmployeeName} (${selectedEmployee.EmployeeCode})`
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

            {/* Dropdown */}
            {dropdownOpen && (
              <>
                {/* Click outside to close */}
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setDropdownOpen(false)}
                />

                <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
                  {/* Search input */}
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

                  {/* Options */}
                  <div className="max-h-72 overflow-y-auto">
                    {filteredEmployees.length === 0 ? (
                      <div className="px-4 py-8 text-center text-sm text-slate-500">
                        No employees found
                      </div>
                    ) : (
                      filteredEmployees.map((emp) => {
                        const isSelected =
                          selectedEmployee?.EmployeeId === emp.EmployeeId;

                        return (
                          <button
                            key={emp.EmployeeId}
                            type="button"
                            onClick={() => handleSelectEmployee(emp)}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors border-b border-slate-50 last:border-0 ${
                              isSelected
                                ? 'bg-[#042e41]/5'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            {/* Avatar */}
                            {emp.ProfileImageBase64 ? (
                              <img
                                src={`data:${emp.ProfileImageContentType};base64,${emp.ProfileImageBase64}`}
                                alt={emp.EmployeeName}
                                className="w-9 h-9 rounded-full object-cover shrink-0"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-semibold shrink-0">
                                {getInitials(emp.EmployeeName)}
                              </div>
                            )}

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-slate-800 truncate">
                                {emp.EmployeeName?.trim()}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                {emp.EmployeeCode} • {emp.DesignationName || '—'}
                              </p>
                            </div>

                            {/* Status */}
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                                emp.IsActive
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {emp.IsActive ? 'Active' : 'Inactive'}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>

                  {/* Footer count */}
                  <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500">
                    {filteredEmployees.length} of {employees.length} employees
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* ============ STEP 2: PROFILE (only after selection) ============ */}
        {!selectedEmployee ? (
          <EmptyProfileState loading={employeesLoading} />
        ) : (
          <>
            
            {/* Profile header */}
            <ProfileHeader

              onBack={handleClearSelection}
              onEdit={() => console.log('Edit Profile')}
              onDownload={() => console.log('Download Profile')}
              onMore={() => console.log('More options')}
              employeeId={selectedEmployee?.EmployeeId || selectedEmployee?.employeeId}
            />

            {/* Summary Cards */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                icon="▦"
                title="Attendance (YTD)"
                value={`${attendanceSummaryData?.AttendancePercentage}%`}
                subtitle={`${attendanceSummaryData?.PresentDays} / ${attendanceSummaryData?.TotalWorkingDays} Days`}
                iconBg="bg-sky-100"
                iconColor="text-sky-600"
              />
              <StatCard
                icon="₹"
                title="Total Earnings (YTD)"
                value={`₹ ${attendanceData?.TotalEarnings.toLocaleString('en-IN') || 0}`}
                // subtitle={`Avg. Monthly: ₹ ${salary.monthlyAverage.toLocaleString('en-IN')}`}
                iconBg="bg-emerald-100"
                iconColor="text-emerald-600"
              />
              <StatCard
                icon="▣"
                title="Total Deductions (YTD)"
                value={`₹ ${attendanceData?.TotalDeductions.toLocaleString('en-IN') || 0}`}
                subtitle="Tax, PF, ESI etc."
                iconBg="bg-rose-100"
                iconColor="text-rose-600"
              />
              <StatCard
                icon="▣"
                title="Leave Taken (YTD)"
                value={`${attendanceData?.LeaveDays ||0} Days`}
                // subtitle={`of ${attendanceData?.leaveAllowance} Days`}
                iconBg="bg-violet-100"
                iconColor="text-violet-600"
              />
             
            </section>

            {/* Main Dashboard */}
            <section className="grid grid-cols-1 gap-3 xl:grid-cols-3">
              <AttendanceSummary attendance={attendanceSummaryData || {}} />
              <SalaryDetails
                employeeId={selectedEmployee?.EmployeeId || selectedEmployee?.employeeId}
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

            {/* Performance / Training / Activities */}
            {/* <section className="grid grid-cols-1 gap-3 lg:grid-cols-2 2xl:grid-cols-3">
              <PerformanceOverview
                performance={performance}
                onViewDetails={() => setActiveTab('performance')}
              />
              <TrainingDevelopment
                trainings={trainings}
                onViewAll={() => setActiveTab('training')}
              />
              <RecentActivities
                activities={activities}
                onViewAll={() => setActiveTab('timeline')}
              />
            </section> */}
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
      Pick an employee above to view their 360° profile
    </p>
  </div>
);

/* =====================================================
   HELPERS
===================================================== */
const getInitials = (name = '') =>
  name
    .trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('') || '?';

const formatDate = (value) => {
  if (!value) return '—';
  try {
    const d = new Date(value);
    if (isNaN(d)) return '—';
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
};