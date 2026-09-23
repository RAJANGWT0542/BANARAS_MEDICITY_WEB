import { useEffect, useState } from "react";
import axios from "axios";
import SalaryHeader from "./SalaryHeader";
import SalaryTabs from "./SalaryTabs";
import SalaryComponents from "./SalaryComponents";
import EmployerContributions from "./EmployerContributions";
import Deductions from "./Deductions";
import SalarySummary from "./SalarySummary";
import GovernmentRules from "./GovernmentRules";
import AdditionalOptions from "./AdditionalOptions";
import SalaryRemarks from "./SalaryRemarks";
import SalaryFooter from "./SalaryFooter";

import {
  earnings as initialEarnings,
  employerContributions as initialContributions,
  deductions as initialDeductions,
  governmentRules as initialRules,
  additionalOptions as initialOptions,
  initialRemarks,
} from "./dummy";

// API endpoints
const EMPLOYEES_API =
  "http://103.217.247.236/HRMS_LIVE_APP/api/AdminHr/GetEmployeesBranchWise";

const SALARY_API =
  "http://103.217.247.236/HRMS_LIVE_APP/api/AdminHr/InsertEmployeeSalaryStructure";

// Replace with the actual logged-in HR/Admin user ID.
const CREATED_BY_ID = 1;

// Get today's date in local YYYY-MM-DD format.
const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const clone = (value) => JSON.parse(JSON.stringify(value));

// Normalize names to make matching consistent.
const normalize = (value = "") =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

// Find an item using possible component names.
const findItem = (items, names) => {
  const acceptedNames = names.map(normalize);

  return items.find((item) =>
    acceptedNames.includes(normalize(item.component ?? item.name)),
  );
};

// Returns the rupee amount for Fixed or Percentage items.
const getItemAmount = (items, names, basicSalary) => {
  const item = findItem(items, names);

  if (!item) return 0;

  const value = Number(item.amount);

  if (!Number.isFinite(value)) return 0;

  if (item.type === "Percentage") {
    return Number(((basicSalary * value) / 100).toFixed(2));
  }

  return value;
};

// Identify Professional Tax and Income Tax rows.

/* Identify Professional Tax */
const isProfessionalTax = (item) =>
  ["professionaltaxpt", "professionaltax", "pt"].includes(
    normalize(item.component ?? item.name),
  );

/* Identify Income Tax */
const isIncomeTax = (item) =>
  ["incometaxtds", "incometax", "tds"].includes(
    normalize(item.component ?? item.name),
  );

/* Identify Employee Provident Fund (EPF) */
const isEmployeePF = (item) =>
  [
    "employeeprovidentfundepf",
    "employeeprovidentfund",
    "epf",
    "pfemployee",
  ].includes(normalize(item.component ?? item.name));

/* Identify Employee ESIC */
const isEmployeeESIC = (item) =>
  ["employeesic", "employeesstateinsurance", "esicemployee", "esic"].includes(
    normalize(item.component ?? item.name),
  );

const isTaxItem = (item) =>
  isProfessionalTax(item) ||
  isIncomeTax(item) ||
  isEmployeePF(item) ||
  isEmployeeESIC(item);

/*
 * Move PT, TDS, Employee PF and Employee ESIC from deductions
 * into contributions when they are not already present there.
 */
const getInitialContributions = () => {
  const contributions = clone(initialContributions);
  const deductions = clone(initialDeductions);

  const hasPT = contributions.some(isProfessionalTax);
  const hasTDS = contributions.some(isIncomeTax);
  const hasEmployeePF = contributions.some(isEmployeePF);
  const hasEmployeeESIC = contributions.some(isEmployeeESIC);

  const itemsToMove = deductions.filter((item) => {
    if (isProfessionalTax(item) && hasPT) return false;
    if (isIncomeTax(item) && hasTDS) return false;
    if (isEmployeePF(item) && hasEmployeePF) return false;
    if (isEmployeeESIC(item) && hasEmployeeESIC) return false;

    return isTaxItem(item);
  });

  const movedItems = itemsToMove.map((item, index) => ({
    ...item,
    id: `moved-contribution-${normalize(item.component ?? item.name)}-${index}`,
  }));

  return [...contributions, ...movedItems];
};

/* Keep only non-tax deductions, such as Other Deduction / Loan */
const getInitialDeductions = () =>
  clone(initialDeductions).filter((item) => !isTaxItem(item));

const SalaryStructure = () => {
  // Employee dropdown state
  const [employees, setEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [employeeError, setEmployeeError] = useState("");

  // Effective date defaults to today's local date.
  const [effectiveFrom, setEffectiveFrom] = useState(getTodayDate);

  // Salary components state
  const [earningItems, setEarningItems] = useState(() =>
    clone(initialEarnings),
  );

  const [contributionItems, setContributionItems] = useState(
    getInitialContributions,
  );

  const [deductionItems, setDeductionItems] = useState(getInitialDeductions);

  const [rules] = useState(() => clone(initialRules));

  const [options, setOptions] = useState(() => clone(initialOptions));

  const [remarks, setRemarks] = useState(initialRemarks);
  const [activeTab, setActiveTab] = useState("salary");
  const [saving, setSaving] = useState(false);

  // Fetch employees when the page loads.
  useEffect(() => {
    const controller = new AbortController();

    const fetchEmployees = async () => {
      setLoadingEmployees(true);
      setEmployeeError("");

      try {
        const response = await axios.post(
          EMPLOYEES_API,
          {
            companyId: 5,
            branchIds: "1",
          },
          {
            signal: controller.signal,
            headers: {
              "Content-Type": "application/json",
            },
          },
        );

        const result = response.data;

        if (result?.status === 1 || result?.status === true) {
          setEmployees(Array.isArray(result.data) ? result.data : []);
        } else {
          setEmployeeError(result?.message || "Unable to fetch employees.");
        }
      } catch (error) {
        if (error.code !== "ERR_CANCELED") {
          console.error("Employee API error:", error);

          setEmployeeError(
            error.response?.data?.message ||
              "Failed to load employees. Please try again.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingEmployees(false);
        }
      }
    };

    fetchEmployees();

    return () => controller.abort();
  }, []);

  // Calculate Basic Pay from earning items.
  const basicSalary = getItemAmount(earningItems, ["Basic Pay"], 0);

  // Reset the form.
  const resetForm = () => {
    setSelectedEmployeeId("");
    setEffectiveFrom(getTodayDate());

    setEarningItems(clone(initialEarnings));
    setContributionItems(getInitialContributions());
    setDeductionItems(getInitialDeductions());
    setOptions(clone(initialOptions));

    setRemarks(initialRemarks);
    setActiveTab("salary");
  };

  // Save salary structure.
  const handleSave = async () => {
    const employeeId = Number(selectedEmployeeId);

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      alert("Please select an employee.");
      return;
    }

    if (!Number.isInteger(CREATED_BY_ID) || CREATED_BY_ID <= 0) {
      alert("Please configure the actual logged-in user ID.");
      return;
    }

    if (!effectiveFrom) {
      alert("Please select the Effective From date.");
      return;
    }

    // Validate date while preserving the selected local calendar date.
    const dateParts = effectiveFrom.split("-").map(Number);
    const [year, month, day] = dateParts;

    const isValidDate =
      dateParts.length === 3 &&
      year > 0 &&
      month >= 1 &&
      month <= 12 &&
      day >= 1 &&
      day <= 31 &&
      new Date(year, month - 1, day).getFullYear() === year &&
      new Date(year, month - 1, day).getMonth() === month - 1 &&
      new Date(year, month - 1, day).getDate() === day;

    if (!isValidDate) {
      alert("Please enter a valid Effective From date.");
      return;
    }

    const getEarning = (names) =>
      getItemAmount(earningItems, names, basicSalary);

    const getDeduction = (names) =>
      getItemAmount(deductionItems, names, basicSalary);

    const getContribution = (names) =>
      getItemAmount(contributionItems, names, basicSalary);

    const calculateItemAmount = (item) => {
      const value = Number(item.amount) || 0;

      return item.type === "Percentage"
        ? (Number(basicSalary) * value) / 100
        : value;
    };

    const totalEarnings = earningItems.reduce(
      (sum, item) => sum + calculateItemAmount(item),
      0,
    );

    const totalDeductions = deductionItems.reduce(
      (sum, item) => sum + calculateItemAmount(item),
      0,
    );

    const totalContributions = contributionItems.reduce(
      (sum, item) => sum + calculateItemAmount(item),
      0,
    );

    const monthlyCTC = totalEarnings - totalDeductions + totalContributions;

    const annualCTC = Number((monthlyCTC * 12).toFixed(2));

    // API payload
    const payload = {
      employeeId,
      annualCTC: annualCTC,
      basicSalary,
      specialAllowance: getEarning(["Special Allowance"]),

      hra: getEarning([
        "House Rent Allowance (HRA)",
        "House Rent Allowance",
        "HRA",
      ]),

      ta: getEarning(["Transport Allowance (TA)", "Transport Allowance", "TA"]),

      da: getEarning(["Dearness Allowance (DA)", "Dearness Allowance", "DA"]),

      conveyanceAllowance: getEarning(["Conveyance Allowance"]),
      medicalAllowance: getEarning(["Medical Allowance"]),
      otherAllowance: getEarning(["Other Allowance"]),

      // Keep these as 0 unless the backend/business rules
      // confirm the correct employee-side contribution mapping.
      pfEmployee: getContribution([
        "Employee Provident Fund (EPF)",
        "Employee Provident Fund",
        "EPF",
        "PF Employee",
        "Employer PF",
      ]),
      esicEmployee: 0,

      // PT and TDS are now read from the contribution section.
      professionalTax: getContribution([
        "Professional Tax (PT)",
        "Professional Tax",
        "PT",
      ]),

      tds: getContribution(["Income Tax (TDS)", "Income Tax", "TDS"]),

      // Only remaining deduction, e.g. Loan.
      otherDeduction: getDeduction([
        "Other Deduction (e.g. Loan)",
        "Other Deduction",
      ]),

      // Send the selected date as YYYY-MM-DD.
      effectiveFrom,
      createdBy: CREATED_BY_ID,
    };

    setSaving(true);

    try {
      console.log("Salary structure payload:", payload);

      const response = await axios.post(SALARY_API, payload, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      const success =
        response.data?.status === 1 || response.data?.status === true;

      if (success) {
        alert(response.data?.message || "Salary structure saved successfully.");
      } else {
        alert(response.data?.message || "Unable to save salary structure.");
      }
    } catch (error) {
      console.error(
        "Salary structure API error:",
        error.response?.data || error.message,
      );

      alert(
        error.response?.data?.message ||
          "Failed to save salary structure. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNew = async () => {
    await handleSave();
  };

  const handlePreview = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <div className="mx-auto w-full max-w-[1600px]">
        {/* <SalaryHeader
          onBack={() => window.history.back()}
          onSave={handleSave}
          onPreview={handlePreview}
        /> */}

        <main className="p-3">
          <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-12">
            {/* LEFT CONTENT */}
            <div className="min-w-0 space-y-3 xl:col-span-9">
              {/* Employee Selection and Effective Date */}
              <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {/* Select Employee */}
                  <div className="min-w-0">
                    <label
                      htmlFor="employee"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Select Employee <span className="text-red-500">*</span>
                    </label>

                    <select
                      id="employee"
                      value={selectedEmployeeId}
                      onChange={(event) =>
                        setSelectedEmployeeId(event.target.value)
                      }
                      disabled={loadingEmployees}
                      required
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                    >
                      <option value="">
                        {loadingEmployees
                          ? "Loading employees..."
                          : "Select Employee"}
                      </option>

                      {employees.map((employee) => (
                        <option
                          key={employee.EmployeeId}
                          value={employee.EmployeeId}
                        >
                          {employee.EmployeeName} ({employee.EmployeeCode})
                        </option>
                      ))}
                    </select>

                    {employeeError && (
                      <p className="mt-2 text-sm text-red-600">
                        {employeeError}
                      </p>
                    )}

                    {selectedEmployeeId && (
                      <p className="mt-2 text-xs text-slate-500">
                        Employee ID: {selectedEmployeeId}
                      </p>
                    )}
                  </div>

                  {/* Effective From */}
                  <div className="min-w-0">
                    <label
                      htmlFor="effectiveFrom"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Effective From <span className="text-red-500">*</span>
                    </label>

                    <input
                      id="effectiveFrom"
                      type="date"
                      value={effectiveFrom}
                      onChange={(event) => setEffectiveFrom(event.target.value)}
                      required
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>
              </section>

              {/* Salary Tabs */}
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <SalaryTabs activeTab={activeTab} onChange={setActiveTab} />

                {/* Salary Components and Summary */}
                {activeTab === "salary" && (
                  <div className="grid grid-cols-1 gap-3 p-3 2xl:grid-cols-2">
                    <div className="min-w-0 space-y-3">
                      <SalaryComponents
                        items={earningItems}
                        onChange={setEarningItems}
                      />

                      <Deductions
                        items={deductionItems}
                        onChange={setDeductionItems}
                        basicPay={basicSalary}
                      />
                    </div>

                    <div className="min-w-0 space-y-3">
                      <EmployerContributions
                        items={contributionItems}
                        onChange={setContributionItems}
                        basicPay={basicSalary}
                      />

                      <SalarySummary
                        earnings={earningItems}
                        deductions={deductionItems}
                        contributions={contributionItems}
                      />
                    </div>
                  </div>
                )}

                {/* Statutory Contributions */}
                {activeTab === "statutory" && (
                  <div className="p-3">
                    <EmployerContributions
                      items={contributionItems}
                      onChange={setContributionItems}
                      basicPay={basicSalary}
                    />
                  </div>
                )}

                {/* Deductions */}
                {activeTab === "deductions" && (
                  <div className="p-3">
                    <Deductions
                      items={deductionItems}
                      onChange={setDeductionItems}
                      basicPay={basicSalary}
                    />
                  </div>
                )}

                {/* Income Tax */}
                {activeTab === "tax" && (
                  <div className="p-4 text-sm text-slate-600">
                    Configure applicable income tax details here.
                  </div>
                )}

                {/* Other Benefits */}
                {activeTab === "benefits" && (
                  <div className="p-3">
                    <SalaryComponents
                      items={earningItems}
                      onChange={setEarningItems}
                    />
                  </div>
                )}

                {/* Remarks */}
                {activeTab === "remarks" && (
                  <div className="p-3">
                    <SalaryRemarks value={remarks} onChange={setRemarks} />
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT SIDEBAR */}
            <aside className="min-w-0 space-y-3 xl:col-span-3">
              <GovernmentRules rules={rules} />

              <AdditionalOptions options={options} onChange={setOptions} />

              <SalaryRemarks value={remarks} onChange={setRemarks} />
            </aside>
          </div>
        </main>

        <SalaryFooter
          onSave={handleSave}
          onSaveNew={handleSaveNew}
          onCancel={resetForm}
          onReset={resetForm}
          saving={saving}
        />
      </div>
    </div>
  );
};

export default SalaryStructure;
