import React, { useEffect, useState } from "react";
import Modal from "../../../components/Modal";
import { getAllShifts, updateDutyRosterShiftApi } from "../../../../Api/hrms";
import { useAuth } from "../../../../hook/AuthContext";
import { toast } from "react-toastify";
import { FiClock, FiCalendar, FiUser, FiCheckCircle } from "react-icons/fi";

// Format 24-hr time "09:00:00" to "09:00 AM"
const formatTime = (timeStr) => {
  if (!timeStr) return "";
  const parts = String(timeStr).split(":");
  if (parts.length >= 2) {
    let hours = parseInt(parts[0], 10);
    const mins = parts[1];
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    return `${String(hours).padStart(2, "0")}:${mins} ${ampm}`;
  }
  return timeStr;
};

// Format date "2026-11-04T00:00:00" to "04 Nov 2026"
const formatDateDisplay = (dateStr) => {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        weekday: "short",
      });
    }
  } catch {
    // fallback
  }
  return String(dateStr).split("T")[0];
};

const UpdateRosterShiftModal = ({
  isOpen,
  onClose,
  cellData,
  onSuccess,
}) => {
  const { user } = useAuth();
  const [shifts, setShifts] = useState([]);
  const [loadingShifts, setLoadingShifts] = useState(false);
  const [selectedShiftId, setSelectedShiftId] = useState("");
  const [updating, setUpdating] = useState(false);

  // Extract cellData details
  const employee = cellData?.employee || {};
  const record = cellData?.record || {};
  const day = cellData?.day || {};

  const dutyRosterDetailId = record?.DutyRosterDetailId;
  const currentShiftId = record?.ShiftId;
  const attendanceDate = record?.AttendanceDate || day?.fullDate;

  // Load all available shifts from Company/get-all-shift
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    const fetchShifts = async () => {
      try {
        setLoadingShifts(true);
        const res = await getAllShifts();
        const list = Array.isArray(res)
          ? res
          : Array.isArray(res?.data)
          ? res.data
          : [];
        if (isMounted) {
          setShifts(list);
          // Default selection to current shift if present
          if (currentShiftId) {
            setSelectedShiftId(String(currentShiftId));
          } else if (list.length > 0) {
            setSelectedShiftId(String(list[0].ShiftId));
          }
        }
      } catch (err) {
        console.error("Error loading shifts in UpdateRosterShiftModal:", err);
        toast.error("Failed to load shift options.");
      } finally {
        if (isMounted) {
          setLoadingShifts(false);
        }
      }
    };

    fetchShifts();

    return () => {
      isMounted = false;
    };
  }, [isOpen, currentShiftId]);

  // Selected shift object details
  const selectedShift = shifts.find(
    (s) => String(s.ShiftId) === String(selectedShiftId)
  );

  const handleSubmit = async (e) => {
    e?.preventDefault();

    if (!dutyRosterDetailId) {
      toast.error("Duty Roster Detail ID is missing.");
      return;
    }

    if (!selectedShiftId) {
      toast.error("Please select a shift.");
      return;
    }

    // modifiedBy: logged-in user UserId or EmployeeId
    const modifiedBy =
      user?.UserId ?? user?.userId ?? user?.EmployeeId ?? 1;

    const payload = {
      dutyRosterDetailId: Number(dutyRosterDetailId),
      shiftId: Number(selectedShiftId),
      modifiedBy: Number(modifiedBy),
    };

    try {
      setUpdating(true);
      console.log("Calling updateDutyRosterShiftApi payload:", payload);

      const response = await updateDutyRosterShiftApi(payload);
      console.log("updateDutyRosterShiftApi response:", response);

      const isOk =
        response?.status === 1 ||
        response?.status === "1" ||
        response?.Status === 1 ||
        response?.Status === "1";

      if (isOk) {
        toast.success(
          response?.message ||
            response?.Message ||
            "Duty roster shift updated successfully."
        );
        if (typeof onSuccess === "function") {
          onSuccess(response?.data);
        }
        onClose();
      } else {
        toast.error(
          response?.message ||
            response?.Message ||
            "Failed to update duty roster shift."
        );
      }
    } catch (err) {
      console.error("updateDutyRosterShiftApi error:", err);
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.Message ||
          err?.message ||
          "Failed to update duty roster shift."
      );
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Update Duty Roster Shift"
      subtitle={`Duty Roster Detail #${dutyRosterDetailId || ""}`}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5">
        {/* Employee & Date Summary Header */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-slate-800">
              <span className="w-8 h-8 rounded-full bg-[#042E41] !text-white flex items-center justify-center text-xs font-bold">
                <FiUser size={14} />
              </span>
              <div>
                <p className="font-bold text-sm text-slate-800">
                  {employee?.EmployeeName || "Employee"}
                </p>
                <p className="text-xs text-slate-500">
                  Code: <strong className="text-slate-700">{employee?.EmployeeCode || "—"}</strong>
                  {employee?.DesignationName && (
                    <span> • {employee.DesignationName}</span>
                  )}
                  {employee?.DepartmentName && (
                    <span> ({employee.DepartmentName})</span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[#042E41] font-semibold bg-sky-100/70 px-2.5 py-1 rounded-md border border-sky-200">
              <FiCalendar size={13} />
              <span>{formatDateDisplay(attendanceDate)}</span>
            </div>
          </div>

          {/* Current Shift Badge */}
          {record?.ShiftName && (
            <div className="pt-2 border-t border-slate-200/80 flex items-center gap-2 text-xs text-slate-600">
              <span className="text-slate-400">Current Assigned Shift:</span>
              <span className="font-semibold text-slate-800 capitalize bg-white px-2 py-0.5 rounded border border-slate-200">
                {record.ShiftName}
                {record.StartTime && record.EndTime && (
                  <span className="text-slate-500 font-normal ml-1">
                    ({formatTime(record.StartTime)} - {formatTime(record.EndTime)})
                  </span>
                )}
              </span>
            </div>
          )}
        </div>

        {/* Shift Selection Field */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Select New Shift <span className="text-red-500">*</span>
          </label>

          {loadingShifts ? (
            <div className="py-3 text-center text-xs text-slate-500 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-[#042E41] border-t-transparent rounded-full animate-spin"></div>
              <span>Loading shifts...</span>
            </div>
          ) : (
            <select
              value={selectedShiftId}
              onChange={(e) => setSelectedShiftId(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#042E41] transition"
              required
            >
              <option value="" disabled>
                -- Select Shift --
              </option>
              {shifts.map((shift) => (
                <option key={shift.ShiftId} value={shift.ShiftId}>
                  {shift.ShiftName} ({formatTime(shift.StartTime)} - {formatTime(shift.EndTime)}) • {shift.WorkingHours} hrs
                  {shift.IsNightShift ? " [Night Shift]" : ""}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Selected Shift Details Preview Card */}
        {selectedShift && (
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg p-3 text-xs text-emerald-900 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-emerald-800">
              <FiCheckCircle size={14} className="text-emerald-600" />
              <span>Shift Details: {selectedShift.ShiftName}</span>
              {selectedShift.ShiftCode && (
                <span className="ml-1 text-[10px] font-normal px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800">
                  {selectedShift.ShiftCode}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-slate-700">
              <div>
                <span className="text-slate-400 block text-[10px]">Timing</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1">
                  <FiClock size={11} className="text-slate-500" />
                  {formatTime(selectedShift.StartTime)} – {formatTime(selectedShift.EndTime)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Working Hours</span>
                <span className="font-semibold text-slate-800">
                  {selectedShift.WorkingHours} Hours
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Grace Time</span>
                <span className="font-semibold text-slate-800">
                  {selectedShift.GraceTimeInMinutes ?? 0} mins
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={updating}
            className="cancelButton px-4 py-2 mt-1"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={updating || loadingShifts || !selectedShiftId}
            className="px-5 addButton py-2"
          >
            {updating && (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            <span>{updating ? "Updating Shift..." : "Update Shift"}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default UpdateRosterShiftModal;
