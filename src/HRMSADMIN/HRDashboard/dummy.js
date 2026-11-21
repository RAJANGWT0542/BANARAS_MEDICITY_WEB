export const dashboardStats = [
  {
    id: 1,
    title: 'Total Employees',
    value: 412,
    change: 12,
    comparison: 'vs. last month',
    icon: 'users',
    color: 'blue',
    bgColor: 'bg-blue-50',
    iconColor: 'text-blue-600',
  },
  {
    id: 2,
    title: 'Doctors',
    value: 98,
    change: 3,
    comparison: '',
    icon: 'stethoscope',
    color: 'green',
    bgColor: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
  },
  {
    id: 3,
    title: 'Nursing Staff',
    value: 156,
    change: 5,
    comparison: '',
    icon: 'nurse',
    color: 'red',
    bgColor: 'bg-rose-50',
    iconColor: 'text-rose-600',
  },
  {
    id: 4,
    title: 'Support Staff',
    value: 108,
    change: 4,
    comparison: '',
    icon: 'users',
    color: 'orange',
    bgColor: 'bg-orange-50',
    iconColor: 'text-orange-600',
  },
  {
    id: 5,
    title: 'New Joinings',
    value: 15,
    change: null,
    comparison: 'This Month',
    icon: 'user-plus',
    color: 'purple',
    bgColor: 'bg-violet-50',
    iconColor: 'text-violet-600',
  },
  {
    id: 6,
    title: 'Resignations',
    value: 6,
    change: null,
    comparison: 'This Month',
    icon: 'user-minus',
    color: 'pink',
    bgColor: 'bg-pink-50',
    iconColor: 'text-rose-600',
  },
];

// ---------------------------------------------------------
// 2. DEPARTMENT-WISE STAFF
// ---------------------------------------------------------

export const departmentStaff = [
  { id: 1, name: 'Nursing', employees: 156 },
  { id: 2, name: 'Doctors', employees: 98 },
  { id: 3, name: 'Administration', employees: 42 },
  { id: 4, name: 'Pharmacy', employees: 28 },
  { id: 5, name: 'Laboratory', employees: 24 },
  { id: 6, name: 'Radiology', employees: 22 },
  { id: 7, name: 'Housekeeping', employees: 20 },
  { id: 8, name: 'Maintenance', employees: 14 },
  { id: 9, name: 'Emergency', employees: 18 },
  { id: 10, name: 'Others', employees: 28 },
];

// ---------------------------------------------------------
// 6. PAYROLL SUMMARY
// ---------------------------------------------------------

export const payrollSummary = {
  title: 'Total Payroll Cost',
  amount: 4236500,
  change: 4.2,
  comparison: 'vs. last month',

  breakdown: [
    {
      id: 1,
      title: 'Basic Salary',
      amount: 2875000,
    },
    {
      id: 2,
      title: 'Allowances',
      amount: 812500,
    },
    {
      id: 3,
      title: 'Deductions',
      amount: 345000,
    },
    {
      id: 4,
      title: 'Net Payroll',
      amount: 4236500,
    },
  ],
};

// ---------------------------------------------------------
// 7. SALARY DISTRIBUTION
// ---------------------------------------------------------

export const salaryDistribution = {
  title: 'Salary Distribution (CTC)',
  categories: [
    { id: 1, range: '< 2 L', count: 48 },
    { id: 2, range: '2 - 4 L', count: 96 },
    { id: 3, range: '4 - 6 L', count: 118 },
    { id: 4, range: '6 - 8 L', count: 82 },
    { id: 5, range: '8 - 12 L', count: 46 },
    { id: 6, range: '> 12 L', count: 22 },
  ],
};

// ---------------------------------------------------------
// 11. ANNOUNCEMENTS
// ---------------------------------------------------------

export const announcements = [
  {
    id: 1,
    title: 'HR Policy Update',
    description: 'New leave policy effective from 1st Oct 2025.',
    date: '20 Sep 2025',
    icon: 'megaphone',
    color: 'text-amber-500',
  },
  {
    id: 2,
    title: 'Health Checkup Camp',
    description: 'Annual health checkup on 25th Sep.',
    date: '18 Sep 2025',
    icon: 'heart-pulse',
    color: 'text-rose-500',
  },
  {
    id: 3,
    title: 'Fire Safety Training',
    description: 'Mandatory for all staff members.',
    date: '15 Sep 2025',
    icon: 'graduation-cap',
    color: 'text-blue-500',
  },
  {
    id: 4,
    title: 'Flu Vaccination Drive',
    description: 'Free vaccination for all employees.',
    date: '12 Sep 2025',
    icon: 'syringe',
    color: 'text-emerald-500',
  },
  {
    id: 5,
    title: 'Staff Meeting',
    description: 'Monthly HR meeting on 30 Sep at 4 PM.',
    date: '10 Sep 2025',
    icon: 'users',
    color: 'text-orange-500',
  },
];

// ---------------------------------------------------------
// 12. TOP EARNERS
// ---------------------------------------------------------

export const topEarners = [
  {
    id: 1,
    employeeId: 'EMP001',
    name: 'Dr. Rohan Mehta',
    designation: 'Director',
    salary: 245000,
    rank: 1,
    avatar: null,
  },
  {
    id: 2,
    employeeId: 'EMP002',
    name: 'Dr. Neha Sharma',
    designation: 'Consultant',
    salary: 210000,
    rank: 2,
    avatar: null,
  },
  {
    id: 3,
    employeeId: 'EMP003',
    name: 'Ravi Singh',
    designation: 'Nursing Incharge',
    salary: 125000,
    rank: 3,
    avatar: null,
  },
  {
    id: 4,
    employeeId: 'EMP004',
    name: 'Amit Kumar',
    designation: 'IT Executive',
    salary: 110000,
    rank: 4,
    avatar: null,
  },
  {
    id: 5,
    employeeId: 'EMP005',
    name: 'Pooja Verma',
    designation: 'Lab Technician',
    salary: 95000,
    rank: 5,
    avatar: null,
  },
];

// ---------------------------------------------------------
// 13. LEAVE SUMMARY
// ---------------------------------------------------------

export const leaveSummary = {
  title: 'Leave Summary (This Month)',
  categories: [
    {
      id: 1,
      name: 'Total Leave',
      count: 24,
      icon: 'calendar-days',
      color: 'text-blue-500',
    },
    {
      id: 2,
      name: 'Casual Leave',
      count: 12,
      icon: 'plane',
      color: 'text-sky-500',
    },
    {
      id: 3,
      name: 'Sick Leave',
      count: 6,
      icon: 'umbrella',
      color: 'text-pink-500',
    },
    {
      id: 4,
      name: 'Earned Leave',
      count: 4,
      icon: 'briefcase-medical',
      color: 'text-emerald-500',
    },
    {
      id: 5,
      name: 'Other Leave',
      count: 2,
      icon: 'file-text',
      color: 'text-violet-500',
    },
  ],
};

// ---------------------------------------------------------
// 14. QUICK ACTIONS
// ---------------------------------------------------------

export const quickActions = [
  {
    id: 1,
    title: 'Add Employee',
    icon: 'user-plus',
    color: 'text-sky-600',
    bgColor: 'bg-sky-50',
    action: 'add-employee',
    path: '/add-employee',
  },
  {
    id: 2,
    title: 'Process Salary',
    icon: 'wallet',
    color: 'text-orange-500',
    bgColor: 'bg-orange-50',
    action: 'process-salary',
    path: '/salary-slip',
  },

  {
    id: 5,
    title: 'Duty Roster',
    icon: 'clock',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    action: 'duty-roster',
    path: '/duty-roaster',
  },
  {
    id: 6,
    title: 'Manage Deduction',
    icon: 'wallet',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    action: 'manage-deduction',
    path:'/create-salary-structure'
  },
];
