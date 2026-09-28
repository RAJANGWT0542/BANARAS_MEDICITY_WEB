import { useEffect, useState } from "react";
import SalaryTabs from "./SalaryTabs";
import SalaryComponents from "./SalaryComponents";
import EmployerContributions from "./EmployerContributions";
import Deductions from "./Deductions";
import SalarySummary from "./SalarySummary";
import GovernmentRules from "./GovernmentRules";
import AdditionalOptions from "./AdditionalOptions";
import SalaryRemarks from "./SalaryRemarks";
import SalaryFooter from "./SalaryFooter";
import SalarySlip from "./Form.jsx";
import {
  earnings as initialEarnings,
  employerContributions as initialContributions,
  deductions as initialDeductions,
  governmentRules as initialRules,
  additionalOptions as initialOptions,
  initialRemarks,
} from "./dummy";
import { addNewEmployeeStructureApi, getDepartments, getEmployeeByDepartmentWiseApi, getEmployeeSalaryStructureBranchWise } from "../../../Api/hrms.js";
import { useAuth } from "../../../hook/AuthContext.jsx";
import { toast } from "react-toastify";


const CREATED_BY_ID = 1;

const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Deep clone initial data.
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

// Identify Professional Tax.
const isProfessionalTax = (item) =>
  ["professionaltaxpt", "professionaltax", "pt"].includes(
    normalize(item.component ?? item.name),
  );

// Identify Income Tax.
const isIncomeTax = (item) =>
  ["incometaxtds", "incometax", "tds"].includes(
    normalize(item.component ?? item.name),
  );

// Identify Employee Provident Fund.
const isEmployeePF = (item) =>
  [
    "employeeprovidentfundepf",
    "employeeprovidentfund",
    "epf",
    "pfemployee",
  ].includes(normalize(item.component ?? item.name));

// Identify Employee ESIC.
const isEmployeeESIC = (item) =>
  [
    "employeesic",
    "employeesstateinsurance",
    "esicemployee",
    "esic",
  ].includes(normalize(item.component ?? item.name));

const isTaxItem = (item) =>
  isProfessionalTax(item) ||
  isIncomeTax(item) ||
  isEmployeePF(item) ||
  isEmployeeESIC(item);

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
    id: `moved-contribution-${normalize(
      item.component ?? item.name,
    )}-${index}`,
  }));

  return [...contributions, ...movedItems];
};

const getInitialDeductions = () =>
  clone(initialDeductions).filter((item) => !isTaxItem(item));

const mapApiEarnings = (salary, currentItems) => {
  const salaryFields = [
    {
      names: ["Basic Pay", "Basic Salary"],
      value: salary.BasicSalary,
    },
    {
      names: [
        "Dearness Allowance (DA)",
        "Dearness Allowance",
        "DA",
      ],
      value: salary.DA,
    },
    {
      names: [
        "House Rent Allowance (HRA)",
        "House Rent Allowance",
        "HRA",
      ],
      value: salary.HRA,
    },
    {
      names: [
        "Transport Allowance (TA)",
        "Transport Allowance",
        "TA",
      ],
      value: salary.TA,
    },
    {
      names: ["Medical Allowance"],
      value: salary.MedicalAllowance,
    },
    {
      names: ["Special Allowance"],
      value: salary.SpecialAllowance,
    },
    {
      names: ["Conveyance Allowance"],
      value: salary.ConveyanceAllowance,
    },
    {
      names: ["Other Allowance"],
      value: salary.OtherAllowance,
    },
  ];

  return currentItems.map((item) => {
    const matchingField = salaryFields.find((field) =>
      field.names.map(normalize).includes(
        normalize(item.component ?? item.name),
      ),
    );

    if (!matchingField) return { ...item };

    const amount = Number(matchingField.value);

    return {
      ...item,
      type: "Fixed",
      amount: Number.isFinite(amount) ? amount : 0,
    };
  });
};

// Map API employee-side statutory values to contribution rows.
const mapApiContributions = (salary, currentItems) => {
  const contributionFields = [
    {
      names: [
        "Employee Provident Fund (EPF)",
        "Employee Provident Fund",
        "EPF",
        "PF Employee",
        "Employer PF",
      ],
      value: salary.PFEmployee,
    },
    {
      names: [
        "Employee ESIC",
        "Employee State Insurance",
        "ESIC Employee",
        "ESIC",
      ],
      value: salary.ESICEmployee,
    },
    {
      names: ["Professional Tax (PT)", "Professional Tax", "PT"],
      value: salary.ProfessionalTax,
    },
    {
      names: ["Income Tax (TDS)", "Income Tax", "TDS"],
      value: salary.TDS,
    },
  ];

  return currentItems.map((item) => {
    const matchingField = contributionFields.find((field) =>
      field.names.map(normalize).includes(
        normalize(item.component ?? item.name),
      ),
    );

    if (!matchingField) return { ...item };

    const amount = Number(matchingField.value);

    return {
      ...item,
      type: "Fixed",
      amount: Number.isFinite(amount) ? amount : 0,
    };
  });
};

// Map API other deduction value to the deduction row.
const mapApiDeductions = (salary, currentItems) => {
  return currentItems.map((item) => {
    const itemName = normalize(item.component ?? item.name);

    if (
      !["otherdeductionegloan", "otherdeduction"].includes(itemName)
    ) {
      return { ...item };
    }

    const amount = Number(salary.OtherDeduction);

    return {
      ...item,
      type: "Fixed",
      amount: Number.isFinite(amount) ? amount : 0,
    };
  });
};

const SalaryStructure = () => {
  // Employee dropdown state.
  const [employees, setEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [employeeError, setEmployeeError] = useState("");



const [departments, setDepartments] = useState([]);
const [selectedDepartmentId, setSelectedDepartmentId] =
  useState("");

const [loadingDepartments, setLoadingDepartments] =
  useState(false);

const [departmentError, setDepartmentError] = useState("");



useEffect(() => {
  const controller = new AbortController();

  const fetchDepartments = async () => {
    setLoadingDepartments(true);
    setDepartmentError("");

    try {
      const response = await getDepartments(companyId, branchId);
      console.log("depart:",response)
      const result = response;
      if (result?.status === 1 || result?.status === true) {
        const activeDepartments = Array.isArray(result.data)
          ? result.data.filter((department) => department.IsActive)
          : [];

        setDepartments(activeDepartments);
      } else {
        setDepartmentError(
          result?.message || "Unable to fetch departments."
        );
      }
    } catch (error) {
      if (error.code !== "ERR_CANCELED") {
        console.error("Department API error:", error);

        setDepartmentError(
          error.response?.data?.message ||
            "Failed to load departments."
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoadingDepartments(false);
      }
    }
  };

  fetchDepartments();

  return () => controller.abort();
}, []);




  // Existing salary structures from the API.
  const [salaryStructures, setSalaryStructures] = useState([]);
  const [loadingSalaryStructures, setLoadingSalaryStructures] =
    useState(false);
  const [salaryStructureError, setSalaryStructureError] = useState("");

  // Effective date defaults to today's local date.
  const [effectiveFrom, setEffectiveFrom] = useState(getTodayDate);

  // Salary component states.
  const [earningItems, setEarningItems] = useState(() =>
    clone(initialEarnings),
  );

  const [contributionItems, setContributionItems] = useState(
    getInitialContributions,
  );

  const [deductionItems, setDeductionItems] = useState(
    getInitialDeductions,
  );

  const [rules] = useState(() => clone(initialRules));
  const [options, setOptions] = useState(() => clone(initialOptions));
  const [remarks, setRemarks] = useState(initialRemarks);
  const [activeTab, setActiveTab] = useState("salary");
  const [saving, setSaving] = useState(false);
  const {user} = useAuth()
  const companyId=user?.CompanyId
  const branchId=user?.BranchId

  // Find the selected employee's existing salary record.
  const selectedSalary = salaryStructures.find(
    (item) =>
      Number(item.EmployeeId) === Number(selectedEmployeeId),
  );

  useEffect(() => {
  const controller = new AbortController();

  // Department select nahi hai to employee list clear rakho.
  if (!selectedDepartmentId) {
    setEmployees([]);
    setSelectedEmployeeId("");
    setLoadingEmployees(false);
    setEmployeeError("");
    return () => controller.abort();
  }

  const fetchEmployees = async () => {
    setLoadingEmployees(true);
    setEmployeeError("");
    setEmployees([]);

    try {
      const response = await getEmployeeByDepartmentWiseApi(selectedDepartmentId)
      const result = response;
      if (result?.status === 1 || result?.status === true) {
        setEmployees(
          Array.isArray(result.data) ? result.data : []
        );
      } else {
        setEmployeeError(
          result?.message || "Unable to fetch employees."
        );
      }
    } catch (error) {
      if (error.code !== "ERR_CANCELED") {
        console.error("Employee API error:", error);

        setEmployeeError(
          error.response?.data?.message ||
            "Failed to load employees."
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
}, [selectedDepartmentId]);

  // Fetch existing salary structures when the page loads.
  useEffect(() => {
    const controller = new AbortController();

    const fetchSalaryStructures = async () => {
      setLoadingSalaryStructures(true);
      setSalaryStructureError("");
      try {
        const response = await getEmployeeSalaryStructureBranchWise(companyId,String(branchId))
        const result = response;
        if (result?.status === 1 || result?.status === true) {
          setSalaryStructures(
            Array.isArray(result.data) ? result.data : [],
          );
        } else {
          setSalaryStructureError(
            result?.message ||
              "Unable to fetch existing salary structures.",
          );
        }
      } catch (error) {
        if (error.code !== "ERR_CANCELED") {
          console.error("Salary structures API error:", error);

          setSalaryStructureError(
            error.response?.data?.message ||
              "Failed to load existing salary structures.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingSalaryStructures(false);
        }
      }
    };

    fetchSalaryStructures();

    return () => controller.abort();
  }, []);

  // Populate the form whenever the selected employee changes.
  // If there is no existing salary record, restore the initial values.
  useEffect(() => {
    if (!selectedEmployeeId) {
      setEarningItems(clone(initialEarnings));
      setContributionItems(getInitialContributions());
      setDeductionItems(getInitialDeductions());
      return;
    }

    if (!selectedSalary) {
      setEarningItems(clone(initialEarnings));
      setContributionItems(getInitialContributions());
      setDeductionItems(getInitialDeductions());
      return;
    }

    setEarningItems((currentItems) =>
      mapApiEarnings(selectedSalary, currentItems),
    );

    setContributionItems((currentItems) =>
      mapApiContributions(selectedSalary, currentItems),
    );

    setDeductionItems((currentItems) =>
      mapApiDeductions(selectedSalary, currentItems),
    );

    // Use the existing effective date when available.
    if (selectedSalary.EffectiveFrom) {
      const date = String(selectedSalary.EffectiveFrom).slice(0, 10);

      setEffectiveFrom(date);
    }
  }, [selectedEmployeeId, selectedSalary]);

  // Calculate Basic Pay from earning items.
  const basicSalary = getItemAmount(
    earningItems,
    ["Basic Pay", "Basic Salary"],
    0,
  );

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

    const monthlyCTC =
      totalEarnings - totalDeductions + totalContributions;

    const annualCTC = Number((monthlyCTC * 12).toFixed(2));

    // API payload.
    const payload = {
      employeeId,
      annualCTC,
      basicSalary,

      specialAllowance: getEarning(["Special Allowance"]),

      hra: getEarning([
        "House Rent Allowance (HRA)",
        "House Rent Allowance",
        "HRA",
      ]),

      ta: getEarning([
        "Transport Allowance (TA)",
        "Transport Allowance",
        "TA",
      ]),

      da: getEarning([
        "Dearness Allowance (DA)",
        "Dearness Allowance",
        "DA",
      ]),

      conveyanceAllowance: getEarning(["Conveyance Allowance"]),
      medicalAllowance: getEarning(["Medical Allowance"]),
      otherAllowance: getEarning(["Other Allowance"]),

      pfEmployee: getContribution([
        "Employee Provident Fund (EPF)",
        "Employee Provident Fund",
        "EPF",
        "PF Employee",
        "Employer PF",
      ]),

      esicEmployee: getContribution([
         "employeeesic",
    "employeesic",
    "employeestateinsurance",
    "esicemployee",
    "esic",
      ]),

      professionalTax: getContribution([
        "Professional Tax (PT)",
        "Professional Tax",
        "PT",
      ]),

      tds: getContribution([
        "Income Tax (TDS)",
        "Income Tax",
        "TDS",
      ]),

      otherDeduction: getDeduction([
        "Other Deduction (e.g. Loan)",
        "Other Deduction",
      ]),

      effectiveFrom,
      createdBy: CREATED_BY_ID,
    };

    setSaving(true);

    try {
      const response = await addNewEmployeeStructureApi(payload);
      const success =
        response.data?.status === 1 ||
        response.data?.status === true;

      if (success) {
        toast.success(response.data?.message || "Salary structure saved successfully.")
        try {
          const response = await getEmployeeSalaryStructureBranchWise(companyId,String(branchId))
          if (
            response.data?.status === 1 ||
            response.data?.status === true
          ) {
            setSalaryStructures(
              Array.isArray(refreshResponse.data.data)
                ? refreshResponse.data.data
                : [],
            );
          }
        } catch (refreshError) {
          console.error(
            "Unable to refresh salary structures:",
            refreshError,
          );
        }
      } else {
        alert(
          response.data?.message ||
            "Unable to save salary structure.",
        );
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

return (
  <div className="min-h-screen bg-slate-100 text-slate-800">
    <div className="mx-auto w-full ">
      {/* <SalaryHeader
        onBack={() => window.history.back()}
        onSave={handleSave}
      /> */}

      <main className="mb-2">
        <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-12">
          {/* LEFT CONTENT */}
          <div className="min-w-0 space-y-3 xl:col-span-9">
            {/* Employee Selection and Effective Date */}
            <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                {/* Department and Employee Selection */}
                <div className="min-w-0 space-y-4">

                  {/* Select Department */}
                  <div className="min-w-0">
                    <label
                      htmlFor="department"
                      className="mb-2 block text-sm font-medium text-[#042e41]"
                    >
                      Select Department{" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <select
                      id="department"
                      value={selectedDepartmentId}
                      onChange={(event) => {
                        setSelectedDepartmentId(event.target.value);
                        setSelectedEmployeeId("");
                      }}
                      disabled={loadingDepartments}
                      required
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#042e41] outline-none transition focus:border-[#042e41] focus:ring-2 focus:ring-[#042e41]/10 disabled:cursor-not-allowed disabled:bg-slate-100"                    >
                      <option value="">
                        {loadingDepartments
                          ? "Loading departments..."
                          : "Select Department"}
                      </option>

                      {departments.map((department) => (
                        <option
                          key={department.DepartmentId}
                          value={department.DepartmentId}
                        >
                          {department.DepartmentName}
                        </option>
                      ))}
                    </select>

                    {departmentError && (
                      <p className="mt-2 text-sm text-red-600">
                        {departmentError}
                      </p>
                    )}
                  </div>

                  {/* Select Employee */}
                  <div className="min-w-0">
                    <label
                      htmlFor="employee"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Select Employee{" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <select
                      id="employee"
                      value={selectedEmployeeId}
                      onChange={(event) =>
                        setSelectedEmployeeId(event.target.value)
                      }
                      disabled={!selectedDepartmentId || loadingEmployees}
                      required
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#042e41] focus:ring-2 focus:ring-[#042e41] disabled:cursor-not-allowed disabled:bg-slate-100"
                    >
                      <option value="">
                        {!selectedDepartmentId
                          ? "Please select department first"
                          : loadingEmployees
                            ? "Loading employees..."
                            : employees.length === 0
                              ? "No employees found"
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

                    {loadingSalaryStructures && (
                      <p className="mt-2 text-xs text-[#042e41]">
                        Loading existing salary details...
                      </p>
                    )}

                    {salaryStructureError && (
                      <p className="mt-2 text-xs text-red-600">
                        {salaryStructureError}
                      </p>
                    )}

                    {!loadingSalaryStructures &&
                      selectedEmployeeId &&
                      !selectedSalary &&
                      !salaryStructureError && (
                        <p className="mt-2 text-xs text-amber-600">
                          No existing salary structure found. You can
                          create a new one.
                        </p>
                      )}

                    {!loadingSalaryStructures && selectedSalary && (
                      <p className="mt-2 text-xs text-emerald-600">
                        Existing salary structure loaded.
                      </p>
                    )}
                  </div>
                </div>

                {/* Effective From */}
                <div className="min-w-0  flex flex-col justify-between ">
                  <div>
                    <label
                    htmlFor="effectiveFrom"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Effective From{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="effectiveFrom"
                    type="date"
                    value={effectiveFrom}
                    onChange={(event) =>
                      setEffectiveFrom(event.target.value)
                    }
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#042e41] focus:ring-2 focus:ring-[#042e41]/10"
                  />
                  </div>
                 <div>
                   {selectedSalary && (
                  <SalarySlip salary={selectedSalary} />
                )}
                 </div>
                </div>
              </div>
            </section>

            {/* Salary Tabs */}
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              <SalaryTabs
                activeTab={activeTab}
                onChange={setActiveTab}
              />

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
                  <SalaryRemarks
                    value={remarks}
                    onChange={setRemarks}
                  />
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="min-w-0 space-y-3 xl:col-span-3">
            <GovernmentRules rules={rules} />
            <AdditionalOptions
              options={options}
              onChange={setOptions}
            />

            <SalaryRemarks
              value={remarks}
              onChange={setRemarks}
            />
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
}

export default SalaryStructure;
