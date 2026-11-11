import {
  Calculator,
  ChevronDown,
  RotateCcw,
  Search,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getAllEmployeeListApi, getAllOTEmployeesApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";
import OTCalculationTable from "./OTCalculationTable";
import { formatDate, formatTime } from "../../utils/dateUtils";

const OTSingleEmployee = () => {
  const { user, refreshKey, selectedDepartmentIds, assignedDepartmentIds, assignedDeptsLoaded } = useAuth();

  // Helper to format Date as YYYY-MM-DD
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const [fromDate, setFromDate] = useState(getTodayDate());
  const [toDate, setToDate] = useState(getTodayDate());
  const [employeeId, setEmployeeId] = useState("");
  const [employeeList, setEmployeeList] = useState([]);
  const [otData, setOtData] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [loadingOt, setLoadingOt] = useState(false);

  const isAdmin = String(user?.RoleName || '').trim().toLowerCase() === 'admin';
  const effectiveDepartmentIds =
    selectedDepartmentIds || (isAdmin ? assignedDepartmentIds : null) || null;

  const payload = {
    companyId: user?.CompanyId,
    branchIds: String(user?.BranchId),
    departmentIds: effectiveDepartmentIds,
    roleName: user?.RoleName || null,
  };

  useEffect(() => {
    if (!user?.CompanyId || !user?.BranchId) return;
    if (isAdmin && !assignedDeptsLoaded) return;
    getAllEmployeeList();
  }, [user?.CompanyId, user?.BranchId, effectiveDepartmentIds, isAdmin, assignedDeptsLoaded]);

  useEffect(() => {
    if (employeeId) {
      getOTSingleEmployeeData(fromDate, toDate, employeeId);
    } else {
      setOtData([]);
      setSelectedRecord(null);
    }
  }, [refreshKey, employeeId, fromDate, toDate]);

  const getAllEmployeeList = async () => {
    try {
      setLoadingEmployees(true);
      const response = await getAllEmployeeListApi(payload);
      console.log("response List:", response);
      const list = response?.data || response || [];
      setEmployeeList(Array.isArray(list) ? list : []);
    } catch (error) {
      console.log("error:", error);
    } finally {
      setLoadingEmployees(false);
    }
  };

  const getOTSingleEmployeeData = async (
    fDate = fromDate,
    tDate = toDate,
    empId = employeeId
  ) => {
    if (!empId) return;
    try {
      setLoadingOt(true);
      const response = await getAllOTEmployeesApi(fDate, tDate, empId);
      console.log("response:", response);
      console.log("payload:", payload);
      const data = response?.data || [];
      const records = Array.isArray(data) ? data : [];
      setOtData(records);
      if (records.length > 0) {
        setSelectedRecord(records[0]);
      } else {
        setSelectedRecord(null);
      }
    } catch (error) {
      console.log("error:", error);
      setOtData([]);
      setSelectedRecord(null);
    } finally {
      setLoadingOt(false);
    }
  };

  const handleEmployeeChange = (e) => {
    const val = e.target.value;
    setEmployeeId(val);
  };

  const handleFromDateChange = (e) => {
    const val = e.target.value;
    setFromDate(val);
    setToDate(val);
  };

  const handleSearch = () => {
    if (employeeId) {
      getOTSingleEmployeeData(fromDate, toDate, employeeId);
    }
  };

  const handleReset = () => {
    const today = getTodayDate();
    setFromDate(today);
    setToDate(today);
    setEmployeeId("");
    setOtData([]);
    setSelectedRecord(null);
  };

  // Find currently selected employee object for metadata display
  const currentEmployee = employeeList.find(
    (emp) => String(emp.EmployeeId) === String(employeeId)
  );

  return (
    <div className="h-full flex flex-col gap-4">
      {/* ================= CARD / FILTERS ================= */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#042e41]/10">
              <Calculator className="h-4 w-4 text-[#042e41]" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#042e41]">
                OT Calculation (Single Employee)
              </h2>
              <p className="text-[11px] text-slate-500">
                Select an employee and date range to view and calculate overtime
              </p>
            </div>
          </div>
        </div>

        {/* ================= SELECTION FORM ================= */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Employee Dropdown */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Select Employee <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                value={employeeId}
                onChange={handleEmployeeChange}
                disabled={loadingEmployees}
                className="h-9 w-full appearance-none rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41] disabled:bg-slate-100"
              >
                <option value="">
                  {loadingEmployees ? "Loading Employees..." : "-- Select Employee --"}
                </option>
                {employeeList.map((emp) => (
                  <option key={emp.EmployeeId} value={emp.EmployeeId}>
                    {emp.EmployeeName} ({emp.EmployeeCode})
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {/* From Date */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              From Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={handleFromDateChange}
              className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />
          </div>

          {/* To Date */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              To Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />
          </div>

          {/* Search Button */}
          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={handleSearch}
              disabled={!employeeId || loadingOt}
              className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[#042e41] px-4 text-xs font-medium whitespace-nowrap !text-white transition hover:bg-[#063c53] disabled:opacity-50"
            >
              <Search className="h-3.5 w-3.5" />
              {loadingOt ? "Fetching..." : "Fetch OT Data"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex h-9 items-center justify-center rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              title="Reset Filters"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Selected Employee Info Banner */}
        {currentEmployee && (
          <div className="mt-3 flex flex-wrap items-center gap-4 rounded-md bg-slate-50 p-2.5 text-xs border border-slate-200">
            <div className="flex items-center gap-1.5 font-medium text-slate-800">
              <User className="h-3.5 w-3.5 text-[#042e41]" />
              <span>{currentEmployee.EmployeeName}</span>
              <span className="text-slate-500">({currentEmployee.EmployeeCode})</span>
            </div>
            {currentEmployee.DepartmentName && (
              <div className="text-slate-600">
                <span className="text-slate-400">Department: </span>
                {currentEmployee.DepartmentName}
              </div>
            )}
            {currentEmployee.DesignationName && (
              <div className="text-slate-600">
                <span className="text-slate-400">Designation: </span>
                {currentEmployee.DesignationName}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ================= DETAILS FORM & SUMMARY ================= */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="mb-3 text-xs font-semibold text-slate-700 uppercase tracking-wider">
          Overtime Record Details
        </h3>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* Attendance Date */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Attendance Date
            </label>
            <input
              type="text"
              value={
                selectedRecord?.AttendanceDate
                  ? `${formatDate(selectedRecord.AttendanceDate)} (${selectedRecord.DayName || ""})`
                  : "N/A"
              }
              readOnly
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 outline-none"
            />
          </div>

          {/* In Time */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              In Time
            </label>
            <input
              type="text"
              value={formatTime(selectedRecord?.InTime) || "N/A"}
              readOnly
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 outline-none"
            />
          </div>

          {/* Out Time */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Out Time
            </label>
            <input
              type="text"
              value={formatTime(selectedRecord?.OutTime) || "N/A"}
              readOnly
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 outline-none"
            />
          </div>

          {/* Total Hours */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Total Hours
            </label>
            <input
              type="text"
              value={selectedRecord?.TotalHours ?? "0.00"}
              readOnly
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 text-xs font-medium text-slate-600 outline-none"
            />
          </div>

          {/* Working Hours */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Working Hours
            </label>
            <input
              type="text"
              value={selectedRecord?.NormalWorkingHours ?? "0.00"}
              readOnly
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 text-xs font-medium text-slate-600 outline-none"
            />
          </div>

          {/* OT Hours */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              OT Hours
            </label>
            <input
              type="text"
              value={selectedRecord?.OTHours ?? "0.00"}
              readOnly
              className="h-9 w-full rounded-md border border-[#042e41]/20 bg-[#042e41]/5 px-2.5 text-xs font-semibold text-[#042e41] outline-none"
            />
          </div>

          {/* Hourly Rate */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Hourly Rate (₹)
            </label>
            <input
              type="text"
              value={selectedRecord?.HourlyRate ?? "0.00"}
              readOnly
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 text-xs font-medium text-slate-600 outline-none"
            />
          </div>

          {/* OT Rate */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              OT Rate
            </label>
            <input
              type="text"
              value={
                selectedRecord?.OTRate
                  ? `${selectedRecord.OTRate}x`
                  : "1.5x"
              }
              readOnly
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 text-xs font-medium text-slate-600 outline-none"
            />
          </div>

          {/* OT Amount */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              OT Amount (₹)
            </label>
            <input
              type="text"
              value={selectedRecord?.OTAmount ?? "0.00"}
              readOnly
              className="h-9 w-full rounded-md border border-green-200 bg-green-50 px-2.5 text-xs font-bold text-green-700 outline-none"
            />
          </div>

          {/* OT Status */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Approval Status
            </label>
            <input
              type="text"
              value={selectedRecord?.OTApproved ?? "N/A"}
              readOnly
              className={`h-9 w-full rounded-md border px-2.5 text-xs font-semibold outline-none ${
                selectedRecord?.OTApproved === "Approved"
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-amber-200 bg-amber-50 text-amber-700"
              }`}
            />
          </div>
        </div>
      </div>

      {/* ================= BUTTONS OUTSIDE CARD ================= */}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">

        {/* Calculate */}
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-md bg-[#042e41] px-4 py-2 text-xs font-medium !text-white transition hover:bg-[#063c53]"
        >
          <Calculator className="h-3.5 w-3.5" />
          Calculate OT
        </button>

        {!employeeId ? (
          <div className="py-8 text-center text-xs text-slate-500">
            Please select an employee to view overtime records.
          </div>
        ) : loadingOt ? (
          <div className="py-8 text-center text-xs text-slate-500">
            Loading overtime records...
          </div>
        ) : otData.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No overtime records found for the selected employee in this date range.
          </div>
        ) : (
          <OTCalculationTable employees={otData} />
        )}
      </div>
    </div>
  );
};

export default OTSingleEmployee;