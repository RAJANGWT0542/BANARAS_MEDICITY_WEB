import {
  Plus,
  Upload,
  Download,
  Users,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import OTCalculationTable from "./OTCalculationTable";
import { getAllOTEmployeesApi } from "../../../Api/hrms";
import { useEffect, useState } from "react";
import { useAuth } from "../../../hook/AuthContext";

const EmployeeOTCalculation = ({ filters }) => {
  const { refreshKey } = useAuth();
  const [otEmployeesData, setOTEmployeesData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Pagination state
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const fromDate = filters?.fromDate || "2026-09-01";
  const toDate = filters?.toDate || "2026-09-30";

  // Reset page number on date change
  useEffect(() => {
    setPageNumber(1);
  }, [fromDate, toDate]);

  useEffect(() => {
    if (fromDate && toDate) {
      getOTEmployeesData();
    }
  }, [refreshKey, fromDate, toDate, pageNumber, pageSize]);

  const getOTEmployeesData = async () => {
    try {
      setLoading(true);
      const response = await getAllOTEmployeesApi(
        fromDate,
        toDate,
        filters?.employeeId || null,
        pageNumber,
        pageSize
      );
      console.log("ot employees:", response);
      const data = response?.data || [];
      setOTEmployeesData(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log("ot employees error:", error);
      setOTEmployeesData([]);
    } finally {
      setLoading(false);
    }
  };

  // Local filtering based on Department, Employee Search, OT Type
  const filteredEmployeesData = otEmployeesData.filter((emp) => {
    // 1. Department filter
    if (
      filters?.department &&
      filters.department !== "All Departments" &&
      filters.department !== "All"
    ) {
      if (emp.DepartmentName !== filters.department) {
        return false;
      }
    }

    // 2. Employee search filter
    if (filters?.employeeSearch?.trim()) {
      const term = filters.employeeSearch.toLowerCase().trim();
      const matchName = emp.EmployeeName?.toLowerCase().includes(term);
      const matchCode = emp.EmployeeCode?.toLowerCase().includes(term);
      if (!matchName && !matchCode) return false;
    }

    // 3. OT Type filter
    if (filters?.otType && filters.otType !== "All") {
      const dayName = emp.DayName || "";
      const isWeekend = dayName === "Saturday" || dayName === "Sunday";
      const isHoliday =
        emp.AttendanceStatus === "Holiday" ||
        emp.WorkMode === "Holiday" ||
        (emp.OTRate && emp.OTRate >= 2.0);

      if (filters.otType === "Weekday" && (isWeekend || isHoliday)) {
        return false;
      }
      if (filters.otType === "Weekend" && !isWeekend) {
        return false;
      }
      if (filters.otType === "Holiday" && !isHoliday) {
        return false;
      }
    }

    return true;
  });

  // Calculate unique employee count (no duplicates)
  const uniqueEmployeeCount = new Set(
    filteredEmployeesData.map((emp) => emp.EmployeeId)
  ).size;

  return (
    <div className="mt-3 rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Section Header */}
      <div className="flex flex-col gap-3 border-b border-slate-200 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
        {/* Title */}
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#042e41]/10">
            <Users className="h-4 w-4 text-[#042e41]" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#042e41]">
              Employee OT Calculation
            </h2>

            <p className="text-[11px] text-slate-500">
              Calculate overtime hours and payable amount ({uniqueEmployeeCount} Employees • {filteredEmployeesData.length} Records)
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-green-700 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add OT Entry
          </button>

          <button
            type="button"
            className="flex items-center gap-1.5 rounded-md bg-[#042e41] px-3 py-1.5 text-xs font-medium !text-white transition hover:bg-[#063c53] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            Import from Attendance
          </button>

          <button
            type="button"
            className="flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="p-3">
        {loading ? (
          <div className="py-8 text-center text-xs text-slate-500">
            Loading OT Data...
          </div>
        ) : (
          <OTCalculationTable employees={filteredEmployeesData} />
        )}
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 bg-slate-50/50 rounded-b-lg">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span>Rows per page:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPageNumber(1);
            }}
            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs outline-none focus:border-[#042e41]"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-600">
            Page <span className="font-semibold text-slate-800">{pageNumber}</span>
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={pageNumber === 1 || loading}
              onClick={() => setPageNumber((prev) => Math.max(1, prev - 1))}
              className="flex items-center justify-center rounded-md border border-slate-300 bg-white p-1.5 text-xs text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
              title="Previous Page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              disabled={otEmployeesData.length < pageSize || loading}
              onClick={() => setPageNumber((prev) => prev + 1)}
              className="flex items-center justify-center rounded-md border border-slate-300 bg-white p-1.5 text-xs text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
              title="Next Page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeOTCalculation;