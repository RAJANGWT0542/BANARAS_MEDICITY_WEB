export const salaryTabs = [
  { id: "salary", label: "Salary Components" },
  { id: "statutory", label: "Statutory Contributions" },
  { id: "deductions", label: "Deductions" },
  { id: "tax", label: "Income Tax" },
  { id: "benefits", label: "Other Benefits" },
  { id: "remarks", label: "Remarks" },
];

export const earnings = [
  {
    id: 1,
    component: "Basic Pay",
    type: "Fixed",
    amount: 0,
    calculation: "-",
  },
  {
    id: 2,
    component: "Dearness Allowance (DA)",
    type: "Percentage",
    amount: 0,
    calculation: "42% of Basic",
  },
  {
    id: 3,
    component: "House Rent Allowance (HRA)",
    type: "Percentage",
    amount: 0,
    calculation: "24% of Basic",
  },
  {
    id: 4,
    component: "Transport Allowance (TA)",
    type: "Fixed",
    amount: 0,
    calculation: "-",
  },
  {
    id: 5,
    component: "Medical Allowance",
    type: "Fixed",
    amount: 0,
    calculation: "-",
  },
  {
    id: 6,
    component: "Special Allowance",
    type: "Fixed",
    amount: 0,
    calculation: "-",
  },
];

export const employerContributions = [
  {
    id: 1,
    component: "Employer PF",
    type: "Percentage",
    amount: 0,
    calculation: "12% of Basic",
  },
    {
    id: "employee-esic",
    component: "Employee ESIC",
    type: "Fixed",
    amount: 0,
    calculation: "As per salary structure",
  },
{
  id: "professional-tax",
  component: "Professional Tax (PT)",
  type: "Fixed",
  amount: 0,
  calculation: "As per State",
},
{
  id: "income-tax",
  component: "Income Tax (TDS)",
  type: "Fixed",
  amount: 0,
  calculation: "As per slab",
},
];

export const deductions = [

  {
    id: 1,
    component: "Other Deduction (e.g. Loan)",
    type: "Fixed",
    amount: 0,
    calculation: "-",
  },
];

export const governmentRules = [
  {
    id: 1,
    name: "Central Provident Fund (CPC)",
    enabled: true,
  },
  {
    id: 2,
    name: "EPF & EPS (Employees' Provident Fund)",
    enabled: true,
  },
  {
    id: 3,
    name: "EDLI (Employees' Deposit Linked Insurance)",
    enabled: true,
  },
  {
    id: 4,
    name: "Gratuity as per Payment of Gratuity Act",
    enabled: true,
  },
  {
    id: 5,
    name: "Professional Tax (State Government)",
    enabled: true,
  },
  {
    id: 6,
    name: "Income Tax as per IT Act",
    enabled: true,
  },
  {
    id: 7,
    name: "State Government Allowances",
    enabled: true,
  },
];

export const additionalOptions = [
  {
    id: "includeInSalary",
    label: "Include in Salary Processing",
    checked: true,
  },
  {
    id: "arrears",
    label: "Apply for Arrears/Revision",
    checked: false,
  },
  {
    id: "newJoinees",
    label: "Use for New Joinees",
    checked: true,
  },
  {
    id: "defaultDesignation",
    label: "Mark as Default for this Designation",
    checked: false,
  },
];

export const initialRemarks =
  "As per Uttar Pradesh State Government rules. Applicable for regular Nursing Staff (Level 7).";
