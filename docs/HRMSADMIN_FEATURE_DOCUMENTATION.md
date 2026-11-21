# SUDHA HRMS — HRMSADMIN Feature Documentation

A concise reference manual detailing each administrative feature under the **HRMSADMIN** portal within **SUDHA HRMS WEB**.

---

## 1. Executive Dashboard & Analytics

* **Modern HR Admin Dashboard (`/new-admin-dashboard`)**: Central executive cockpit delivering real-time workforce metrics, including total active headcount, present employees, absentees, and staff on leave. Features quick-action triggers, gender ratio charts, employment type distribution, department staffing breakdown, recent joinings, recent resignations, top earners, and upcoming birthdays.
* **Classic Admin Dashboard (`/admin-dashboard`)**: Operational overview showing branch/company distributions, live checked-in counters, active departments, and quick-access leave alerts.
* **Live Daily Attendance Monitors (`/today-*-employee`)**: Dedicated filtered views monitoring today's employee attendance in real time:
  * **Today All Employees**: Master listing of scheduled employees for the day.
  * **Today Present Employees**: Employees who have recorded a punch-in.
  * **Today Absent Employees**: Employees without punch records or approved leave.
  * **Today On-Leave Employees**: Employees with approved leave or off-duty status for the day.
* **Holiday Calendar (`/all-upcomming-holidays`)**: Visual annual company holiday calendar listing upcoming public, regional, and company holidays.

---

## 2. Employee Lifecycle & Personnel Management

* **Employee Directory (`/all-employees`)**: Comprehensive, searchable, and filterable employee database categorized by company, branch, department, and employment status. Provides instant access to profile inspection, updates, role assignment, and status toggles.
* **Employee Onboarding (`/add-employee`)**: Multi-step registration workflow capturing personal data, emergency contacts, organizational details, bank credentials, PF/ESIC numbers, and statutory identification documents, with a visual profile-completion progress indicator.
* **Employee Profile Updates (`UpdateEmployee`)**: Administrative interface to modify existing employee records, update job designations, update salary parameters, and upload missing credentials.
* **Account Activation & Deactivation (`ActiveDeactiveEmployee`)**: Secure controls to activate, suspend, or terminate employee portal access and company credentials.
* **Department Assignment (`AssignDepartment`)**: Tool for bulk or individual employee department transfers and organizational realignments.
* **Vaccination & Health Tracker (`EmployeeVaccineForm`)**: Health compliance register recording employee vaccination doses, certificates, and dates.
* **Client-Side / On-Site Employee Management (`/client-side-employee`)**: Tracking module for employees deployed to offsite client locations, managing project assignments, check-in authorizations, and deployment extensions.
* **Separation & Resignation Management (`/employee-resignation-application`)**: Exit portal to track employee resignation letters, reason categorization, notice period calculations, handover clearances, and final approval/rejection.

---

## 3. Employee 360° Profile

* **Employee 360° Dashboard (`/employee360`)**: Single-pane, holistic profile overview for any selected employee, consolidating data across:
  * **Profile Header**: Employment status, branch, department, designation, and reporting hierarchy.
  * **Key KPI Cards**: Punctuality index, total leaves taken, attendance rate, and pending approvals.
  * **Attendance Analytics**: Monthly calendar grid highlighting daily punch-in/out times, working hours, and anomalies.
  * **Leave Balances**: Live breakdown of available, accrued, and utilized balances across all leave categories (CL, SL, EL).
  * **Salary & Compensation Dossier**: Historical salary breakdown, gross vs. net pay, and statutory deduction details.

---

## 4. Time & Attendance Management

* **Daily Attendance Log (`/employee-attendance`)**: Real-time punch monitor displaying daily in/out records, location verification, and manual attendance correction controls for administrators.
* **Monthly Attendance Register (`/attendance-report`)**: Detailed monthly matrix view of employee attendance across all departments with standardized color-coded status codes (P = Present, A = Absent, L = Leave, WO = Week Off, HD = Half Day). Supports date filtering and instant export to Excel and PDF.
* **Time-Detailed Attendance Register (`attendanceReportWithTime`)**: Enhanced attendance report detailing exact clock-in times, clock-out times, total hours worked, and shift compliance.

---

## 5. Shift Scheduling & Duty Roster

* **Duty Roster Grid (`/duty-roaster`)**: Monthly visual shift schedule mapping employees against assigned shifts by branch and department. Includes quick day/night indicator badges and schedule export.
* **Create / Assign Duty Roster (`/duty-roaster/create`)**: Multi-employee shift planning interface allowing admins to allocate rotational, morning, general, or night shifts over customizable date ranges.
* **Shift Modification & Master Password Gate**: Secure workflow for modifying published rosters, safeguarded by master password authentication to prevent unauthorized alterations.

---

## 6. Leave & Remote Work Management

* **Leave Applications (`/employee-leave-application`)**: Processing hub for reviewing incoming employee leave applications, reviewing leave types and durations, adding admin remarks, and executing approvals or rejections.
* **Leave Quota Allocation (`/allocate-leave`)**: Configuration tool to credit annual or monthly leave allowances to employees based on tenure and company policy.
* **Short Permission / Gate Pass (`/allow-permission`)**: Management tool for short-duration absence requests (1–2 hour exit permits for personal/work errands) with tracked in/out timings.
* **Work From Home (WFH) Management (`/work-from-home-applications`)**: Portal to review, verify justification, approve, or reject remote work requests with full audit history.

---

## 7. Payroll, Compensation & Salary Structure

* **Salary Structure Builder (`/create-salary-structure`)**: Configurator for salary packages, defining:
  * **Gross Earnings**: Basic pay, HRA, DA, Special Allowance, and custom allowances.
  * **Statutory Deductions**: Employee PF, ESIC, Professional Tax (PT), and TDS withholding.
  * **Employer Contributions**: Employer PF, ESIC contributions, and compliance overheads.
  * **Statutory Rules**: Automated computation rules based on government wage ceilings.
* **Employee Salary Structure List (`/employee-salary-structure`)**: Register of all employees and their active salary structures, facilitating quick revision tracking.
* **Salary Slip Management (`/salary-slip`)**: Monthly payroll processing engine that calculates net pay from attendance and structure, generates itemized payslips, and exports them to PDF/Excel.

---

## 8. Overtime (OT) Management

* **Overtime Master (`/ot-master`)**: End-to-end overtime tracking system featuring:
  * **OT Rule Engine**: Definition of multiplier rates for normal days, weekly offs, and public holidays, along with minimum threshold qualifying minutes.
  * **Automated OT Calculation**: Automatic comparison of attendance punch logs against scheduled shift hours to compute billable overtime.
  * **Single Employee OT Ledger**: Day-by-day overtime verification, supervisor adjustment, and approval.
  * **Monthly OT Analytics**: Department-level overtime expense summaries and monthly expenditure trends.

---

## 9. Advance Salary & Loan Management

* **Advance Payment Overview (`/advance-payment`)**: Financial dashboard tracking total advance salary disbursed, recovered amounts, outstanding loans, and pending requests.
* **Advance Request Initiation (`/advance-request-form`)**: Application form enforcing eligibility criteria, policy limits, repayment installment tenures, and purpose categorization (medical, educational, emergency).
* **Pending & Approved Requests (`/advance-paymen/pending-request`, `/advance-paymen/approved-request`)**: Approval queue for reviewing employee eligibility, tenure, and prior repayment history before sanctioning advances.
* **Repayment Ledger & Recording (`RecordRepaymentForm`, `RepaymentHistory`)**: Tracking mechanism for automatic payroll EMI deductions and manual repayment entries.

---

## 10. Recruitment & Interview Management

* **Interview Master & Pipeline (`/interview`, `/interview-master`)**: Applicant tracking pipeline to record candidates, schedule interview rounds, manage candidate statuses, and maintain interviewer panel feedback.
* **Comprehensive Evaluation Dossier (`NewInterview`)**: Standardized candidate evaluation suite covering:
  * Candidate personal, educational, and professional background.
  * Objective skills rating rubrics and competence scoring.
  * Interview panel recommendations and digital sign-off.
* **Candidate-to-Employee Conversion (`ConvertCandidateModal`)**: Transition tool that transforms selected candidates directly into employee records, transferring interview data into the onboarding register.

---

## 11. Asset Management

* **Asset Inventory Dashboard (`/asset-management`)**: Central repository tracking all organizational physical assets (laptops, mobile devices, monitors, furniture, vehicles). Displays total, allocated, in-stock, under-repair, and scrapped counts.
* **Asset Allocation & Deallocation (`AssetFormModal`)**: Tool to assign equipment to employees with serial numbers, handover condition notes, and expected return dates.
* **Asset Return & History**: Audit log tracking equipment lifecycle, maintenance records, and asset recoveries upon employee separation.

---

## 12. Expense & Reimbursement Management

* **Expense Master (`/expense-master`)**: Management hub for handling employee out-of-pocket business expenses (travel, meals, client entertainment, supplies).
* **Claims Review & Approval**: Interface for validating uploaded receipts/invoices, verifying cost amounts, approving or rejecting claims, and updating payment statuses.
* **Expense Analytics & Export**: Date-range, department, and category filtering with one-click export to PDF and Excel.

---

## 13. Training & Professional Development

* **Training Master (`/training-master`)**: Central system for planning, scheduling, and tracking internal/external employee training programs with trainer details, venue, and course objectives.
* **Batch Enrollment (`TrainingEmployeeSelection`)**: Interface for enrolling new hires or specific department cohorts into scheduled training courses.
* **Training Analytics & Performance**: Departmental progress metrics tracking planned vs. completed sessions and employee attendance rates.
* **Certificate Issuance (`/training-certificate`)**: Template-driven module that generates and issues verifiable training completion certificates to qualifying employees.

---

## 14. Master Configuration & System Administration

The central administration hub (`/master`) maintains 17 foundational organization registries:

1. **Company Master**: Multi-entity corporate setup (legal name, registration numbers, logos, contact info).
2. **Branch Master**: Setup of physical office branches, locations, and facilities.
3. **Department Master**: Organizational department hierarchy and functional units.
4. **Designation Master**: Job titles and hierarchical grading system.
5. **Role Master**: User access tiers and security role definitions.
6. **Shift Master**: Work shifts, standard punch hours, grace periods, and break rules.
7. **Leave Master**: Leave policy rules and categories (CL, SL, EL, Maternity, Unpaid).
8. **Asset Master & Category Master**: Classification catalog and specifications for organization assets.
9. **Training Title & Module Master**: Catalog of training courses, competencies, and syllabi.
10. **Announcements Master**: Publishing tool for company-wide notices, circulars, and urgent alerts.
11. **App Version Master**: Version deployment and mandatory update controls for connected mobile/client apps.
12. **Master Password Management**: Security key configuration for overriding critical system safeguards.
13. **Digital Signature Master**: Management of authorized digital signatures for payslips and letters.
14. **Vaccine Master**: Standardized catalog of required health immunizations.
15. **Page & Sidebar Menu Master**: Dynamic permissions tool to assign, reorder, and restrict navigation menus per user role.
