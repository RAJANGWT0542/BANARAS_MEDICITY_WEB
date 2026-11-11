import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Calendar,
  CalendarDays,
  CalendarRange,
  Clock,
  Users,
  Check,
  CheckCircle2,
  ArrowLeft,
  Search,
  Filter,
  RefreshCw,
  Send,
  Building2,
  MapPin,
  X,
  Sun,
  Moon,
  AlertCircle,
  Sparkles,
  Layers,
  ChevronDown,
  Info,
} from 'lucide-react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';

import { useAuth } from '../../../../hook/AuthContext.jsx';
import {
  getAllShifts,
  getAllEmployeeListApi,
  createDutyRosterApi,
} from '../../../../Api/hrms.js';

// Format 24-hr time "09:00:00" to "09:00 AM"
const formatTime = (timeStr) => {
  if (!timeStr) return '';
  const parts = String(timeStr).split(':');
  if (parts.length >= 2) {
    let hours = parseInt(parts[0], 10);
    const mins = parts[1];
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${String(hours).padStart(2, '0')}:${mins} ${ampm}`;
  }
  return timeStr;
};

// Format date strictly to YYYY-MM-DD
const formatDateString = (date) => {
  if (!date) return '';
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return date;
  }
  const d = new Date(date);
  if (isNaN(d.getTime())) {
    return String(date).split('T')[0];
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const MONTH_OPTIONS = [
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

const YEAR_OPTIONS = [2024, 2025, 2026, 2027, 2028];

function CreateDutyRoaster() {
  const navigate = useNavigate();
  const { user, allEmployees, selectedDepartmentIds } = useAuth();

  // Active Company & Branch
  const defaultCompanyId = Number(user?.CompanyId) || 6;
  const defaultBranchId = Number(user?.BranchId) || 2;
  const createdBy = Number(user?.UserId || user?.EmployeeId || 0);

  const [companyId, setCompanyId] = useState(defaultCompanyId);
  const [branchId, setBranchId] = useState(defaultBranchId);

  // Month & Year state
  const currentDate = new Date();
  const [rosterMonth, setRosterMonth] = useState(currentDate.getMonth() + 1);
  const [rosterYear, setRosterYear] = useState(currentDate.getFullYear() || 2026);

  // Assignment Type:
  // 1 = Full Month
  // 2 = Specific Date
  // 3 = Date Range
  const [assignmentType, setAssignmentType] = useState(3);

  // Calculated Month Start and Month End for Full Month (Type 1)
  const monthStartStr = useMemo(() => {
    return formatDateString(new Date(rosterYear, rosterMonth - 1, 1));
  }, [rosterYear, rosterMonth]);

  const monthEndStr = useMemo(() => {
    return formatDateString(new Date(rosterYear, rosterMonth, 0));
  }, [rosterYear, rosterMonth]);

  // Specific Date state (Type 2: @AssignmentType = 2)
  const [specificDate, setSpecificDate] = useState(formatDateString(currentDate));

  // Date Range state (Type 3: @AssignmentType = 3)
  const [fromDate, setFromDate] = useState(monthStartStr);
  const [toDate, setToDate] = useState(monthEndStr);

  // Selected Shift
  const [selectedShiftId, setSelectedShiftId] = useState('');

  // Selected Employees (Array of IDs)
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState([]);

  // Employee search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('ALL');

  // Submit / Loading state
  const [isSubmitting, setIsSubmitting] = useState(false);

  // When rosterMonth or rosterYear changes, update fromDate & toDate for range if they match previous month
  useEffect(() => {
    if (assignmentType === 1) {
      setFromDate(monthStartStr);
      setToDate(monthEndStr);
    }
  }, [assignmentType, monthStartStr, monthEndStr]);

  // ============================================================
  // 1. FETCH SHIFTS
  // ============================================================
  const {
    data: shifts = [],
    isLoading: isShiftsLoading,
    isError: isShiftsError,
    refetch: refetchShifts,
  } = useQuery({
    queryKey: ['allShiftsForDutyRoster'],
    queryFn: async () => {
      const res = await getAllShifts();
      const list = Array.isArray(res)
        ? res
        : Array.isArray(res?.data)
        ? res.data
        : [];
      return list;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Auto-select first shift if none selected
  useEffect(() => {
    if (!selectedShiftId && shifts.length > 0) {
      setSelectedShiftId(String(shifts[0].ShiftId));
    }
  }, [shifts, selectedShiftId]);

  // ============================================================
  // 2. FETCH EMPLOYEES
  // ============================================================
  const {
    data: employeeList = [],
    isLoading: isEmployeesLoading,
    refetch: refetchEmployees,
  } = useQuery({
    queryKey: ['employeesForDutyRosterCreate', companyId, branchId, selectedDepartmentIds],
    queryFn: async () => {
      const response = await getAllEmployeeListApi({
        companyId,
        branchId,
        branchIds: branchId ? String(branchId) : '',
        departmentIds: selectedDepartmentIds || null,
        roleName: user?.RoleName || null,
        pageNumber: null,
        pageSize: null,
        applyPagination: false,
      });

      let list = [];
      if (Array.isArray(response?.data?.employees)) {
        list = response.data.employees;
      } else if (Array.isArray(response?.data)) {
        list = response.data;
      } else if (Array.isArray(response?.data?.list)) {
        list = response.data.list;
      } else if (Array.isArray(response?.data?.records)) {
        list = response.data.records;
      } else if (Array.isArray(response?.employees)) {
        list = response.employees;
      } else if (Array.isArray(response?.data?.data)) {
        list = response.data.data;
      } else if (Array.isArray(response)) {
        list = response;
      }
      return list;
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });

  // Consolidate employees (API list or fallback to AuthContext)
  const availableEmployees = useMemo(() => {
    const list =
      Array.isArray(employeeList) && employeeList.length > 0
        ? employeeList
        : Array.isArray(allEmployees)
        ? allEmployees
        : [];

    return list.map((emp) => {
      const id = emp?.EmployeeId ?? emp?.employeeId ?? emp?.UserId ?? emp?.userId;
      const code = emp?.EmployeeCode ?? emp?.employeeCode ?? emp?.EmpCode ?? '';
      const name =
        emp?.EmployeeName ??
        `${emp?.FirstName || emp?.firstName || ''} ${emp?.LastName || emp?.lastName || ''}`.trim() ??
        'Unknown Employee';
      const department =
        emp?.DepartmentName ?? emp?.departmentName ?? emp?.Department ?? emp?.department ?? 'General';
      const designation =
        emp?.DesignationName ?? emp?.designationName ?? emp?.Designation ?? emp?.designation ?? '-';

      return {
        ...emp,
        id: Number(id),
        code,
        name,
        department,
        designation,
      };
    });
  }, [employeeList, allEmployees]);

  // Extract unique departments for filtering
  const departments = useMemo(() => {
    const set = new Set();
    availableEmployees.forEach((emp) => {
      if (emp.department && emp.department !== '-') {
        set.add(emp.department);
      }
    });
    return Array.from(set).sort();
  }, [availableEmployees]);

  // Filtered employees based on search & department
  const filteredEmployees = useMemo(() => {
    return availableEmployees.filter((emp) => {
      const matchesSearch =
        !searchTerm.trim() ||
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDept =
        selectedDepartment === 'ALL' ||
        emp.department?.toLowerCase() === selectedDepartment.toLowerCase();

      return matchesSearch && matchesDept;
    });
  }, [availableEmployees, searchTerm, selectedDepartment]);

  // Handle Month / Year changes
  const handleMonthYearChange = (newMonth, newYear) => {
    setRosterMonth(newMonth);
    setRosterYear(newYear);

    const newStart = formatDateString(new Date(newYear, newMonth - 1, 1));
    const newEnd = formatDateString(new Date(newYear, newMonth, 0));

    if (assignmentType === 1 || assignmentType === 3) {
      setFromDate(newStart);
      setToDate(newEnd);
    }
  };

  // Handle Specific Date change (Type 2)
  const handleSpecificDateChange = (dateVal) => {
    setSpecificDate(dateVal);
    if (dateVal) {
      const d = new Date(dateVal);
      if (!isNaN(d.getTime())) {
        setRosterMonth(d.getMonth() + 1);
        setRosterYear(d.getFullYear());
      }
    }
  };

  // Toggle single employee selection
  const handleToggleEmployee = (id) => {
    setSelectedEmployeeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Select all filtered employees
  const handleSelectAllFiltered = () => {
    const filteredIds = filteredEmployees.map((e) => e.id).filter(Boolean);
    setSelectedEmployeeIds((prev) => {
      const set = new Set([...prev, ...filteredIds]);
      return Array.from(set);
    });
  };

  // Deselect all filtered employees
  const handleDeselectFiltered = () => {
    const filteredIdSet = new Set(filteredEmployees.map((e) => e.id));
    setSelectedEmployeeIds((prev) => prev.filter((id) => !filteredIdSet.has(id)));
  };

  // Clear all selections
  const handleClearAllSelections = () => {
    setSelectedEmployeeIds([]);
  };

  // Selected shift details
  const selectedShift = useMemo(() => {
    return shifts.find((s) => String(s.ShiftId) === String(selectedShiftId)) || null;
  }, [shifts, selectedShiftId]);

  // Construct final payload according to Stored Procedure Rules:
  // fromDate and toDate strictly in YYYY-MM-DD format (e.g. 2026-10-31)
  const payload = useMemo(() => {
    let effectiveFromDate = fromDate;
    let effectiveToDate = toDate;

    if (assignmentType === 1) {
      // Type 1: Month / Full month
      effectiveFromDate = monthStartStr;
      effectiveToDate = monthEndStr;
    } else if (assignmentType === 2) {
      // Type 2: Specific date (SET @ToDate = @FromDate)
      effectiveFromDate = specificDate;
      effectiveToDate = specificDate;
    } else if (assignmentType === 3) {
      // Type 3: Date range
      effectiveFromDate = fromDate;
      effectiveToDate = toDate;
    }

    return {
      companyId: Number(companyId),
      branchId: Number(branchId),
      rosterMonth: Number(rosterMonth),
      rosterYear: Number(rosterYear),
      employeeIds: selectedEmployeeIds.join(','),
      shiftId: Number(selectedShiftId) || 0,
      assignmentType: Number(assignmentType),
      fromDate: formatDateString(effectiveFromDate),
      toDate: formatDateString(effectiveToDate),
      createdBy: Number(createdBy),
    };
  }, [
    companyId,
    branchId,
    rosterMonth,
    rosterYear,
    selectedEmployeeIds,
    selectedShiftId,
    assignmentType,
    monthStartStr,
    monthEndStr,
    specificDate,
    fromDate,
    toDate,
    createdBy,
  ]);

  // Submit Handler: Validate & call createDutyRosterApi
  const handleSubmit = async (e) => {
    e?.preventDefault();

    // 1. Shift validation
    if (!selectedShiftId || Number(selectedShiftId) <= 0) {
      toast.warning('Please select a shift to assign.');
      return;
    }

    // 2. Employees validation
    if (selectedEmployeeIds.length === 0) {
      toast.warning('Please select at least one employee.');
      return;
    }

    // 3. Stored Procedure based validations
    if (assignmentType === 1) {
      if (!rosterMonth || !rosterYear) {
        toast.warning('Please select roster month and year.');
        return;
      }
    } else if (assignmentType === 2) {
      if (!specificDate) {
        toast.warning('Please provide FromDate for specific date assignment (THROW 50008).');
        return;
      }
    } else if (assignmentType === 3) {
      if (!fromDate || !toDate) {
        toast.warning('Please provide both FromDate and ToDate (THROW 50009).');
        return;
      }
      if (new Date(fromDate) > new Date(toDate)) {
        toast.warning('From Date cannot be after To Date.');
        return;
      }
    }

    // Console output as explicitly requested by user
    console.log('==============================================');
    console.log('CREATE DUTY ROSTER PAYLOAD (Calling API):');
    console.log(payload);
    console.log('==============================================');

    try {
      setIsSubmitting(true);
      const response = await createDutyRosterApi(payload);
      console.log('CREATE DUTY ROSTER API RESPONSE:', response);

      const isSuccess = response?.status === 1 || response?.Status === 1 || response?.success;
      const msg =
        response?.message ||
        response?.Message ||
        'Duty roster created successfully!';

      if (isSuccess !== false) {
        toast.success(msg);

        const assignmentLabel =
          assignmentType === 1
            ? 'Type 1: Full Month'
            : assignmentType === 2
            ? 'Type 2: Specific Date'
            : 'Type 3: Date Range';

        Swal.fire({
          icon: 'success',
          title: 'Duty Roster Created!',
          html: `
            <div style="text-align: left; font-size: 13px; line-height: 1.6;">
              <p style="color: #042e41; font-weight: 700; margin-bottom: 8px;">${msg}</p>
              <p><strong>Assignment Type:</strong> ${assignmentLabel}</p>
              <p><strong>Shift ID:</strong> ${payload.shiftId} (${selectedShift?.ShiftName || 'Selected Shift'})</p>
              <p><strong>Assigned To:</strong> ${selectedEmployeeIds.length} employee(s)</p>
              <p><strong>From Date:</strong> ${payload.fromDate}</p>
              <p><strong>To Date:</strong> ${payload.toDate}</p>
            </div>
          `,
          confirmButtonColor: '#042e41',
          confirmButtonText: 'Go to Duty Roster View',
          showCancelButton: true,
          cancelButtonText: 'Create Another',
        }).then((result) => {
          if (result.isConfirmed) {
            navigate('/duty-roaster');
          } else {
            setSelectedEmployeeIds([]);
          }
        });
      } else {
        toast.error(msg);
        Swal.fire({
          icon: 'error',
          title: 'Failed to Create Duty Roster',
          text: msg,
          confirmButtonColor: '#042e41',
        });
      }
    } catch (error) {
      const errorMsg =
        error?.response?.data?.message ||
        error?.response?.data?.Message ||
        error?.message ||
        'Failed to connect to duty roster service.';
      console.error('Create Duty Roster Error:', error);
      toast.error(errorMsg);
      Swal.fire({
        icon: 'error',
        title: 'Duty Roster API Error',
        text: errorMsg,
        confirmButtonColor: '#042e41',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* ============================================================
          TOP HEADER & BREADCRUMB
          ============================================================ */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/duty-roaster"
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-[#042e41] hover:text-white text-slate-700 flex items-center justify-center transition-colors shadow-sm"
              title="Back to Duty Roster"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#042e41] bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200">
                  Duty Roster Management
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-slate-500">Create & Assign</span>
              </div>
              <h1 className="text-md font-extrabold text-slate-900 tracking-tight mt-1 flex items-center gap-2">
                Create Duty Roster
              </h1>
              <p className="text-[10px] text-slate-500 mt-0.5">
                Assign shifts to employees by Full Month (1), Specific Date (2), or Date Range (3).
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          MAIN TWO-COLUMN WORKFLOW
          ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Shift, Assignment Type, Date Picker & Employee Selector */}
        <div className="lg:col-span-8 space-y-6">
          {/* CARD 1: Assignment Type & Timeline */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#042e41]/10 flex items-center justify-center text-[#042e41]">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-800">1. Assignment Type & Timeline</h2>
                  <p className="text-[11px] text-slate-500">
                    Select how shifts should be assigned (Full Month, Specific Date, or Date Range)
                  </p>
                </div>
              </div>
            </div>

            {/* 3 ASSIGNMENT TYPE SELECTOR TABS */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Select Assignment Type <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Type 1: Full Month */}
                <div
                  onClick={() => setAssignmentType(1)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    assignmentType === 1
                      ? 'border-[#042e41] bg-[#042e41]/5 ring-2 ring-[#042e41]/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                      Type 1
                    </span>
                    {assignmentType === 1 && (
                      <CheckCircle2 className="w-4 h-4 text-[#042e41]" />
                    )}
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <CalendarDays className="w-4 h-4 text-[#042e41]" />
                    <h3 className="text-xs font-bold text-slate-800">Full Month</h3>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    Spans 1st of month to month end (@MonthStart to @MonthEnd)
                  </p>
                </div>

                {/* Type 2: Specific Date */}
                <div
                  onClick={() => setAssignmentType(2)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    assignmentType === 2
                      ? 'border-[#042e41] bg-[#042e41]/5 ring-2 ring-[#042e41]/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      Type 2
                    </span>
                    {assignmentType === 2 && (
                      <CheckCircle2 className="w-4 h-4 text-[#042e41]" />
                    )}
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <Check className="w-4 h-4 text-[#042e41]" />
                    <h3 className="text-xs font-bold text-slate-800">Specific Date</h3>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    Single day assignment (ToDate = FromDate)
                  </p>
                </div>

                {/* Type 3: Date Range */}
                <div
                  onClick={() => setAssignmentType(3)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    assignmentType === 3
                      ? 'border-[#042e41] bg-[#042e41]/5 ring-2 ring-[#042e41]/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                      Type 3
                    </span>
                    {assignmentType === 3 && (
                      <CheckCircle2 className="w-4 h-4 text-[#042e41]" />
                    )}
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <CalendarRange className="w-4 h-4 text-[#042e41]" />
                    <h3 className="text-xs font-bold text-slate-800">Date Range</h3>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    Custom range with both FromDate and ToDate required
                  </p>
                </div>
              </div>
            </div>

            {/* DYNAMIC FORM CONTROLS PER ASSIGNMENT TYPE */}
            {assignmentType === 1 && (
              /* TYPE 1: FULL MONTH CONTROLS */
              <div className="p-4 bg-sky-50/50 rounded-xl border border-sky-100 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#042e41]">
                  <Info className="w-4 h-4 text-sky-600" />
                  <span>Full Month Configuration: FromDate and ToDate auto-set to month bounds</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Roster Month <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={rosterMonth}
                      onChange={(e) => handleMonthYearChange(Number(e.target.value), rosterYear)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#042e41]/20 focus:border-[#042e41]"
                    >
                      {MONTH_OPTIONS.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label} ({m.value})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Roster Year <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={rosterYear}
                      onChange={(e) => handleMonthYearChange(rosterMonth, Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#042e41]/20 focus:border-[#042e41]"
                    >
                      {YEAR_OPTIONS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      From Date (Month Start)
                    </label>
                    <input
                      type="date"
                      value={monthStartStr}
                      disabled
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      To Date (Month End)
                    </label>
                    <input
                      type="date"
                      value={monthEndStr}
                      disabled
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>
            )}

            {assignmentType === 2 && (
              /* TYPE 2: SPECIFIC DATE CONTROLS */
              <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
                  <Info className="w-4 h-4 text-emerald-600" />
                  <span>Specific Date: Shift applies only to this date. ToDate matches FromDate.</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Select Specific Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={specificDate}
                      onChange={(e) => handleSpecificDateChange(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#042e41]/20 focus:border-[#042e41]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      ToDate (Auto Assigned)
                    </label>
                    <input
                      type="date"
                      value={specificDate}
                      disabled
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Auto Synced Month / Year
                    </label>
                    <div className="px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
                      {MONTH_OPTIONS.find((m) => m.value === rosterMonth)?.label} {rosterYear}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {assignmentType === 3 && (
              /* TYPE 3: DATE RANGE CONTROLS */
              <div className="p-4 bg-purple-50/50 rounded-xl border border-purple-100 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-purple-900">
                  <Info className="w-4 h-4 text-purple-600" />
                  <span>Date Range: Both FromDate and ToDate are required.</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Roster Month <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={rosterMonth}
                      onChange={(e) => handleMonthYearChange(Number(e.target.value), rosterYear)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#042e41]/20 focus:border-[#042e41]"
                    >
                      {MONTH_OPTIONS.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label} ({m.value})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Roster Year <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={rosterYear}
                      onChange={(e) => handleMonthYearChange(rosterMonth, Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#042e41]/20 focus:border-[#042e41]"
                    >
                      {YEAR_OPTIONS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      From Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#042e41]/20 focus:border-[#042e41]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      To Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#042e41]/20 focus:border-[#042e41]"
                    />
                  </div>
                </div>

                {/* Quick Date Range Helper Pills */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  <span className="text-[11px] text-slate-400 font-medium">Quick Dates:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setFromDate(formatDateString(new Date(rosterYear, rosterMonth - 1, 1)));
                      setToDate(formatDateString(new Date(rosterYear, rosterMonth, 0)));
                    }}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 rounded-lg text-[11px] font-medium transition-colors border border-slate-200"
                  >
                    Whole Month (1-{new Date(rosterYear, rosterMonth, 0).getDate()})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFromDate(formatDateString(new Date(rosterYear, rosterMonth - 1, 1)));
                      setToDate(formatDateString(new Date(rosterYear, rosterMonth - 1, 15)));
                    }}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 rounded-lg text-[11px] font-medium transition-colors border border-slate-200"
                  >
                    1st Half (1-15)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFromDate(formatDateString(new Date(rosterYear, rosterMonth - 1, 16)));
                      setToDate(formatDateString(new Date(rosterYear, rosterMonth, 0)));
                    }}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 rounded-lg text-[11px] font-medium transition-colors border border-slate-200"
                  >
                    2nd Half (16-End)
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* CARD 2: Shift Selection */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-800">2. Select Shift</h2>
                  <p className="text-[11px] text-slate-500">
                    Choose the work shift to assign to the selected employees
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => refetchShifts()}
                disabled={isShiftsLoading}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
                title="Refresh Shifts"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isShiftsLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {isShiftsLoading ? (
              <div className="py-8 text-center text-xs text-slate-400">Loading available shifts...</div>
            ) : isShiftsError || shifts.length === 0 ? (
              <div className="py-6 text-center text-xs text-amber-600 bg-amber-50 rounded-xl border border-amber-200">
                No shift masters found. Please check shift configuration.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {shifts.map((s) => {
                  const isSelected = String(s.ShiftId) === String(selectedShiftId);
                  const isNight =
                    s.IsNightShift ||
                    String(s.ShiftName || '').toLowerCase().includes('night');

                  return (
                    <div
                      key={s.ShiftId}
                      onClick={() => setSelectedShiftId(String(s.ShiftId))}
                      className={`relative p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                        isSelected
                          ? 'border-[#042e41] bg-[#042e41]/5 shadow-xs ring-2 ring-[#042e41]/20'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              isNight
                                ? 'bg-indigo-100 text-indigo-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {isNight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                          </div>
                          <div className="truncate">
                            <h4 className="text-xs font-bold text-slate-800 truncate">
                              {s.ShiftName || `Shift #${s.ShiftId}`}
                            </h4>
                            <p className="text-[10px] text-slate-400 font-mono">
                              {s.ShiftCode || `ID: ${s.ShiftId}`}
                            </p>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-[#042e41] text-white flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
                        <span className="font-semibold text-slate-700">
                          {formatTime(s.StartTime)} - {formatTime(s.EndTime)}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                          {s.WorkingHours || 9}h
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* CARD 3: Employee Selection */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center text-sky-600">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-800">3. Select Employees</h2>
                  <p className="text-[11px] text-slate-500">
                    Choose employees to assign to this shift ({selectedEmployeeIds.length} selected)
                  </p>
                </div>
              </div>

              {/* Action Buttons: Select / Clear */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSelectAllFiltered}
                  className="px-2.5 py-1 text-xs font-semibold text-[#042e41] bg-[#042e41]/10 hover:bg-[#042e41]/20 rounded-lg transition-colors cursor-pointer"
                >
                  Select Filtered ({filteredEmployees.length})
                </button>
                <button
                  type="button"
                  onClick={handleClearAllSelections}
                  disabled={selectedEmployeeIds.length === 0}
                  className="px-2.5 py-1 text-xs font-semibold text-slate-600 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Clear All
                </button>
              </div>
            </div>

            {/* Filters Strip */}
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name, code or department..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#042e41]/20 focus:border-[#042e41]"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Department Filter */}
              <div className="w-full sm:w-56">
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#042e41]/20 focus:border-[#042e41]"
                >
                  <option value="ALL">All Departments ({departments.length})</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Selected Pills Preview */}
            {selectedEmployeeIds.length > 0 && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    Currently Selected ({selectedEmployeeIds.length}):
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    employeeIds: &quot;{selectedEmployeeIds.slice(0, 5).join(',')}{selectedEmployeeIds.length > 5 ? '...' : ''}&quot;
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                  {selectedEmployeeIds.map((id) => {
                    const emp = availableEmployees.find((e) => e.id === id);
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-white border border-slate-200 rounded-lg text-[11px] font-medium text-slate-800 shadow-2xs"
                      >
                        <span>{emp?.name || `ID #${id}`}</span>
                        {emp?.code && <span className="text-slate-400 text-[10px]">({emp.code})</span>}
                        <button
                          type="button"
                          onClick={() => handleToggleEmployee(id)}
                          className="text-slate-400 hover:text-rose-600 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Employee List Grid */}
            {isEmployeesLoading ? (
              <div className="py-12 text-center text-xs text-slate-400">Loading employees...</div>
            ) : filteredEmployees.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                No employees matching &quot;{searchTerm || selectedDepartment}&quot;
              </div>
            ) : (
              <div className="max-h-[380px] overflow-y-auto space-y-1.5 pr-1 divide-y divide-slate-100">
                {filteredEmployees.map((emp) => {
                  const isChecked = selectedEmployeeIds.includes(emp.id);

                  return (
                    <div
                      key={emp.id}
                      onClick={() => handleToggleEmployee(emp.id)}
                      className={`pt-1.5 pb-1 px-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isChecked
                          ? 'bg-[#042e41]/5 border border-[#042e41]/30 shadow-2xs'
                          : 'hover:bg-slate-50 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Checkbox */}
                        <div
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                            isChecked
                              ? 'bg-[#042e41] border-[#042e41] text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>

                        {/* Avatar */}
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            isChecked
                              ? 'bg-[#042e41] text-white'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {emp.name?.charAt(0)?.toUpperCase() || 'E'}
                        </div>

                        {/* Name & Dept */}
                        <div className="truncate">
                          <p className="text-xs font-semibold text-slate-800 truncate">{emp.name}</p>
                          <p className="text-[10px] text-slate-400">
                            {emp.code ? `${emp.code} • ` : ''}
                            {emp.department} {emp.designation && emp.designation !== '-' ? `• ${emp.designation}` : ''}
                          </p>
                        </div>
                      </div>

                      <span className="text-[10px] font-mono text-slate-400 shrink-0">
                        ID: #{emp.id}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Roster Summary & Submit Action */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm sticky top-6 space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center text-[#042e41]">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Roster Summary</h3>
                  <p className="text-[11px] text-slate-500">Review selection before saving</p>
                </div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Shift</span>
                <span className="font-bold text-slate-800 truncate block">
                  {selectedShift?.ShiftName || `Shift #${selectedShiftId || '-'}`}
                </span>
                {selectedShift && (
                  <span className="text-[10px] text-slate-500 block truncate">
                    {formatTime(selectedShift.StartTime)} - {formatTime(selectedShift.EndTime)}
                  </span>
                )}
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Employees</span>
                <span className="font-bold text-[#042e41] block">
                  {selectedEmployeeIds.length} Selected
                </span>
                <span className="text-[10px] text-slate-500 block">
                  Total in branch: {availableEmployees.length}
                </span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Assign Type</span>
                <span className="font-bold text-slate-800 block">
                  {assignmentType === 1
                    ? 'Type 1 (Full Month)'
                    : assignmentType === 2
                    ? 'Type 2 (Specific Date)'
                    : 'Type 3 (Date Range)'}
                </span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Month / Year</span>
                <span className="font-bold text-slate-800 block">
                  {MONTH_OPTIONS.find((m) => m.value === Number(rosterMonth))?.label} {rosterYear}
                </span>
              </div>
            </div>

            {/* Structured Summary Card (Clean, NO raw JSON box) */}
            <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/80 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">From Date:</span>
                <span className="font-bold text-slate-800 font-mono bg-white px-2 py-0.5 rounded border border-slate-200">
                  {payload.fromDate}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">To Date:</span>
                <span className="font-bold text-slate-800 font-mono bg-white px-2 py-0.5 rounded border border-slate-200">
                  {payload.toDate}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200/60 pt-2">
                <span className="text-slate-500 font-medium">Shift Code:</span>
                <span className="font-bold text-[#042e41]">{selectedShift?.ShiftCode || '-'}</span>
              </div>
              {/* <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Created By:</span>
                <span className="font-mono text-slate-600">User #{payload.createdBy}</span>
              </div> */}
            </div>

            {/* Submit / API Button */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full py-3 px-4 bg-gradient-to-r from-[#042e41] to-[#074b6a] hover:from-[#032231] hover:to-[#042e41] !text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Submitting Duty Roster...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Create Duty Roster</span>
                </>
              )}
            </button>

            {/* Secondary Action */}
            <div className="pt-1 text-center">
              <Link
                to="/duty-roaster"
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
              >
                Cancel and return to Duty Roster
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateDutyRoaster;
