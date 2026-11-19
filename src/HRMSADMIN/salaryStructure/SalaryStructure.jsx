import { useEffect, useRef, useState, useMemo } from "react";
import Select from "react-select";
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
import {
  addNewEmployeeStructureApi,
  getDepartments,
  getEmployeeByDepartmentWiseApi,
  getEmployeeSalaryStructureBranchWise,
  getAllEmployeeListApi,
  allemployeesForAllocateLeaveApi,
  uploadEmployeeSalaryStructureExcelApi,
} from "../../../Api/hrms.js";
import { useAuth } from "../../../hook/AuthContext.jsx";
import { toast } from "react-toastify";
import { Download, Upload, UploadCloud, FileSpreadsheet, X, Loader2 } from "lucide-react";
import Modal from "../../components/Modal.jsx";

const customSelectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: "42px",
    borderRadius: "0.5rem",
    borderColor: state.isFocused ? "#042e41" : "#cbd5e1",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(4, 46, 65, 0.12)" : "none",
    backgroundColor: state.isDisabled ? "#f1f5f9" : "#ffffff",
    fontSize: "0.875rem",
    color: "#042e41",
    cursor: state.isDisabled ? "not-allowed" : "pointer",
    transition: "all 150ms ease",
    "&:hover": {
      borderColor: state.isFocused ? "#042e41" : "#94a3b8",
    },
  }),
  valueContainer: (base) => ({
    ...base,
    padding: "2px 10px",
  }),
  singleValue: (base, state) => ({
    ...base,
    color: state.isDisabled ? "#94a3b8" : "#042e41",
    fontWeight: 500,
  }),
  input: (base) => ({
    ...base,
    margin: 0,
    padding: 0,
    color: "#042e41",
  }),
  placeholder: (base) => ({
    ...base,
    color: "#94a3b8",
    fontSize: "0.875rem",
  }),
  indicatorSeparator: () => ({ display: "none" }),
  dropdownIndicator: (base, state) => ({
    ...base,
    color: state.isFocused ? "#042e41" : "#64748b",
    padding: "6px 8px",
    "&:hover": { color: "#042e41" },
  }),
  clearIndicator: (base) => ({
    ...base,
    color: "#94a3b8",
    padding: "6px 8px",
    "&:hover": { color: "#ef4444" },
  }),
  menu: (base) => ({
    ...base,
    borderRadius: "0.5rem",
    marginTop: 4,
    boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.05)",
    border: "1px solid #e2e8f0",
    zIndex: 50,
  }),
  menuList: (base) => ({
    ...base,
    padding: "4px",
    maxHeight: "220px",
  }),
  option: (base, state) => ({
    ...base,
    borderRadius: "0.375rem",
    padding: "8px 10px",
    fontSize: "0.875rem",
    backgroundColor: state.isSelected
      ? "#042e41"
      : state.isFocused
        ? "#f1f5f9"
        : "transparent",
    color: state.isSelected ? "#ffffff" : "#1e293b",
    cursor: "pointer",
    "&:active": {
      backgroundColor: state.isSelected ? "#042e41" : "#e2e8f0",
    },
  }),
};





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
  const { user, selectedDepartmentIds } = useAuth();
  const CREATED_BY_ID = user?.UserId;
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const roleName = user?.RoleName;
  const isAdmin = roleName?.trim().toLowerCase() === "admin";
  const isSuperAdmin = roleName?.trim().toLowerCase().replace(/\s+/g, "") === "superadmin";
   const uploadInputRef = useRef(null);


  // Employee dropdown state.
  const [employees, setEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [employeeError, setEmployeeError] = useState("");
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
      const [isUploading, setIsUploading] = useState(false);
      const [isDownloadingFormat, setIsDownloadingFormat] = useState(false);
      const [uploadFile, setUploadFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);



  const [departments, setDepartments] = useState([]);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [departmentError, setDepartmentError] = useState("");

  // If role is Admin, auto-populate selectedDepartmentId with user's DepartmentId
  useEffect(() => {
    if (isAdmin && user?.DepartmentId) {
      setSelectedDepartmentId(String(user?.DepartmentId));
    }
  }, [isAdmin, user?.DepartmentId]);

  const activeDepartmentId = isAdmin ? user?.DepartmentId : selectedDepartmentId;

  useEffect(() => {
    const controller = new AbortController();

    const fetchDepartments = async () => {
      setLoadingDepartments(true);
      setDepartmentError("");
      try {
        const response = await getDepartments(companyId, branchId);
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
  }, [companyId, branchId]);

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

  // Find the selected employee's existing salary record.
  const selectedSalary = salaryStructures.find(
    (item) =>
      Number(item.EmployeeId) === Number(selectedEmployeeId),
  );

  useEffect(() => {
    const controller = new AbortController();

    const targetDepartmentId = isAdmin ? user?.DepartmentId : selectedDepartmentId;

    // For non-Super Admin: If department is not selected, clear employee list
    if (!isSuperAdmin && !targetDepartmentId) {
      setEmployees([]);
      setSelectedEmployeeId("");
      setLoadingEmployees(false);
      setEmployeeError("");
      return () => controller.abort();
    }

    const fetchEmployees = async () => {
      setLoadingEmployees(true);
      setEmployeeError("");

      try {
        if (targetDepartmentId) {
          // Department selected (or Admin role with fixed department): fetch department employees
          const response = await getEmployeeByDepartmentWiseApi(targetDepartmentId);
          if (response?.status === 1 || response?.status === true) {
            setEmployees(
              Array.isArray(response.data) ? response.data : []
            );
          } else {
            setEmployees([]);
            setEmployeeError(
              response?.message || "Unable to fetch employees."
            );
          }
        } else if (isSuperAdmin) {
          // Super Admin direct search: no department selected, load all employees branch/company-wide
          let list = [];
          try {
            const res = await allemployeesForAllocateLeaveApi({
              branchIds: branchId != null ? String(branchId) : null,
              pageNumber: 1,
              pageSize: 5000,
              roleName: "All",
            });
            const data = res?.data ?? res?.Data ?? (Array.isArray(res) ? res : []);
            if (Array.isArray(data) && data.length > 0) {
              list = data;
            }
          } catch (err) {
            console.warn("allemployeesForAllocateLeaveApi failed, attempting fallback:", err);
          }

          if (list.length === 0) {
            try {
              const fallbackRes = await getAllEmployeeListApi({
                companyId: companyId ? Number(companyId) : null,
                branchId: branchId,
                branchIds: branchId != null ? String(branchId) : null,
                pageNumber: null,
                pageSize: null,
                applyPagination: false,
              });
              const fallbackData =
                fallbackRes?.data ??
                fallbackRes?.Data ??
                (Array.isArray(fallbackRes) ? fallbackRes : []);
              if (Array.isArray(fallbackData) && fallbackData.length > 0) {
                list = fallbackData;
              }
            } catch (fallbackErr) {
              console.error("getAllEmployeeListApi fallback failed:", fallbackErr);
            }
          }

          setEmployees(list);
          if (list.length === 0) {
            setEmployeeError("No employees found.");
          }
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
  }, [selectedDepartmentId, isAdmin, user?.DepartmentId, isSuperAdmin, branchId, companyId]);

  // React Select Options for Department
  const departmentOptions = useMemo(() => {
    return departments.map((dept) => ({
      value: String(dept.DepartmentId),
      label: dept.DepartmentName,
      raw: dept,
    }));
  }, [departments]);

  const selectedDepartmentOption = useMemo(() => {
    return (
      departmentOptions.find(
        (opt) => String(opt.value) === String(selectedDepartmentId)
      ) || null
    );
  }, [departmentOptions, selectedDepartmentId]);

  const handleDepartmentChange = (option) => {
    setSelectedDepartmentId(option ? option.value : "");
    setSelectedEmployeeId("");
  };

  // React Select Options for Employee
  const employeeOptions = useMemo(() => {
    return employees.map((emp) => ({
      value: String(emp.EmployeeId),
      label: `${emp.EmployeeName} (${emp.EmployeeCode})`,
      raw: emp,
    }));
  }, [employees]);

  const selectedEmployeeOption = useMemo(() => {
    return (
      employeeOptions.find(
        (opt) => String(opt.value) === String(selectedEmployeeId)
      ) || null
    );
  }, [employeeOptions, selectedEmployeeId]);

  const handleEmployeeChange = (option) => {
    setSelectedEmployeeId(option ? option.value : "");
    // If Super Admin selects an employee directly without having selected a department,
    // sync the department dropdown with the selected employee's department
    if (isSuperAdmin && option?.raw?.DepartmentId && !selectedDepartmentId) {
      setSelectedDepartmentId(String(option.raw.DepartmentId));
    }
  };

  const filterEmployeeOption = (option, inputValue) => {
    const q = inputValue.toLowerCase().trim();
    if (!q) return true;
    const emp = option.data.raw;
    return (
      option.label.toLowerCase().includes(q) ||
      emp.EmployeeName?.toLowerCase().includes(q) ||
      emp.EmployeeCode?.toLowerCase().includes(q) ||
      emp.DepartmentName?.toLowerCase().includes(q) ||
      emp.DesignationName?.toLowerCase().includes(q)
    );
  };

  // Fetch existing salary structures when the page loads.
  useEffect(() => {
    const controller = new AbortController();

    const fetchSalaryStructures = async () => {
      setLoadingSalaryStructures(true);
      setSalaryStructureError("");

      console.log("dep:",selectedDepartmentId)
      try {
       const response = await getEmployeeSalaryStructureBranchWise(
            companyId,
            String(branchId),
            selectedEmployeeId,
            String(selectedDepartmentId),
          );       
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
  }, [companyId, branchId,selectedEmployeeId]);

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

    if (!effectiveFrom) {
      alert("Please select the Effective From date.");
      return;
    }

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
          const response = await getEmployeeSalaryStructureBranchWise(
            companyId,
            String(branchId),
            null,
            String(user?.DepartmentId),
            user?.RoleName
          );        
            if (
            response?.status === 1 ||
            response?.status === true ||
            response?.data?.status === 1 ||
            response?.data?.status === true
          ) {
            setSalaryStructures(
              Array.isArray(response?.data)
                ? response.data
                : Array.isArray(response?.data?.data)
                ? response.data.data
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

  const handleFileSelection = (file) => {
    if (!file) return;

    const validExtensions = [".xlsx"];
    const fileExtension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();

    if (!validExtensions.includes(fileExtension)) {
      toast.error("Please upload a valid .xlsx file.");
      return;
    }

    setUploadFile(file);
  };

  const handleDownloadFormat = async () => {
    setIsDownloadingFormat(true);
    try {
      const ExcelJS = (await import("exceljs")).default;
      const workbook = new ExcelJS.Workbook();

      workbook.calcProperties = {
        calcMode: "auto",
        fullCalcOnLoad: true,
        forceFullCalc: true,
      };

      // 1. Ensure we have existing salary structures
      let currentSalaryStructures = salaryStructures;
      if (
        (!currentSalaryStructures || currentSalaryStructures.length === 0) &&
        companyId &&
        branchId
      ) {
        try {
          const salaryRes =  await getEmployeeSalaryStructureBranchWise(
            companyId,
            String(branchId),
            null,
            user?.DepartmentId,
            user?.RoleName
          ); 
          if (salaryRes?.status === 1 || salaryRes?.status === true) {
            currentSalaryStructures = Array.isArray(salaryRes.data)
              ? salaryRes.data
              : Array.isArray(salaryRes.data?.data)
              ? salaryRes.data.data
              : [];
            setSalaryStructures(currentSalaryStructures);
          }
        } catch (fetchSalaryErr) {
          console.warn("Could not fetch salary structures for format:", fetchSalaryErr);
        }
      }

      // Map existing salary structures by EmployeeId
      const salaryMap = new Map(
        (currentSalaryStructures || []).map((salary) => [
          Number(salary.EmployeeId),
          salary,
        ])
      );

      // 2. Fetch employee master data
      let empList = [];
      try {
        const empRes = await getAllEmployeeListApi({
          companyId,
          branchId,
          departmentIds: selectedDepartmentIds || (activeDepartmentId ? String(activeDepartmentId) : null),
          roleName: roleName || null,
        });
        if (empRes?.status === 1 || empRes?.status === true) {
          empList = Array.isArray(empRes.data) ? empRes.data : [];
        } else if (Array.isArray(empRes)) {
          empList = empRes;
        }
      } catch (fetchEmpErr) {
        console.warn("Failed to fetch employees via getAllEmployeeListApi:", fetchEmpErr);
      }

      // Fallback: If getAllEmployeeListApi returned empty, use department employees state if available
      if (empList.length === 0 && employees && employees.length > 0) {
        empList = employees;
      }

      // Fallback 2: If still empty, use currentSalaryStructures
      if (empList.length === 0 && currentSalaryStructures && currentSalaryStructures.length > 0) {
        empList = currentSalaryStructures.map((item) => ({
          employeeId: item.EmployeeId,
          employeeCode: item.EmployeeCode,
          employeeName: item.EmployeeName,
          departmentName: item.DepartmentName,
          employeeIsActive: item.IsActive,
        }));
      }

      // 3. Combine employee master data with salary API data
      const formattedEmployees = empList.map((item) => {
        const employeeId = Number(item.employeeId ?? item.EmployeeId);
        const salary = salaryMap.get(employeeId);

        return {
          EmployeeId: item.employeeId ?? item.EmployeeId ?? "",
          EmployeeCode:
            salary?.EmployeeCode ?? item.employeeCode ?? item.EmployeeCode ?? "",
          EmployeeName:
            salary?.EmployeeName ?? item.employeeName ?? item.EmployeeName ?? "",
          DepartmentName:
            salary?.DepartmentName ?? item.departmentName ?? item.DepartmentName ?? "",

          // Salary values from API; editable in Excel
          BasicSalary: salary?.BasicSalary ?? "",
          HRA: salary?.HRA ?? "",
          ConveyanceAllowance: salary?.ConveyanceAllowance ?? "",
          MedicalAllowance: salary?.MedicalAllowance ?? "",
          SpecialAllowance: salary?.SpecialAllowance ?? "",
          OtherAllowance: salary?.OtherAllowance ?? "",

          PFEmployee: salary?.PFEmployee ?? "",
          ESICEmployee: salary?.ESICEmployee ?? "",
          ProfessionalTax: salary?.ProfessionalTax ?? "",
          TDS: salary?.TDS ?? "",
          OtherDeduction: salary?.OtherDeduction ?? "",

          EffectiveFrom: salary?.EffectiveFrom
            ? String(salary.EffectiveFrom).slice(0, 10)
            : "",

          IsActive:
            salary?.IsActive != null
              ? salary.IsActive
                ? 1
                : 0
              : (item.employeeIsActive ?? item.IsActive)
                ? 1
                : 0,

          TA: salary?.TA ?? "",
          DA: salary?.DA ?? "",
          AnnualCTC: salary?.AnnualCTC ?? "",
        };
      });

      if (!formattedEmployees.length) {
        toast.error("No employee data available to generate format.");
        return;
      }

      // 4. Create headers and worksheets
      const headers = Object.keys(formattedEmployees[0]);

      const worksheet = workbook.addWorksheet("SalaryStructureUpload");
      const dataSheet = workbook.addWorksheet("EmployeeData");

      // Dropdown labels
      const employeeOptions = formattedEmployees.map(
        (employee) =>
          `${employee.EmployeeId} - ${employee.EmployeeName} (${employee.EmployeeCode})`
      );

      // 5. Store employee and salary data in the hidden sheet
      dataSheet.addRow([...headers, "EmployeeDropdown"]);

      formattedEmployees.forEach((employee, index) => {
        dataSheet.addRow([
          ...headers.map((header) => employee[header] ?? null),
          employeeOptions[index],
        ]);
      });

      const dropdownColumnLetter = dataSheet.getColumn(
        headers.length + 1
      ).letter;

      const firstDataRow = 2;
      const lastDataRow = formattedEmployees.length + 1;

      // 6. Create the dropdown named range
      workbook.definedNames.add(
        `'EmployeeData'!$${dropdownColumnLetter}$${firstDataRow}:$${dropdownColumnLetter}$${lastDataRow}`,
        "EmployeeOptions"
      );

      dataSheet.state = "hidden";

      // 7. Style the visible header
      const headerRow = worksheet.addRow(headers);

      headerRow.height = 32;
      headerRow.font = {
        bold: true,
        color: { argb: "FFFFFFFF" },
      };

      headerRow.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF042E41" },
      };

      headerRow.alignment = {
        vertical: "middle",
        horizontal: "center",
      };

      headerRow.eachCell((cell) => {
        cell.border = {
          bottom: {
            style: "thin",
            color: { argb: "FFCBD5E1" },
          },
        };
      });

      // Employee details that update when the dropdown changes
      const employeeDetailFields = [
        "EmployeeCode",
        "EmployeeName",
        "DepartmentName",
        "IsActive",
      ];

      // 8. Add rows
      formattedEmployees.forEach((employee, index) => {
        const rowNumber = index + 2;

        const row = worksheet.addRow(
          headers.map((header) => employee[header] ?? null)
        );

        // Employee dropdown in column A
        const employeeIdCell = row.getCell(1);

        employeeIdCell.value = employeeOptions[index];

        employeeIdCell.dataValidation = {
          type: "list",
          allowBlank: false,
          formulae: ["EmployeeOptions"],
          showErrorMessage: true,
          errorTitle: "Invalid Employee",
          error: "Please select an employee from the dropdown.",
        };

        employeeIdCell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFE0F2FE" },
        };

        // Only employee detail fields use formulas.
        // Salary amounts remain direct, editable values.
        headers.forEach((header, columnIndex) => {
          if (columnIndex === 0 || header === "EmployeeId") {
            return;
          }

          const cell = row.getCell(columnIndex + 1);

          if (employeeDetailFields.includes(header)) {
            const sourceColumnLetter = dataSheet.getColumn(
              columnIndex + 1
            ).letter;

            cell.value = {
              formula:
                `IFERROR(INDEX('EmployeeData'!$${sourceColumnLetter}$${firstDataRow}:$${sourceColumnLetter}$${lastDataRow},` +
                `MATCH($A${rowNumber},'EmployeeData'!$${dropdownColumnLetter}$${firstDataRow}:$${dropdownColumnLetter}$${lastDataRow},0)),"")`,
            };
          }

          cell.alignment = {
            vertical: "middle",
          };
        });

        // Style row cells
        row.eachCell((cell) => {
          cell.border = {
            bottom: {
              style: "thin",
              color: { argb: "FFCBD5E1" },
            },
          };
        });

        row.height = 28;
      });

      // 9. Set column widths
      headers.forEach((header, index) => {
        worksheet.getColumn(index + 1).width =
          header === "EmployeeId"
            ? 40
            : header === "EmployeeName"
              ? 32
              : header === "DepartmentName"
                ? 35
                : Math.max(22, header.length + 8);
      });

      worksheet.views = [{ state: "frozen", ySplit: 1 }];

      // 10. Download Excel
      const output = await workbook.xlsx.writeBuffer();

      const blob = new Blob([output], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "EmployeeSalaryStructure_Format.xlsx";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

      toast.success("Excel format downloaded successfully!");
    } catch (error) {
      console.error("Download format error:", error);
      toast.error("Unable to download Excel format.");
    } finally {
      setIsDownloadingFormat(false);
    }
  };

  const handleExcelUpload = async () => {
    if (!uploadFile) {
      toast.error("Please select an Excel file.");
      return;
    }

    setIsUploading(true);
    try {
      const response = await uploadEmployeeSalaryStructureExcelApi({
        file: uploadFile,
        createdBy: Number(user?.UserId) || CREATED_BY_ID,
      });

      if (response?.status !== 1 && response?.status !== true) {
        throw new Error(response?.message || "Unable to upload Excel file.");
      }

      toast.success(response?.message || "Excel file uploaded successfully.");
      setIsUploadModalOpen(false);
      setUploadFile(null);

      try {
        const refreshedStructures =  await getEmployeeSalaryStructureBranchWise(
            companyId,
            String(branchId),
            null,
            String(user?.DepartmentId),
            user?.RoleName
          ); 
        if (refreshedStructures?.status === 1 || refreshedStructures?.status === true) {
          setSalaryStructures(
            Array.isArray(refreshedStructures.data) ? refreshedStructures.data : [],
          );
        }
      } catch (refreshError) {
        console.error("Unable to refresh salary structures after upload:", refreshError);
      }
    } catch (error) {
      console.error("Salary structure upload error:", error);
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to upload Excel file.",
      );
    } finally {
      setIsUploading(false);
    }
  };



return (
  <div className="min-h-screen bg-slate-100 text-slate-800">
    <div className="mx-auto w-full ">
      {/* <SalaryHeader
        onBack={() => window.history.back()}
        onSave={handleSave}
      /> */}
      <header className="mb-3 flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-bold text-[#042e41]">
            Employee Salary Structure
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Configure employee salary components or bulk manage using Excel template
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadFormat}
            disabled={isDownloadingFormat}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-[#042e41] shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDownloadingFormat ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Downloading Format...
              </>
            ) : (
              <>
                <Download size={17} />
                Download Upload Format
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setIsUploadModalOpen(true)}
            disabled={isUploading}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#042e41] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#06435c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Upload size={17} />
            {isUploading ? "Uploading..." : "Upload Excel"}
          </button>
        </div>
      </header>

      <main className="mb-2">
        <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-12">
          {/* LEFT CONTENT */}
          <div className="min-w-0 space-y-3 xl:col-span-9">
            <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 items-end">
                {/* Select Department */}
                <div className="min-w-0">
                  <label
                    htmlFor="department"
                    className="mb-2 block text-sm font-medium text-[#042e41]"
                  >
                    Select Department <span className="text-red-500">*</span>
                  </label>

                  <Select
                    id="department"
                    inputId="department-select"
                    value={selectedDepartmentOption}
                    onChange={handleDepartmentChange}
                    options={departmentOptions}
                    isLoading={loadingDepartments}
                    isDisabled={loadingDepartments || isAdmin}
                    isSearchable
                    isClearable={!isAdmin}
                    placeholder={
                      loadingDepartments
                        ? "Loading departments..."
                        : "Search & Select Department..."
                    }
                    noOptionsMessage={() =>
                      loadingDepartments
                        ? "Loading departments..."
                        : "No departments found"
                    }
                    styles={customSelectStyles}
                  />

                  {departmentError && (
                    <p className="mt-1 text-xs text-red-600">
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
                    Select Employee <span className="text-red-500">*</span>
                  </label>

                  <Select
                    id="employee"
                    inputId="employee-select"
                    value={selectedEmployeeOption}
                    onChange={handleEmployeeChange}
                    options={employeeOptions}
                    isLoading={loadingEmployees}
                    isDisabled={
                      isSuperAdmin
                        ? loadingEmployees
                        : !activeDepartmentId || loadingEmployees
                    }
                    isSearchable
                    isClearable
                    placeholder={
                      loadingEmployees
                        ? "Loading employees..."
                        : isSuperAdmin && !activeDepartmentId
                          ? "Search & Select Any Employee..."
                          : !activeDepartmentId
                            ? "Please select department first"
                            : employees.length === 0
                              ? "No employees found"
                              : "Search & Select Employee..."
                    }
                    noOptionsMessage={() =>
                      loadingEmployees
                        ? "Loading employees..."
                        : isSuperAdmin && !activeDepartmentId
                          ? "No employees found"
                          : !activeDepartmentId
                            ? "Please select department first"
                            : "No employees found"
                    }
                    filterOption={filterEmployeeOption}
                    formatOptionLabel={(option, { context, selectValue }) => {
                      const emp = option.raw;
                      const isSelected =
                        context === "menu" &&
                        (Boolean(
                          selectValue?.some(
                            (v) => String(v?.value) === String(option?.value)
                          )
                        ) ||
                          String(option?.value) === String(selectedEmployeeId));

                      return (
                        <div className="flex flex-col py-0.5">
                          <span
                            className={`font-medium text-sm ${
                              isSelected ? "!text-white" : "text-slate-800"
                            }`}
                          >
                            {emp.EmployeeName}{" "}
                            <span
                              className={`text-xs font-normal ${
                                isSelected ? "!text-white" : "text-slate-500"
                              }`}
                            >
                              ({emp.EmployeeCode})
                            </span>
                          </span>
                          {(emp.DesignationName || emp.DepartmentName) && (
                            <span
                              className={`text-[11px] ${
                                isSelected ? "!text-white" : "text-slate-400"
                              }`}
                            >
                              {emp.DesignationName || ""}
                              {emp.DesignationName && emp.DepartmentName ? " · " : ""}
                              {emp.DepartmentName || ""}
                            </span>
                          )}
                        </div>
                      );
                    }}
                    styles={customSelectStyles}
                  />

                  {employeeError && (
                    <p className="mt-1 text-xs text-red-600">
                      {employeeError}
                    </p>
                  )}

                  {loadingSalaryStructures && (
                    <p className="mt-1 text-xs text-[#042e41]">
                      Loading existing salary details...
                    </p>
                  )}

                  {salaryStructureError && (
                    <p className="mt-1 text-xs text-red-600">
                      {salaryStructureError}
                    </p>
                  )}

                  {!loadingSalaryStructures &&
                    selectedEmployeeId &&
                    !selectedSalary &&
                    !salaryStructureError && (
                      <p className="mt-1 text-xs text-amber-600">
                        No existing salary structure found.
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
                    onChange={(event) =>
                      setEffectiveFrom(event.target.value)
                    }
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#042e41] focus:ring-2 focus:ring-[#042e41]/10"
                  />
                </div>

                {/* Download Salary Slip Button */}
                <div className="min-w-0 flex items-center justify-start sm:justify-end pb-0.5">
                  {selectedSalary && (
                    <SalarySlip salary={selectedSalary} />
                  )}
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



    <Modal
        isOpen={isUploadModalOpen}
        onClose={() => {
          if (isUploading) return;
          setIsUploadModalOpen(false);
          setUploadFile(null);
        }}
        title="Upload Salary Structure"
        subtitle="Select or drop an .xlsx file to upload employee salary structures."
        maxWidth="max-w-xl"
       >
        <input
          ref={uploadInputRef}
          type="file"
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={(event) => {
            handleFileSelection(event.target.files?.[0]);
            event.target.value = "";
          }}
          className="hidden"
        />
        <div
          role="button"
          tabIndex={0}
          onClick={() => uploadInputRef.current?.click()}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              uploadInputRef.current?.click();
            }
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setIsDragOver(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragOver(false);
            handleFileSelection(event.dataTransfer.files?.[0]);
          }}
          className={`flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-8 text-center transition-colors ${
            isDragOver
              ? "border-[#042e41] bg-slate-100"
              : "border-slate-300 bg-slate-50 hover:border-[#042e41]"
          }`}
        >
          <UploadCloud className="mb-3 h-10 w-10 text-[#042e41]" />
          <p className="text-sm font-semibold text-slate-700">
            Drag and drop your Excel file here
          </p>
          <p className="mt-1 text-xs text-slate-500">
            or click to browse (.xlsx only)
          </p>
        </div>

        {uploadFile && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 shrink-0 text-emerald-700" />
              <span className="truncate text-sm text-slate-700">
                {uploadFile.name}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setUploadFile(null)}
              disabled={isUploading}
              aria-label="Remove selected file"
              className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-red-600 disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              setIsUploadModalOpen(false);
              setUploadFile(null);
            }}
            disabled={isUploading}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleExcelUpload}
            disabled={!uploadFile || isUploading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#042e41] px-4 py-2 text-sm font-medium text-white hover:bg-[#06435c] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Upload className="h-4 w-4" />
            {isUploading ? "Uploading..." : "Upload"}
          </button>
        </div>
      </Modal>
  </div>
);
}

export default SalaryStructure;
