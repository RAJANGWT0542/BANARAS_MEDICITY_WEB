import { useEffect, useMemo, useState, useCallback } from "react";
import DepartmentSection from "./DepartmentSection";
import { getDutyRosterByFiltersApi, getDesignations } from "../../../../Api/hrms";
import { useAuth } from "../../../../hook/AuthContext";
import UpdateRosterShiftModal from "./UpdateRosterShiftModal";
import VerifyMasterPasswordModal from "./VerifyMasterPasswordModal";
import { toast } from "react-toastify";

// Generate all days of the calendar month (e.g., 1 to 30 for November)
const getMonthCalendarDays = (year, month, fromDateStr) => {
  let effectiveYear = Number(year);
  let effectiveMonth = Number(month);

  // Extract year and month from fromDate (e.g. "2026-11-01") if available
  if (fromDateStr) {
    const parts = String(fromDateStr).split("T")[0].split("-");
    if (parts.length >= 2) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      if (!isNaN(y) && !isNaN(m) && y > 1900 && m >= 1 && m <= 12) {
        effectiveYear = y;
        effectiveMonth = m;
      }
    }
  }

  if (!effectiveYear || isNaN(effectiveYear)) {
    effectiveYear = new Date().getFullYear();
  }
  if (!effectiveMonth || isNaN(effectiveMonth)) {
    effectiveMonth = new Date().getMonth() + 1;
  }

  const totalDays = new Date(effectiveYear, effectiveMonth, 0).getDate();
  const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return Array.from({ length: totalDays }, (_, index) => {
    const date = index + 1;
    const weekday = new Date(effectiveYear, effectiveMonth - 1, date).getDay();
    const m = String(effectiveMonth).padStart(2, "0");
    const d = String(date).padStart(2, "0");

    return {
      date,
      day: weekdayNames[weekday],
      fullDate: `${effectiveYear}-${m}-${d}`,
    };
  });
};

// Check if a record's AttendanceDate is within MasterFromDate and MasterToDate
const isWithinMasterRange = (record) => {
  if (!record || !record.AttendanceDate) return false;
  if (!record.MasterFromDate || !record.MasterToDate) return true;

  const attDate = String(record.AttendanceDate).split("T")[0];
  const mFrom = String(record.MasterFromDate).split("T")[0];
  const mTo = String(record.MasterToDate).split("T")[0];

  return attDate >= mFrom && attDate <= mTo;
};

// Normalize shift: only show within MasterFromDate & MasterToDate, N for night, M for morning, else Empty
const getShiftCode = (record) => {
  if (!record) return "";

  // Data shows ONLY within MasterFromDate and MasterToDate
  if (!isWithinMasterRange(record)) {
    return "";
  }

  const name = String(record.ShiftName || "").trim().toLowerCase();
  const code = String(record.ShiftCode || "").trim().toUpperCase();
  const isNight =
    record.IsNightShift === true ||
    record.IsNightShift === 1 ||
    record.IsNightShift === "true" ||
    record.isNightShift === true;

  if (name.includes("night") || isNight || code === "N") {
    return "N";
  }
  if (name.includes("morning") || code === "M") {
    return "M";
  }

  // Else Empty
  return "";
};

// Transform flat daily attendance records into grouped employee rows
const transformRosterData = (rawData, designationMap = {}) => {
  if (!Array.isArray(rawData)) return [];

  // If already grouped by employee (has numbered date keys)
  if (
    rawData.length > 0 &&
    (rawData[0]["1"] !== undefined || rawData[0]["Day1"] !== undefined)
  ) {
    return rawData;
  }

  const employeeMap = new Map();

  rawData.forEach((record) => {
    const empId = record.EmployeeId ?? record.EmployeeCode;
    if (!empId) return;

    if (!employeeMap.has(empId)) {
      const desName =
        record.DesignationName ||
        record.Designation ||
        designationMap[record.DesignationId] ||
        "";

      employeeMap.set(empId, {
        EmployeeId: record.EmployeeId,
        EmployeeCode: record.EmployeeCode,
        EmployeeName: record.EmployeeName,
        DepartmentId: record.DepartmentId,
        DepartmentName: record.DepartmentName || "Department",
        DepartmentCode: record.DepartmentCode,
        DesignationId: record.DesignationId,
        DesignationName: desName,
        Designation: desName,
        Gender: record.Gender,
        TotalDutyDays: 0,
        dutyRecords: {},
      });
    }

    const emp = employeeMap.get(empId);

    if (!emp.DesignationName && designationMap[record.DesignationId]) {
      emp.DesignationName = designationMap[record.DesignationId];
      emp.Designation = designationMap[record.DesignationId];
    }

    if (record.AttendanceDate) {
      const datePart = String(record.AttendanceDate).split("T")[0];
      const parts = datePart.split("-");
      const dayNum =
        parts.length === 3
          ? parseInt(parts[2], 10)
          : new Date(record.AttendanceDate).getDate();

      const shiftCode = getShiftCode(record);

      emp[String(dayNum)] = shiftCode;
      emp[`Day${dayNum}`] = shiftCode;
      emp[datePart] = shiftCode;

      if (!emp.dutyRecords) emp.dutyRecords = {};
      emp.dutyRecords[String(dayNum)] = record;
      emp.dutyRecords[`Day${dayNum}`] = record;
      emp.dutyRecords[datePart] = record;

      if (shiftCode === "N" || shiftCode === "M") {
        emp.TotalDutyDays = (emp.TotalDutyDays || 0) + 1;
      }
    }
  });

  return Array.from(employeeMap.values());
};

const RosterTable = ({
  employees: propEmployees,
  companyId: propCompanyId,
  branchIds: propBranchIds,
  branchId: propBranchId,
  departmentIds: propDepartmentIds,
  departmentId: propDepartmentId,
  fromDate: propFromDate,
  toDate: propToDate,
  month: propMonth,
  year: propYear,
  onDataLoaded,
  onRosterUpdated,
  bulkMode = false,
  selectedEmployeeKeys = [],
  onToggleEmployee,
  onToggleSelectAllVisible,
}) => {
  const {
    user,
    selectedDepartment,
    attendanceMonth,
    attendanceYear,
    fromDate: authFromDate,
    toDate: authToDate,
  } = useAuth();

  const [fetchedEmployees, setFetchedEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [designationMap, setDesignationMap] = useState({});
  const [verifyPasswordModalOpen, setVerifyPasswordModalOpen] = useState(false);
  const [pendingCellData, setPendingCellData] = useState(null);
  const [shiftModalOpen, setShiftModalOpen] = useState(false);
  const [selectedCellData, setSelectedCellData] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Resolve filters with user auth fallbacks and defaults
  const effectiveCompanyId = propCompanyId ?? user?.CompanyId ?? 6;
  const effectiveBranchId =
    propBranchIds ?? propBranchId ?? user?.BranchId ?? 2;
  const effectiveDepartmentId =
    propDepartmentIds ??
    propDepartmentId ??
    selectedDepartment?.DepartmentId ??
    user?.DepartmentId ??
    12;

  const effectiveFromDate = propFromDate || authFromDate || "2026-11-01";
  const effectiveToDate = propToDate || authToDate || "2026-11-05";
  const effectiveMonth = propMonth || attendanceMonth || 11;
  const effectiveYear = propYear || attendanceYear || 2026;

  // Load designations to display clean designation names (supports single or comma-separated dept IDs)
  useEffect(() => {
    let isMounted = true;
    const fetchDesignationsList = async () => {
      try {
        const deptIdTokens = String(effectiveDepartmentId || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

        const responses =
          deptIdTokens.length > 1
            ? await Promise.all(deptIdTokens.map((id) => getDesignations(id)))
            : [await getDesignations(deptIdTokens[0] || effectiveDepartmentId)];

        const map = {};
        responses.forEach((res) => {
          const list = Array.isArray(res?.data) ? res.data : [];
          list.forEach((item) => {
            if (item?.DesignationId) {
              map[item.DesignationId] = item.DesignationName;
            }
          });
        });
        if (isMounted) {
          setDesignationMap(map);
        }
      } catch (err) {
        console.warn("Could not load designations mapping:", err);
      }
    };

    fetchDesignationsList();
    return () => {
      isMounted = false;
    };
  }, [effectiveDepartmentId]);

  // Trigger reload when internal fetch is needed
  const fetchDutyRoster = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (propEmployees && propEmployees.length > 0) {
      return;
    }

    let isMounted = true;

    const loadDutyRoster = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDutyRosterByFiltersApi({
          CompanyId: effectiveCompanyId,
          BranchIds: effectiveBranchId,
          DepartmentIds: effectiveDepartmentId,
          FromDate: effectiveFromDate,
          ToDate: effectiveToDate,
        });

        if (!isMounted) return;

        console.log("RosterTable GetDutyRosterByFilters response:", response);

        let list = [];
        if (Array.isArray(response?.data)) {
          list = response.data;
        } else if (Array.isArray(response)) {
          list = response;
        }

        setFetchedEmployees(list);
        if (typeof onDataLoaded === "function") {
          onDataLoaded({
            rawData: list,
            departmentId: effectiveDepartmentId,
          });
        }
      } catch (err) {
        if (!isMounted) return;
        console.error("RosterTable API fetch error:", err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load duty roster."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDutyRoster();
    return () => {
      isMounted = false;
    };
  }, [
    propEmployees,
    effectiveCompanyId,
    effectiveBranchId,
    effectiveDepartmentId,
    effectiveFromDate,
    effectiveToDate,
    onDataLoaded,
    reloadKey,
  ]);

  // Handle double-click on a day duty cell - First verify master password!
  const handleCellDoubleClick = (employee, day, record) => {
    if (!record || !record.DutyRosterDetailId) {
      toast.info(
        `No roster record found for ${employee?.EmployeeName || "this employee"} on ${
          day?.fullDate || `day ${day?.date}`
        }. Shifts can only be updated for scheduled dates.`
      );
      return;
    }

    setPendingCellData({
      employee,
      day,
      record,
    });
    setVerifyPasswordModalOpen(true);
  };

  const handlePasswordVerified = () => {
    setVerifyPasswordModalOpen(false);
    setSelectedCellData(pendingCellData);
    setShiftModalOpen(true);
  };

  const handleVerifyPasswordClose = () => {
    setVerifyPasswordModalOpen(false);
    setPendingCellData(null);
  };

  const handleShiftUpdated = () => {
    if (typeof onRosterUpdated === "function") {
      onRosterUpdated();
    }
    fetchDutyRoster();
  };

  // Determine active employees array
  const rawList =
    propEmployees && propEmployees.length > 0
      ? propEmployees
      : fetchedEmployees;

  // Transform raw data into structured employee rows
  const employees = useMemo(() => {
    return transformRosterData(rawList, designationMap);
  }, [rawList, designationMap]);

  // Generate date columns for all days of the calendar month
  const days = useMemo(() => {
    return getMonthCalendarDays(
      effectiveYear,
      effectiveMonth,
      effectiveFromDate
    );
  }, [effectiveYear, effectiveMonth, effectiveFromDate]);

  // Group employees by department
  const departments = useMemo(() => {
    const departmentMap = new Map();

    employees.forEach((employee) => {
      const deptId =
        employee.DepartmentId ?? employee.DepartmentName ?? "unknown";

      if (!departmentMap.has(deptId)) {
        departmentMap.set(deptId, {
          departmentId: deptId,
          departmentName: employee.DepartmentName || "Department",
          employees: [],
        });
      }

      departmentMap.get(deptId).employees.push(employee);
    });

    return Array.from(departmentMap.values());
  }, [employees]);

  const selectedKeySet = useMemo(
    () => new Set(selectedEmployeeKeys),
    [selectedEmployeeKeys]
  );

  const visibleEmployeeKeys = useMemo(
    () =>
      employees
        .map((emp) => String(emp?.EmployeeId ?? emp?.EmployeeCode ?? "").trim())
        .filter(Boolean),
    [employees]
  );

  const allVisibleSelected =
    visibleEmployeeKeys.length > 0 &&
    visibleEmployeeKeys.every((key) => selectedKeySet.has(key));

  const totalColumns = (bulkMode ? 5 : 4) + days.length + 1;

  if (loading) {
    return (
      <div
        className="py-12 text-center text-sm text-slate-600 bg-white rounded border border-slate-200"
        role="status"
      >
        <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[#063b67] border-t-transparent mr-2 align-middle"></div>
        <span>Loading duty roster data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="py-8 text-center text-sm text-red-600 bg-red-50 rounded border border-red-200"
      >
        {error}
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-slate-500 bg-white rounded border border-slate-200">
        No duty roster records found for the selected department and dates.
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[1100px] table-fixed border-collapse">
        <thead>
          <tr className="bg-[#063b67] text-white">
            {bulkMode && (
              <th
                rowSpan={2}
                className="w-[34px] border border-[#9db3c4] px-1 py-2 text-center"
              >
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={() =>
                    onToggleSelectAllVisible?.(
                      visibleEmployeeKeys,
                      !allVisibleSelected
                    )
                  }
                  title={
                    allVisibleSelected
                      ? "Deselect visible employees"
                      : "Select all visible employees"
                  }
                  aria-label="Select all visible employees"
                  className="h-3.5 w-3.5 accent-white cursor-pointer align-middle"
                />
              </th>
            )}

            <th
              rowSpan={2}
              className="w-[40px] border border-[#9db3c4] px-1 py-2 text-center text-[9px]"
            >
              S.No.
            </th>

            <th
              rowSpan={2}
              className="w-[145px] border border-[#9db3c4] px-1 py-2 text-center text-[9px]"
            >
              Employee Name
            </th>

            <th
              rowSpan={2}
              className="w-[95px] border border-[#9db3c4] px-1 py-2 text-center text-[9px]"
            >
              Employee ID
            </th>

            <th
              rowSpan={2}
              className="w-[125px] border border-[#9db3c4] px-1 py-2 text-center text-[9px]"
            >
              Designation
            </th>

            <th
              colSpan={days.length}
              className="border border-[#9db3c4] px-1 py-1 text-center text-[10px]"
            >
              Date ({days[0]?.date ?? 1} - {days[days.length - 1]?.date ?? days.length})
            </th>

            <th
              rowSpan={2}
              className="w-[55px] border border-[#9db3c4] px-1 py-2 text-center text-[9px]"
            >
              Total Days
            </th>
          </tr>

          <tr className="bg-white">
            {days.map((day) => (
              <th
                key={day.fullDate || day.date}
                className="w-[25px] min-w-[25px] border border-[#9db3c4] px-0 py-1 text-center text-[8px] font-bold"
              >
                <div>{day.date}</div>
                <div className="font-normal">{day.day}</div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {departments.map((department, index) => (
            <DepartmentSection
              key={department.departmentId}
              department={department}
              departmentNumber={index + 1}
              days={days}
              totalColumns={totalColumns}
              onCellDoubleClick={handleCellDoubleClick}
              bulkMode={bulkMode}
              selectedKeySet={selectedKeySet}
              onToggleEmployee={onToggleEmployee}
            />
          ))}
        </tbody>
      </table>

      {/* Verify Master Password Modal before opening Shift Update */}
      <VerifyMasterPasswordModal
        isOpen={verifyPasswordModalOpen}
        onClose={handleVerifyPasswordClose}
        onSuccess={handlePasswordVerified}
        cellData={pendingCellData}
        employeeId={
          pendingCellData?.employee?.EmployeeId ||
          pendingCellData?.record?.EmployeeId ||
          user?.EmployeeId ||
          0
        }
      />

      {/* Update Duty Roster Shift Modal */}
      <UpdateRosterShiftModal
        isOpen={shiftModalOpen}
        onClose={() => setShiftModalOpen(false)}
        cellData={selectedCellData}
        onSuccess={handleShiftUpdated}
      />
    </div>
  );
};

export default RosterTable;
