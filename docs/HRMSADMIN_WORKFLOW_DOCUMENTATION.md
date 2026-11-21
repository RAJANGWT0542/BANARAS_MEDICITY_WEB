# SUDHA HRMS — HRMSADMIN Workflows & Diagram Prompts Manual

A comprehensive operational manual illustrating all core workflows within the **HRMSADMIN** portal of **SUDHA HRMS WEB**. Each workflow provides:
1. **Operational Step-by-Step Breakdown**
2. **Interactive Mermaid Architecture / Process Flowchart**
3. **Dedicated Diagram Generation Prompt** (formatted for instant use in Draw.io, Eraser.io, PlantUML, Mermaid Live, or AI diagramming tools).

---

## High-Level System Architecture & Interconnections

The diagram below demonstrates how the administrative modules interact across the employee lifecycle:

```mermaid
flowchart TD
    subgraph Masters["Foundational System Masters"]
        M1["Company & Branch"]
        M2["Department & Designation"]
        M3["Shifts & Leave Policies"]
        M4["Salary Structure Templates"]
    end

    subgraph Talent["Talent Acquisition & Onboarding"]
        R1["Interview Master"] -->|Convert Candidate| R2["Employee Onboarding"]
        R2 --> R3["Employee 360 Record"]
    end

    subgraph Operations["Daily Operations & Time Office"]
        O1["Duty Roster Scheduling"] --> O2["Daily Punch Tracking"]
        O2 --> O3["Monthly Attendance Register"]
        O3 --> O4["OT Master Calculation"]
        L1["Leave / Permission / WFH"] --> O3
    end

    subgraph Financials["Payroll & Financial Settlements"]
        F1["Advance Salary EMI"] --> F3["Payroll & Salary Slip"]
        F2["Expense Reimbursements"] --> F3
        O4 --> F3
        M4 --> F3
    end

    subgraph Services["Support & Lifecycle Services"]
        S1["Asset Allocation"]
        S2["Training & Certification"]
        S3["Resignation & Clearance"]
    end

    Masters --> Talent
    Masters --> Operations
    Talent --> Operations
    Operations --> Financials
    Talent --> Services
```

---

## 1. Recruitment to Employee Onboarding Workflow

### Workflow Overview
1. **Interview Scheduling**: HR Admin records candidate profile, resumes, and schedules interview rounds.
2. **Assessment & Grading**: Panel records skill rubrics, educational verification, experience scoring, and signatures.
3. **Selection**: Candidate status updated to `Selected` / `Offered`.
4. **Candidate Conversion**: Admin clicks `Convert Candidate` modal to transfer verified candidate records into the onboarding pipeline without re-entering data.
5. **Employee Profile Creation**: Complete personal, banking, statutory (PF/ESIC), and emergency details.
6. **Deployment & Access**: Assign branch, department, designation, and user portal permissions.

### Mermaid Diagram
```mermaid
flowchart TD
    A["Candidate Application Received"] --> B["Schedule Interview Rounds in Interview Master"]
    B --> C["Panel Assessment: Skills, Experience, Education"]
    C --> D{"Interview Outcome"}
    D -- "Rejected" --> E["Update Status: Rejected / Archive"]
    D -- "Selected" --> F["Update Status: Selected / Offer Extended"]
    F --> G["Click 'Convert Candidate Modal'"]
    G --> H["Data Auto-Populated into Add Employee Screen"]
    H --> I["Complete Bank, PF/ESIC & Document Verification"]
    I --> J["Assign Company, Branch, Department & Designation"]
    J --> K["Assign User Role & Navigation Permissions"]
    K --> L["Employee Active in HRMS Directory"]
```

### Diagram Generation Prompt
> **Diagram Prompt**:
> *"Create a detailed flow diagram representing the Recruitment-to-Onboarding workflow in an enterprise HRMS. The flow begins with receiving candidate applications, scheduling multiple interview rounds, completing structured skill/educational scoring rubrics, capturing panel interview signatures, and making an offer decision. If selected, the system triggers a 'Convert Candidate' action that pre-fills the Employee Onboarding module. The onboarding step collects bank accounts, PF/ESIC numbers, and statutory identity proofs, assigns company branches and departments, sets access roles, and registers the employee as active in the master directory."*

---

## 2. Shift Scheduling & Duty Roster Workflow

### Workflow Overview
1. **Master Shift Setup**: Admin configures shift hours, punch grace periods, and break times in Shift Master.
2. **Roster Initiation**: Admin navigates to `/duty-roaster/create` and selects Company, Branch, Department, and Date Range.
3. **Shift Allocation**: Admin maps day, evening, rotational, or night shifts to individual staff or groups.
4. **Conflict Check**: System validates overlapping schedules and rest period compliances.
5. **Publish & Lock**: Duty roster is published to the monthly grid.
6. **Roster Modification Security**: Any subsequent shift modification requires Master Password verification to prevent unauthorized roster tampering.

### Mermaid Diagram
```mermaid
flowchart TD
    A["Shift Master: Define Shifts & Grace Periods"] --> B["Open Duty Roster Creator (/duty-roaster/create)"]
    B --> C["Filter by Company, Branch & Department"]
    C --> D["Select Calendar Month or Custom Date Range"]
    D --> E["Assign Shifts to Employees (Rotational / Day / Night)"]
    E --> F["Review Multi-Employee Schedule Matrix"]
    F --> G["Submit & Publish Duty Roster"]
    G --> H["Roster Displayed in Monthly Duty Grid (/duty-roaster)"]
    H --> I{"Modification Required?"}
    I -- "Yes" --> J["Prompt Master Password Verification"]
    J -- "Authenticated" --> K["Update Shift Assignment & Log Audit"]
    I -- "No" --> L["Export Roster to Excel / PDF"]
```

### Diagram Generation Prompt
> **Diagram Prompt**:
> *"Generate an operational workflow diagram for Shift Scheduling and Duty Roster management in an HR portal. Show the configuration of shift hours and grace periods in the Shift Master, selection of target branches and departments, bulk assignment of daily shifts (Day, Evening, Night, Off) across calendar dates, and publishing to the live Duty Roster grid. Include a decision gateway for schedule revisions requiring Master Password authentication before updates are saved, ending with PDF/Excel export capability."*

---

## 3. Leave, Short Permission & Work From Home (WFH) Workflow

### Workflow Overview
1. **Leave Allocation**: Admin allocates annual/monthly quotas (CL, SL, EL) via `/allocate-leave`.
2. **Application Submission**: Employee applies for Leave, Short Exit Permission (1-2 hours), or WFH.
3. **HR Admin Evaluation**:
   - Check leave balance in Employee 360.
   - Verify shift coverage in Duty Roster.
4. **Approval / Rejection**: Admin records decision and feedback.
5. **Attendance Register Reflection**: Approved requests automatically populate the attendance matrix with designated status codes (`L`, `WFH`, `HD`, `P`).

### Mermaid Diagram
```mermaid
flowchart TD
    A["Admin Allocates Leave Quota (/allocate-leave)"] --> B["Employee Submits Application"]
    B --> C{"Application Type"}
    
    C -- "Full/Half Day Leave" --> D["Employee Leave Application (/employee-leave-application)"]
    C -- "Short Exit Permission" --> E["Allow Permission Queue (/allow-permission)"]
    C -- "Work From Home" --> F["WFH Applications Queue (/work-from-home-applications)"]
    
    D --> G["Verify Remaining Leave Balance in Employee 360"]
    E --> H["Validate Working Hours & Business Continuity"]
    F --> I["Review Remote Work Justification"]
    
    G --> J{"HR Admin Decision"}
    H --> J
    I --> J
    
    J -- "Approved" --> K["Record Status: Approved with Remarks"]
    J -- "Rejected" --> L["Record Status: Rejected with Reason"]
    
    K --> M["Sync Status with Monthly Attendance Register"]
    M --> N["Update Balance in Employee 360"]
```

### Diagram Generation Prompt
> **Diagram Prompt**:
> *"Create a process flowchart for handling employee leave, short exit permissions, and work-from-home (WFH) requests in an HRMS. The process branches into three approval queues: full/half day leaves, short gate passes (1-2 hours), and WFH applications. Each branch conducts automated balance checks and managerial review. If approved, the workflow updates the monthly attendance matrix with respective attendance codes (L, HD, WFH) and deducts quotas in the Employee 360 dossier; if rejected, reasons are recorded and returned to the applicant."*

---

## 4. Attendance Tracking & Overtime (OT) Calculation Workflow

### Workflow Overview
1. **Punch Ingestion**: Daily employee biometric / app punches recorded in `/employee-attendance`.
2. **Shift Comparison**: System matches actual in/out timestamps against the assigned Duty Roster shift.
3. **Register Compilation**: Attendance matrix registers daily status (P, A, HD, WO).
4. **OT Evaluation (`/ot-master`)**: When actual hours exceed shift duration beyond the threshold limit, billable OT minutes are logged.
5. **Supervisor Verification**: Admin audits single employee OT logs, adjusts deviations, and approves payable OT hours.
6. **Payroll Forwarding**: Approved OT hours feed into the monthly payroll calculation.

### Mermaid Diagram
```mermaid
flowchart TD
    A["Employee Records Punch (Biometric / Web App)"] --> B["Daily Attendance Monitor (/employee-attendance)"]
    B --> C["Compare Punch Time Against Assigned Duty Roster Shift"]
    C --> D{"Punch Within Grace Period?"}
    D -- "Yes" --> E["Mark Status: Present (P)"]
    D -- "No / Late" --> F["Mark Late Arrival / Half Day (HD)"]
    
    E --> G["Calculate Total Working Hours"]
    F --> G
    
    G --> H{"Hours Exceed Shift + Threshold?"}
    H -- "Yes" --> I["Generate Overtime Entry in OT Master"]
    H -- "No" --> J["Regular Shift Closed"]
    
    I --> K["Admin Reviews Single Employee OT Ledger"]
    K --> L{"OT Hours Approved?"}
    L -- "Yes" --> M["Apply Normal / Holiday Multiplier Rate"]
    L -- "Adjusted/Rejected" --> N["Modify Payable OT Hours with Remarks"]
    
    M --> O["Feed Approved OT Amount into Monthly Payroll"]
    N --> O
```

### Diagram Generation Prompt
> **Diagram Prompt**:
> *"Design a sequence flowchart for an automated attendance and overtime calculation system. The flow takes daily biometric/app punches, compares timestamps against the Duty Roster shift, applies grace period rules, and populates the monthly attendance register. If working hours exceed the scheduled shift past the qualifying threshold, the system passes an entry to the OT Master module. The HR Admin audits the OT record, applies regular or holiday multiplier rates, authorizes payable hours, and transmits the resulting OT earnings to the payroll processing engine."*

---

## 5. End-to-End Payroll & Salary Slip Processing Workflow

### Workflow Overview
1. **Salary Structure Setup**: Basic salary, HRA, DA, PF, ESIC, PT, and TDS configured in Salary Structure Builder.
2. **Attendance Cut-Off**: Monthly attendance register is locked and verified.
3. **Financial Inputs Aggregation**:
   - Add: Approved Overtime earnings from OT Master.
   - Add: Approved Expense reimbursements from Expense Master.
   - Deduct: Monthly advance salary EMI from Advance Payment module.
   - Deduct: Statutory deductions (PF, ESIC, Professional Tax, TDS).
4. **Payslip Generation**: Generate monthly salary slips in `/salary-slip`.
5. **Review & Distribution**: Preview slips, verify net pay, apply digital signatures, and export to PDF/Excel.

### Mermaid Diagram
```mermaid
flowchart TD
    A["Salary Structure Master: Basic, Allowances & Deductions"] --> B["Employee Salary Mapping (/employee-salary-structure)"]
    
    C["Monthly Attendance Register Locked"] --> E["Compute Payable Working Days"]
    D["Approved OT Master Earnings"] --> F["Aggregate Additional Earnings"]
    G["Approved Expense Claims"] --> F
    
    H["Advance Payment Module"] --> I["Calculate Monthly EMI Deduction"]
    
    B --> J["Payroll Calculation Engine"]
    E --> J
    F --> J
    I --> J
    
    J --> K["Compute Gross Pay & Statutory Deductions (PF, ESIC, PT, TDS)"]
    K --> L["Calculate Net Payable Salary"]
    L --> M["Generate Employee Salary Slips (/salary-slip)"]
    M --> N["Admin Preview & Excel Verification"]
    N --> O["Attach Digital Signature from Signature Master"]
    O --> P["Export PDF Payslips & Disburse Bank Payout File"]
```

### Diagram Generation Prompt
> **Diagram Prompt**:
> *"Create a comprehensive payroll processing architecture diagram for an enterprise HRMS. The diagram aggregates four distinct data streams into the central Payroll Engine: 1) Employee Salary Structure (Basic, HRA, DA), 2) Attendance Register (payable days, leaves, unpaid absences), 3) Variable Additions (approved OT from OT Master and reimbursed claims from Expense Master), and 4) Variable Deductions (scheduled loan/advance EMIs and statutory PF/ESIC/PT/TDS). The engine computes net salary, generates itemized salary slips in the Salary Slip module, applies digital signatures, and outputs bank transfer sheets and individual PDF payslips."*

---

## 6. Salary Advance & Loan Recovery Workflow

### Workflow Overview
1. **Request Submission**: Employee or HR initiates advance request in `/advance-request-form` specifying amount, purpose category (medical, education, urgent), and requested installment tenure.
2. **Eligibility Verification**: System validates tenure, maximum eligible salary threshold, and existing active advances.
3. **Admin Review**: Request evaluated under `/advance-paymen/pending-request`.
4. **Sanctioning**: Admin approves request with repayment schedule in `/advance-paymen/approved-request`.
5. **Disbursement & EMI Scheduling**: System schedules automatic monthly payroll deductions.
6. **Recovery & Clearance**: Tracks automatic salary deductions and manual payment receipts (`RecordRepaymentForm`) until balance reaches zero.

### Mermaid Diagram
```mermaid
flowchart TD
    A["Employee Initiates Advance Request (/advance-request-form)"] --> B["Specify Amount, Purpose Category & EMI Tenor"]
    B --> C["Automated Eligibility & Current Debt Check"]
    C --> D{"Meets Policy Guidelines?"}
    D -- "No" --> E["Auto-Flag Violation / Require Exception Approval"]
    D -- "Yes" --> F["Forward to Pending Requests Queue (/advance-paymen/pending-request)"]
    
    F --> G["HR Admin Evaluates Tenure & Financial Standing"]
    G --> H{"Admin Decision"}
    H -- "Rejected" --> I["Record Rejection Reason & Close"]
    H -- "Approved" --> J["Move to Approved Queue (/advance-paymen/approved-request)"]
    
    J --> K["Sanction Advance & Issue Disbursal"]
    K --> L["Generate Amortization / Monthly EMI Deduction Schedule"]
    L --> M["Deduct Monthly EMI in Payroll Engine"]
    
    N["Manual Cash/Bank Repayment"] --> O["Log in Record Repayment Form"]
    O --> P["Update Repayment History & Reduce Balance"]
    M --> P
    
    P --> Q{"Outstanding Balance = 0?"}
    Q -- "No" --> L
    Q -- "Yes" --> R["Mark Loan Complete / Issue Clearance"]
```

### Diagram Generation Prompt
> **Diagram Prompt**:
> *"Design a lifecycle workflow diagram for Employee Salary Advance and Loan Management. The process illustrates request creation with purpose categorization (Medical, Emergency, Education), policy checks against employee salary limits, HR admin review in the pending queue, loan sanctioning, and amortization generation. The repayment phase models two concurrent recovery channels: automated monthly payroll EMI deductions and ad-hoc manual payments, updating the outstanding balance until full recovery and clearance."*

---

## 7. Company Asset Allocation & Recovery Workflow

### Workflow Overview
1. **Asset Procurement & Inventory Setup**: New equipment logged in `/asset-management` under predefined asset categories (Laptops, Mobile Devices, Furniture) with unique asset codes and serial numbers.
2. **Allocation**: When onboarding an employee or upgrading gear, admin opens `AssetFormModal` to allocate the unit, recording device condition and expected return date.
3. **Active Service**: Asset status marked as `Allocated`; tracked in inventory and visible in Employee 360.
4. **Maintenance / Repair**: If equipment malfunctions, admin updates status to `Under Repair` or `Replaced`.
5. **Offboarding Recovery**: During exit clearance, asset returned, physical condition inspected, and status reset to `Available` or `Scrapped`.

### Mermaid Diagram
```mermaid
flowchart TD
    A["Define Asset Categories in Asset Category Master"] --> B["Log Asset in Asset Inventory (/asset-management)"]
    B --> C["Status: In Stock / Available"]
    
    C --> D["Open Asset Allocation Modal (AssetFormModal)"]
    D --> E["Select Employee & Assign Equipment with Serial Number"]
    E --> F["Record Handover Date & Physical Condition Notes"]
    F --> G["Status: Allocated / In Service"]
    G --> H["Linked to Employee 360 Profile"]
    
    G --> I{"Maintenance Required?"}
    I -- "Yes" --> J["Status: Under Repair / Service Center"]
    J --> K["Repaired & Returned to Service"]
    K --> G
    
    G --> L["Employee Resignation / Asset Return Event"]
    L --> M["Physical Inspection & Condition Verification"]
    M --> N{"Asset Condition"}
    N -- "Good / Reusable" --> O["Status: Available in Inventory"]
    N -- "Damaged / Obsolete" --> P["Status: Scrapped / Written Off"]
```

### Diagram Generation Prompt
> **Diagram Prompt**:
> *"Generate an asset management lifecycle flowchart for enterprise IT and physical assets. Begin with category creation in the Asset Master, inventory intake with serial number tracking, allocation to an employee via the Asset Form Modal, and status synchronization with Employee 360. Include an operational repair/maintenance sub-loop and an offboarding deallocation sequence involving physical condition inspection, ending with inventory restocking or scrapping."*

---

## 8. Expense Reimbursement Workflow

### Workflow Overview
1. **Expense Submission**: Employee files claim in `/expense-master` with date, category (Travel, Fuel, Meals, Client), description, amount, and receipt attachments.
2. **Admin Verification**: HR Admin verifies uploaded invoices, validates claim amounts against company travel/expense policy, and checks duplicate entries.
3. **Approval Decision**: Admin approves, requests clarification, or rejects claim with remarks.
4. **Settlement**: Approved claims are batched for payment or piped directly into the monthly payroll slip as non-taxable reimbursements.
5. **Export & Audit**: Monthly expense records exported to PDF/Excel for accounting reconciliations.

### Mermaid Diagram
```mermaid
flowchart TD
    A["Employee Files Reimbursement Claim (/expense-master)"] --> B["Upload Receipts & Fill Expense Details"]
    B --> C["Status: Pending Review"]
    
    C --> D["Admin Reviews Claim in Expense Master Table"]
    D --> E["Inspect Attached Receipts & Validate Amount"]
    E --> F{"Policy Compliance Check"}
    
    F -- "Non-compliant / Invalid Proof" --> G["Reject Claim with Explanation"]
    F -- "Discrepancy" --> H["Request Information from Employee"]
    H --> B
    F -- "Compliant & Verified" --> I["Approve Claim"]
    
    I --> J{"Reimbursement Channel"}
    J -- "Direct Bank Disbursal" --> K["Record Direct Payment & Reference ID"]
    J -- "Monthly Payroll" --> L["Add to Employee Salary Slip as Reimbursement"]
    
    K --> M["Status: Paid / Settled"]
    L --> M
    M --> N["Export Monthly Expense Report to Excel / PDF"]
```

### Diagram Generation Prompt
> **Diagram Prompt**:
> *"Illustrate an employee expense reimbursement workflow. The diagram depicts claim submission with invoice attachments, admin receipt verification against corporate expense policies, an approval/rejection decision gate, and two settlement pathways (independent bank transfer or payroll payslip reimbursement). The workflow concludes with reconciliation reporting and Excel/PDF exports."*

---

## 9. Employee Training & Certification Workflow

### Workflow Overview
1. **Curriculum Master**: Titles and modules created in `TrainingTitleMaster` and `AddTrainingModule`.
2. **Program Planning**: Training session scheduled in `/training-master` with designated trainer, mode, venue, and dates.
3. **Batch Enrollment**: Employees selected and enrolled via `TrainingEmployeeSelection`.
4. **Execution & Attendance**: Session conducted, attendance marked, and evaluations logged.
5. **Certification**: Verifiable certificates issued through `/training-certificate`.

### Mermaid Diagram
```mermaid
flowchart TD
    A["Define Training Titles & Modules in Master (/master)"] --> B["Create Training Plan in Training Master (/training-master)"]
    B --> C["Assign Trainer, Session Dates & Target Competencies"]
    C --> D["Enroll Employee Cohorts (/TrainingEmployeeSelection)"]
    D --> E["Notify Employees & Publish Schedule"]
    
    E --> F["Conduct Training Sessions & Mark Attendance"]
    F --> G["Evaluate Trainee Comprehension & Feedback"]
    G --> H{"Met Passing Criteria?"}
    
    H -- "No" --> I["Mark Incomplete / Assign Retraining"]
    H -- "Yes" --> J["Mark Completed in Training Plan Table"]
    
    J --> K["Generate Digital Training Certificate (/training-certificate)"]
    K --> L["Apply Authorized Signatory Signature"]
    L --> M["Issue Certificate & Archive in Employee 360 Record"]
```

### Diagram Generation Prompt
> **Diagram Prompt**:
> *"Create a training and professional development workflow diagram for an HRMS. The flow starts with defining training curriculum and modules in the Master, scheduling training plans in the Training Master, assigning trainers, and enrolling employee cohorts. Following session execution and attendance tracking, successful completion triggers digital certificate generation with authorized signatures, archiving the achievement in the employee's historical dossier."*

---

## 10. Resignation, Exit Clearance & Offboarding Workflow

### Workflow Overview
1. **Resignation Submission**: Resignation recorded under `/employee-resignation-application` with stated reason and intended last working date.
2. **Notice Period & Approval**: Admin reviews contractual notice period obligations and accepts or negotiates the resignation.
3. **Exit Clearances**:
   - Asset Recovery: Return company hardware via Asset Management.
   - Financial Audit: Verify outstanding loans/advances via Advance Payment module.
   - Access Revocation: Deactivate user accounts and portal access via `ActiveDeactiveEmployee`.
4. **Final Settlement (FnF)**: Compute encashable leave balances, pending wages, and deductions in payroll.
5. **Relieving & Archive**: Issue relieving/experience letters and archive profile in Employee Directory.

### Mermaid Diagram
```mermaid
flowchart TD
    A["Resignation Submitted in Portal (/employee-resignation-application)"] --> B["Admin Reviews Reason, Notice Period & Contract"]
    B --> C{"Admin Decision"}
    
    C -- "Retention / Rejected" --> D["Counseling & Resignation Withdrawn"]
    C -- "Accepted" --> E["Set Last Working Day (LWD) & Initiate Offboarding"]
    
    E --> F["Department Clearance: Project Handover & Knowledge Transfer"]
    E --> G["Asset Clearance: Return Laptops & Devices in Asset Master"]
    E --> H["Finance Clearance: Deduct Outstanding Advance Balances"]
    
    F --> I["Consolidated Exit Clearance Completed"]
    G --> I
    H --> I
    
    I --> J["Compute Full & Final Settlement (FnF) in Payroll"]
    J --> K["Process Final Payout (Leave Encashment + Unpaid Days - Dues)"]
    K --> L["Deactivate User Account (/ActiveDeactiveEmployee)"]
    L --> M["Issue Relieving & Experience Certificate"]
    M --> N["Move Employee to Inactive Archive"]
```

### Diagram Generation Prompt
> **Diagram Prompt**:
> *"Illustrate an end-to-end Employee Resignation, Clearance, and Offboarding workflow for an HR platform. Show resignation submission, notice period review, and formal acceptance. Detail three parallel departmental clearances: 1) Department handover, 2) IT/Asset recovery, and 3) Finance clearance for unpaid loans. Show these converging into the Full and Final (FnF) settlement calculation, portal account deactivation, and issuance of formal relieving documentation."*

---

## 11. Initial Setup & System Master Dependency Sequence

When configuring a brand-new tenant or branch in SUDHA HRMS WEB, the system masters must be populated in the strict dependency sequence shown below:

```mermaid
flowchart LR
    Step1["1. Company Master"] --> Step2["2. Branch Master"]
    Step2 --> Step3["3. Department Master"]
    Step3 --> Step4["4. Designation Master"]
    Step4 --> Step5["5. Role & Permission Master"]
    Step5 --> Step6["6. Shift & Leave Masters"]
    Step6 --> Step7["7. Salary Structure Master"]
    Step7 --> Step8["8. Ready for Employee Onboarding"]
```

### Diagram Generation Prompt
> **Diagram Prompt**:
> *"Create a linear step-by-step dependency diagram showing the mandatory sequence for initializing an HRMS system: 1) Company Master, 2) Branch Master, 3) Department Master, 4) Designation Master, 5) Role & Permission Master, 6) Shifts & Leave Policy Masters, and 7) Salary Structure Configurator, culminating in a fully operational system ready for Employee Onboarding."*
