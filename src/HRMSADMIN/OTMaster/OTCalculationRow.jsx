import { useEffect, useRef, useState } from "react";
import { MoreVertical, Check, Clock } from "lucide-react";
import { getProfileImage } from "../../utils/imgeUtils";
import { useAuth } from "../../../hook/AuthContext";
import { formatDate, formatDateTime, formatTime } from "../../utils/dateUtils";
import { updateOtStatusApi } from "../../../Api/hrms";
import { toast } from "react-toastify";

const STATUS_OPTIONS = [
  {
    label: "Approved",
    value: "Approved",
    icon: Check,
    color: "text-green-600",
  },
  {
    label: "Pending",
    value: "Pending",
    icon: Clock,
    color: "text-amber-600",
  },
];

// Badge color based on status
const getStatusClasses = (status) => {
  switch (status) {
    case "Approved":
      return "bg-green-100 text-green-700";
    case "Pending":
    default:
      return "bg-amber-100 text-amber-700";
  }
};

const OTCalculationRow = ({ employee, serialNumber, onStatusChange }) => {
  const { globalSearch, user, refreshApp } = useAuth();

  const [open, setOpen] = useState(false);
  const [isHighlighted, setIsHighlighted] = useState(false);
  const dropdownRef = useRef(null);
  const rowRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Auto-scroll and highlight focused row after status update
  useEffect(() => {
    const lastId = sessionStorage.getItem("lastUpdatedAttendanceId");
    if (
      lastId &&
      (String(employee?.AttendanceId) === String(lastId) ||
        String(employee?.EmployeeId) === String(lastId))
    ) {
      if (rowRef.current) {
        rowRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
        setIsHighlighted(true);
        const timer = setTimeout(() => {
          setIsHighlighted(false);
          sessionStorage.removeItem("lastUpdatedAttendanceId");
        }, 2500);
        return () => clearTimeout(timer);
      }
    }
  }, [employee]);

  // ---------- GLOBAL SEARCH FILTER ----------
  if (globalSearch?.trim()) {
    const term = globalSearch.toLowerCase().trim();

    const matches =
      employee?.EmployeeCode?.toLowerCase().includes(term) ||
      employee?.EmployeeName?.toLowerCase().includes(term) ||
      employee?.DepartmentName?.toLowerCase().includes(term) ||
      employee?.AttendanceDate?.toLowerCase().includes(term) ||
      employee?.DayName?.toLowerCase().includes(term) ||
      employee?.InTime?.toLowerCase().includes(term) ||
      employee?.OutTime?.toLowerCase().includes(term) ||
      employee?.OTApproved?.toLowerCase().includes(term) ||
      String(employee?.OTHours ?? "").toLowerCase().includes(term) ||
      String(employee?.OTRate ?? "").toLowerCase().includes(term) ||
      String(employee?.OTAmount ?? "").toLowerCase().includes(term);

    if (!matches) return null;
  }
  // ---------- END FILTER ----------

  const upadateOtstatus = async (AttendanceId, status) => {
    const payload = {
      attendanceId: AttendanceId,
      otApproved: status,
      modifiedBy: user?.UserId,
    };
    const targetId = AttendanceId || employee?.EmployeeId;
    if (targetId) {
      sessionStorage.setItem("lastUpdatedAttendanceId", String(targetId));
    }
    const response = await updateOtStatusApi(payload);
    if (response?.status === 1) {
      toast.success(response?.message || "OT status updated successfully");
      setOpen(false);
      refreshApp();
    }
    if (response?.status === 0) {
      toast.error(response?.message || "OT status not updated");
      setOpen(false);
      refreshApp();
    }
    console.log("response:", response);
  };

  const handleSelectStatus = (newStatus) => {
    setOpen(false);
    if (newStatus === employee.OTApproved) return; // no change
    console.log("employee:", employee);
    console.log("newStatus:", newStatus);
    upadateOtstatus(employee?.AttendanceId, newStatus);
  };

  return (
    <tr
      ref={rowRef}
      className={`border-b border-slate-100 text-xs text-slate-700 hover:bg-slate-50 transition-colors duration-500 ${
        isHighlighted
          ? "bg-amber-100/80 font-semibold ring-2 ring-amber-400"
          : ""
      }`}
    >
      {/* Checkbox */}
      <td className="px-3 py-2.5">
        <input type="checkbox" className="h-3.5 w-3.5 accent-[#042e41]" />
      </td>

      {/* S.No / Avatar */}
      <td className="px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="font-medium text-slate-500 min-w-[14px]">{serialNumber}</span>
          {employee?.ProfileImageBase64 ? (
            <img
              className="h-7 w-7 rounded-full object-cover"
              src={getProfileImage(employee.ProfileImageBase64)}
              alt=""
            />
          ) : (
            <div className="h-7 w-7 rounded-full bg-[#042e41] flex items-center justify-center">
              <span className="text-white text-[10px] font-semibold">
                {employee?.EmployeeName?.charAt(0).toUpperCase() || "E"}
              </span>
            </div>
          )}
        </div>
      </td>

      {/* Employee Name + Code */}
      <td className="px-3 py-2.5 font-medium text-slate-800">
        <div className="flex flex-col">
          <span>{employee.EmployeeName}</span>
          <span className="text-slate-500">{employee.EmployeeCode}</span>
        </div>
      </td>

      {/* Department */}
      <td className="px-3 py-2.5">{employee.DepartmentName}</td>

      {/* Date */}
      <td className="px-3 py-2.5 whitespace-nowrap">
        {formatDate(employee.AttendanceDate)}
      </td>

      {/* Day */}
      <td className="px-3 py-2.5">{employee.DayName}</td>

      {/* In Time */}
      <td className="px-3 py-2.5 whitespace-nowrap">
        {formatTime(employee.InTime)}
      </td>

      {/* Out Time */}
      <td className="px-3 py-2.5 whitespace-nowrap">
        {formatTime(employee.OutTime)}
      </td>

      {/* OT Hours */}
      <td className="px-3 py-2.5 font-semibold text-[#042e41]">
        {employee.OTHours}
      </td>

      {/* OT Rate */}
      <td className="px-3 py-2.5">{employee.OTRate}x</td>

      {/* OT Amount */}
      <td className="px-3 py-2.5 font-semibold text-slate-800">
        {employee?.OTAmount ?? "000.00"} INR
      </td>

      {/* Status (clickable dropdown) */}
      <td className="px-3 py-2.5">
        <div ref={dropdownRef} className="relative inline-block">
          <button
            type="button"
            onClick={() => setOpen((p) => !p)}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium transition hover:opacity-90 ${getStatusClasses(
              employee.OTApproved
            )}`}
          >
            {employee.OTApproved || "Pending"}
            <svg
              className={`h-2.5 w-2.5 transition-transform ${
                open ? "rotate-180" : ""
              }`}
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M5.23 7.21a.75.75 0 011.06.02L10 11.06l3.71-3.83a.75.75 0 111.08 1.04l-4.25 4.39a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          {open && (
            <div className="absolute right-0 z-20 mt-1 w-28 rounded-md border border-slate-200 bg-white py-1 shadow-lg">
              {STATUS_OPTIONS.map(({ label, value, icon: Icon, color }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleSelectStatus(value)}
                  className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-[11px] hover:bg-slate-50 ${
                    employee.OTApproved === value
                      ? "font-semibold text-[#042e41]"
                      : "text-slate-700"
                  }`}
                >
                  <Icon className={`h-3 w-3 ${color}`} />
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </td>
    </tr>
  );
};

export default OTCalculationRow;