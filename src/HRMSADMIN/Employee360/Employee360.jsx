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
import { getAllEmployeeListApi, getEmployeeDeatilsByEmployeeId } from '../../../Api/hrms';

/* =====================================================
   STATIC DEMO DATA (swap with API later)
===================================================== */
const attendance = {
  percentage: 92,
  present: 22,
  absent: 1,
  onLeave: 2,
  halfDay: 1,
  weeklyOff: 4,
  workingDays: 26,
};

const salary = {
  month: 'Sep 2025',
  totalEarnings: 485000,
  monthlyAverage: 40417,
  totalDeductions: 48500,
  earnings: [
    { name: 'Basic Salary', amount: 28500 },
    { name: 'HRA', amount: 4250 },
    { name: 'Conveyance', amount: 2000 },
    { name: 'Medical Allowance', amount: 2000 },
    { name: 'Other Allowance', amount: 3000 },
  ],
  deductions: [
    { name: 'Provident Fund (PF)', amount: 800 },
    { name: 'ESI', amount: 200 },
    { name: 'Professional Tax', amount: 200 },
    { name: 'Income Tax (TDS)', amount: 1500 },
    { name: 'Other Deductions', amount: 500 },
  ],
  netPay: 34750,
};

const leaves = [
  { id: 1, name: 'Casual Leave (CL)', used: 4, total: 8 },
  { id: 2, name: 'Sick Leave (SL)', used: 6, total: 8 },
  { id: 3, name: 'Earned Leave (EL)', used: 10, total: 15 },
  { id: 4, name: 'Maternity/Paternity', used: 0, total: 0 },
  { id: 5, name: 'Other Leave', used: 2, total: 5 },
];

const performance = {
  rating: 4.2,
  ratingLabel: 'Good Performer',
  lastAppraisal: 'Apr 2025',
  monthlyScores: [
    { month: 'Jan', score: 2.5 },
    { month: 'Feb', score: 2.8 },
    { month: 'Mar', score: 3.2 },
    { month: 'Apr', score: 3.0 },
    { month: 'May', score: 3.3 },
    { month: 'Jun', score: 3.8 },
    { month: 'Jul', score: 3.5 },
    { month: 'Aug', score: 3.5 },
    { month: 'Sep', score: 4.2 },
  ],
};

const trainings = [
  { id: 1, date: '15 Mar 2025', program: 'Infection Control Training', status: 'Completed' },
  { id: 2, date: '12 Jun 2025', program: 'BLS (Basic Life Support)', status: 'Completed' },
  { id: 3, date: '20 Aug 2025', program: 'Nursing Care Update', status: 'In Progress' },
  { id: 4, date: '05 Sep 2025', program: 'Patient Safety Workshop', status: 'Scheduled' },
];

const activities = [
  { id: 1, date: '22 Sep 2025', time: '09:02 AM', title: 'In-time', description: 'In-time Approved' },
  { id: 2, date: '20 Sep 2025', time: '', title: 'Leave Approved', description: 'Casual Leave (2 Days)' },
  { id: 3, date: '15 Sep 2025', time: '', title: 'Training Completed', description: 'Infection Control' },
  { id: 4, date: '05 Sep 2025', time: '', title: 'Salary Processed', description: 'Sep 2025' },
  { id: 5, date: '01 Sep 2025', time: '', title: 'Document Updated', description: 'Experience Certificate' },
];

/* =====================================================
   MAIN PAGE
===================================================== */
const Employee360ProfilePage = () => {
  const { user } = useAuth();
  const CompanyId = user?.CompanyId;
  const BranchId = user?.BranchId;

  const [employees, setEmployees] = useState([]);
  const [employeesLoading, setEmployeesLoading] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const [activeTab, setActiveTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  /* ---------- Fetch ---------- */
  useEffect(() => {
    if (CompanyId && BranchId) fetchEmployees();
  }, [CompanyId, BranchId]);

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
    setSelectedEmployee(emp);
    console.log('emp', emp);
    getEmployeeDetailsById(emp.EmployeeId)
    setDropdownOpen(false);
    setSearch('');
    setActiveTab('overview');
  };

  const handleClearSelection = () => {
    setSelectedEmployee(null);
    setSearch('');
    setActiveTab('overview');
  };

  const handleQuickAction = (actionId) => {
    console.log('Selected quick action:', actionId);
  };


  const getEmployeeDetailsById=async(employeeId)=>{
    try {
      setDetailsLoading(true);
      const response = await getEmployeeDeatilsByEmployeeId(employeeId);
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
  }




  /* ---------- Derived employee object for header ---------- */
  const employeeForHeader = selectedEmployee
    ? {
        name: selectedEmployee.EmployeeName?.trim() || '—',
        employeeId: selectedEmployee.EmployeeCode || '—',
        designation: selectedEmployee.DesignationName || '—',
        department: selectedEmployee.DepartmentName || '—',
        status: selectedEmployee.EmploymentStatus || '—',
        phone: selectedEmployee.MobileNo || '—',
        email: selectedEmployee.UserEmail || selectedEmployee.Email || '—',
        joiningDate: formatDate(selectedEmployee.JoiningDate),
        reportingTo: selectedEmployee.RoleName || '—',
        dateOfBirth: '—',
        gender: '—',
        bloodGroup: '—',
        employmentType: selectedEmployee.EmployeeType || '—',
        maritalStatus: '—',
        address: selectedEmployee.BranchName || '—',
        currentDate: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        currentTime: new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        quote: 'Dedicated to Care, Committed to People.',
        leaveTaken: 12,
        leaveAllowance: 24,
      }
    : null;

  /* =====================================================
     RENDER
  ===================================================== */
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl p-4 space-y-3">

        {/* ============ STEP 1: EMPLOYEE SELECTOR ============ */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#042e41]/10 flex items-center justify-center text-[#042e41]">
              <FaUser size={18} />
            </div>
            <div className="flex-1">
              <h2 className="text-sm font-semibold text-slate-900">
                Select Employee
              </h2>
              <p className="text-xs text-slate-500">
                Choose an employee to view their 360° profile
              </p>
            </div>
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
            {/* Back button */}
            <button
              type="button"
              onClick={handleClearSelection}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#042e41] transition"
            >
              <FaArrowLeft size={12} />
              Back to employee list
            </button>

            {/* Profile header */}
            <ProfileHeader
              employee={employeeForHeader}
              onBack={handleClearSelection}
              onEdit={() => console.log('Edit Profile')}
              onDownload={() => console.log('Download Profile')}
              onMore={() => console.log('More options')}
            />

            {/* Summary Cards */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <StatCard
                icon="▦"
                title="Attendance (YTD)"
                value={`${attendance.percentage}%`}
                subtitle={`${attendance.present} / ${attendance.workingDays} Days`}
                iconBg="bg-sky-100"
                iconColor="text-sky-600"
              />
              <StatCard
                icon="₹"
                title="Total Earnings (YTD)"
                value={`₹ ${salary.totalEarnings.toLocaleString('en-IN')}`}
                subtitle={`Avg. Monthly: ₹ ${salary.monthlyAverage.toLocaleString('en-IN')}`}
                iconBg="bg-emerald-100"
                iconColor="text-emerald-600"
              />
              <StatCard
                icon="▣"
                title="Total Deductions (YTD)"
                value={`₹ ${salary.totalDeductions.toLocaleString('en-IN')}`}
                subtitle="Tax, PF, ESI etc."
                iconBg="bg-rose-100"
                iconColor="text-rose-600"
              />
              <StatCard
                icon="▣"
                title="Leave Taken (YTD)"
                value={`${employeeForHeader.leaveTaken} Days`}
                subtitle={`of ${employeeForHeader.leaveAllowance} Days`}
                iconBg="bg-violet-100"
                iconColor="text-violet-600"
              />
              <StatCard
                icon="★"
                title="Performance Rating"
                value={`${performance.rating} / 5`}
                subtitle={performance.ratingLabel}
                iconBg="bg-amber-100"
                iconColor="text-amber-600"
              />
            </section>

            {/* Main Dashboard */}
            <section className="grid grid-cols-1 gap-3 xl:grid-cols-3">
              <AttendanceSummary attendance={attendance} />
              <SalaryDetails salary={salary} />
              <LeaveBalance
                leaves={leaves}
                onViewAll={() => setActiveTab('leave')}
              />
            </section>

            {/* Performance / Training / Activities */}
            <section className="grid grid-cols-1 gap-3 lg:grid-cols-2 2xl:grid-cols-3">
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