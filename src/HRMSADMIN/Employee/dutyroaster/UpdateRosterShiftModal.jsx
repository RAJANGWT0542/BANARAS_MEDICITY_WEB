import { useEffect, useMemo, useState } from "react";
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

// Normalize date string to "YYYY-MM-DD"
const formatIsoDate = (dateStr) => {
  if (!dateStr) return "";
  return String(dateStr).split("T")[0].trim();
};

// Format date "2026-11-04T00:00:00" to "04 Nov 2026, Wed"
const formatDateDisplay = (dateStr) => {
  const iso = formatIsoDate(dateStr);
  if (!iso) return "";
  try {
    const parts = iso.split("-");
    const d =
      parts.length === 3
        ? new Date(
            parseInt(parts[0], 10),
            parseInt(parts[1], 10) - 1,
            parseInt(parts[2], 10)
          )
        : new Date(iso);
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
  return iso;
};

// Format date compactly for date checkbox cards ("11 Nov (Wed)")
const formatDateShort = (dateStr) => {
  const iso = formatIsoDate(dateStr);
  if (!iso) return "";
  try {
    const parts = iso.split("-");
    if (parts.length === 3) {
      const d = new Date(
        parseInt(parts[0], 10),
        parseInt(parts[1], 10) - 1,
        parseInt(parts[2], 10)
      );
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          weekday: "short",
        });
      }
    }
  } catch {
    // fallback
  }
  return iso;
};

const UpdateRosterShiftModal = ({
  isOpen,
  onClose,
  cellData = null,
  bulkEmployees = null,
  onSuccess,
}) => {
  const { user } = useAuth();
  const [shifts, setShifts] = useState([]);
  const [loadingShifts, setLoadingShifts] = useState(false);
  const [selectedShiftId, setSelectedShiftId] = useState("");
  const [updating, setUpdating] = useState(false);
  const [customSelection, setCustomSelection] = useState(null);
  const [customRange, setCustomRange] = useState(null);

  const isBulkMode = Array.isArray(bulkEmployees) && bulkEmployees.length > 0;

  // Extract single-cell details
  const employee = useMemo(() => cellData?.employee || {}, [cellData]);
  const record = useMemo(() => cellData?.record || {}, [cellData]);
  const day = useMemo(() => cellData?.day || {}, [cellData]);

  const dutyRosterDetailId = record?.DutyRosterDetailId;
  const currentShiftId = isBulkMode ? undefined : record?.ShiftId;
  const attendanceDate = record?.AttendanceDate || day?.fullDate;
  const clickedIsoDate = formatIsoDate(attendanceDate);

  const sessionKey = useMemo(() => {
    if (isBulkMode) {
      const empIdsKey = bulkEmployees
        .map((e) => String(e?.key ?? e?.EmployeeId ?? e?.EmployeeCode ?? ""))
        .filter(Boolean)
        .sort()
        .join("|");
      return `bulk-${Boolean(isOpen)}-${empIdsKey}`;
    }
    return `single-${Boolean(isOpen)}-${dutyRosterDetailId ?? ""}-${clickedIsoDate}`;
  }, [isBulkMode, bulkEmployees, isOpen, dutyRosterDetailId, clickedIsoDate]);

  // Build chronological date groups of valid (detailId, attendanceDate) records
  const dateGroups = useMemo(() => {
    const rawEntries = [];

    if (isBulkMode) {
      bulkEmployees.forEach((emp) => {
        const empRecords = Array.isArray(emp?.records)
          ? emp.records
          : emp?.dutyRecords && typeof emp.dutyRecords === "object"
          ? Object.values(emp.dutyRecords)
          : [];
        empRecords.forEach((rec) => {
          if (rec) {
            rawEntries.push({
              rec,
              empName: emp?.EmployeeName || rec?.EmployeeName || "",
              empCode: emp?.EmployeeCode || rec?.EmployeeCode || "",
            });
          }
        });
      });
    } else {
      if (employee?.dutyRecords && typeof employee.dutyRecords === "object") {
        Object.values(employee.dutyRecords).forEach((rec) => {
          if (rec) {
            rawEntries.push({
              rec,
              empName: employee?.EmployeeName || rec?.EmployeeName || "",
              empCode: employee?.EmployeeCode || rec?.EmployeeCode || "",
            });
          }
        });
      }

      if (record?.DutyRosterDetailId) {
        rawEntries.push({
          rec: {
            ...record,
            AttendanceDate: record?.AttendanceDate || day?.fullDate,
          },
          empName: employee?.EmployeeName || record?.EmployeeName || "",
          empCode: employee?.EmployeeCode || record?.EmployeeCode || "",
        });
      }
    }

    const byDetailId = new Map();
    rawEntries.forEach(({ rec, empName, empCode }) => {
      const dId = rec?.DutyRosterDetailId;
      const isoDate = formatIsoDate(rec?.AttendanceDate);
      if (dId == null || String(dId).trim() === "" || !isoDate) {
        return;
      }
      const detailKey = String(dId).trim();
      if (!byDetailId.has(detailKey)) {
        byDetailId.set(detailKey, {
          detailId: detailKey,
          attendanceDate: isoDate,
          employeeName: empName,
          employeeCode: empCode,
          shiftId: rec?.ShiftId,
          shiftName: rec?.ShiftName || "",
          shiftCode: rec?.ShiftCode || "",
          startTime: rec?.StartTime || "",
          endTime: rec?.EndTime || "",
        });
      }
    });

    const groupedByDate = new Map();
    byDetailId.forEach((item) => {
      if (!groupedByDate.has(item.attendanceDate)) {
        groupedByDate.set(item.attendanceDate, {
          attendanceDate: item.attendanceDate,
          records: [],
        });
      }
      groupedByDate.get(item.attendanceDate).records.push(item);
    });

    return Array.from(groupedByDate.values()).sort((a, b) =>
      a.attendanceDate.localeCompare(b.attendanceDate)
    );
  }, [isBulkMode, bulkEmployees, employee, record, day]);

  const defaultSelectedDates = useMemo(() => {
    if (isBulkMode) {
      return dateGroups.length === 1 ? [dateGroups[0].attendanceDate] : [];
    }
    if (clickedIsoDate && dateGroups.some((g) => g.attendanceDate === clickedIsoDate)) {
      return [clickedIsoDate];
    }
    return dateGroups[0] ? [dateGroups[0].attendanceDate] : [];
  }, [isBulkMode, dateGroups, clickedIsoDate]);

  const selectedDates = useMemo(() => {
    const dates =
      customSelection?.key === sessionKey
        ? customSelection.dates
        : defaultSelectedDates;
    const validDates = new Set(dateGroups.map((g) => g.attendanceDate));
    return dates.filter((d) => validDates.has(d));
  }, [customSelection, sessionKey, defaultSelectedDates, dateGroups]);

  // Paired 1-to-1 (detailId, attendanceDate) records in chronological date order
  const selectedRecords = useMemo(() => {
    const selectedDateSet = new Set(selectedDates);
    const seenDetailIds = new Set();
    const pairs = [];

    dateGroups.forEach((group) => {
      if (!selectedDateSet.has(group.attendanceDate)) return;
      group.records.forEach((item) => {
        if (!seenDetailIds.has(item.detailId)) {
          seenDetailIds.add(item.detailId);
          pairs.push(item);
        }
      });
    });

    return pairs;
  }, [dateGroups, selectedDates]);

  const minAvailableDate = dateGroups[0]?.attendanceDate || "";
  const maxAvailableDate =
    dateGroups[dateGroups.length - 1]?.attendanceDate || "";

  const defaultRangeDate = isBulkMode ? minAvailableDate : clickedIsoDate;
  const rangeFromDate =
    customRange?.key === sessionKey ? customRange.from : defaultRangeDate;
  const rangeToDate =
    customRange?.key === sessionKey
      ? customRange.to
      : isBulkMode
      ? maxAvailableDate
      : clickedIsoDate;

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

  const handleCloseModal = () => {
    setCustomSelection(null);
    setCustomRange(null);
    onClose?.();
  };

  const handleToggleDate = (dateStr) => {
    const exists = selectedDates.includes(dateStr);
    const nextDates = exists
      ? selectedDates.filter((d) => d !== dateStr)
      : [...selectedDates, dateStr];
    setCustomSelection({ key: sessionKey, dates: nextDates });
  };

  const handleSelectAllDates = () => {
    setCustomSelection({
      key: sessionKey,
      dates: dateGroups.map((group) => group.attendanceDate),
    });
  };

  const handleResetDates = () => {
    setCustomSelection({
      key: sessionKey,
      dates: isBulkMode ? [] : defaultSelectedDates,
    });
    setCustomRange({
      key: sessionKey,
      from: defaultRangeDate,
      to: isBulkMode ? maxAvailableDate : clickedIsoDate,
    });
  };

  const handleApplyDateRange = () => {
    if (!rangeFromDate || !rangeToDate) {
      toast.error("Please select both From Date and To Date.");
      return;
    }
    if (rangeFromDate > rangeToDate) {
      toast.error("From Date cannot be after To Date.");
      return;
    }
    const matchingDates = dateGroups
      .filter(
        (group) =>
          group.attendanceDate >= rangeFromDate &&
          group.attendanceDate <= rangeToDate
      )
      .map((group) => group.attendanceDate);

    if (matchingDates.length === 0) {
      toast.info("No scheduled roster dates found in the selected date range.");
      return;
    }

    setCustomSelection({ key: sessionKey, dates: matchingDates });
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();

    if (selectedRecords.length === 0) {
      toast.error("Please select at least one scheduled date.");
      return;
    }

    if (!selectedShiftId) {
      toast.error("Please select a shift.");
      return;
    }

    const dutyRosterDetailIds = selectedRecords
      .map((item) => item.detailId)
      .filter(Boolean)
      .join(",");

    const attendanceDates = selectedRecords
      .map((item) => item.attendanceDate)
      .filter(Boolean)
      .join(",");

    if (!dutyRosterDetailIds || !attendanceDates) {
      toast.error("Duty Roster Detail IDs or Attendance Dates are missing.");
      return;
    }

    // modifiedBy: logged-in user UserId or EmployeeId
    const modifiedBy =
      user?.UserId ?? user?.userId ?? user?.EmployeeId ?? 1;

    const payload = {
      dutyRosterDetailIds,
      attendanceDates,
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
        setCustomSelection(null);
        setCustomRange(null);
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

  const subtitleText = isBulkMode
    ? `${bulkEmployees.length} employee${bulkEmployees.length === 1 ? "" : "s"} selected • ${selectedDates.length} date${selectedDates.length === 1 ? "" : "s"} (${selectedRecords.length} record${selectedRecords.length === 1 ? "" : "s"})`
    : selectedDates.length > 1
    ? `${selectedDates.length} scheduled dates selected`
    : selectedRecords.length === 1
    ? `Duty Roster Detail #${selectedRecords[0].detailId}`
    : `Duty Roster Detail #${dutyRosterDetailId || ""}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCloseModal}
      title={isBulkMode ? "Bulk Update Duty Roster Shift" : "Update Duty Roster Shift"}
      subtitle={subtitleText}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5">
        {/* Employee & Date Summary Header */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-slate-800">
              <span className="w-8 h-8 rounded-full bg-[#042E41] !text-white flex items-center justify-center text-xs font-bold shrink-0">
                <FiUser size={14} />
              </span>
              <div>
                <p className="font-bold text-sm text-slate-800">
                  {isBulkMode
                    ? `${bulkEmployees.length} Selected Employee${bulkEmployees.length === 1 ? "" : "s"}`
                    : employee?.EmployeeName || "Employee"}
                </p>
                {!isBulkMode ? (
                  <p className="text-xs text-slate-500">
                    Code: <strong className="text-slate-700">{employee?.EmployeeCode || "—"}</strong>
                    {employee?.DesignationName && (
                      <span> • {employee.DesignationName}</span>
                    )}
                    {employee?.DepartmentName && (
                      <span> ({employee.DepartmentName})</span>
                    )}
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    Select dates and shift below to update all selected employees
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[#042E41] font-semibold bg-sky-100/70 px-2.5 py-1 rounded-md border border-sky-200">
              <FiCalendar size={13} />
              <span>
                {isBulkMode || selectedDates.length > 1
                  ? `${selectedDates.length} Date${selectedDates.length === 1 ? "" : "s"} • ${selectedRecords.length} Record${selectedRecords.length === 1 ? "" : "s"}`
                  : formatDateDisplay(
                      selectedRecords[0]?.attendanceDate || attendanceDate
                    )}
              </span>
            </div>
          </div>

          {/* Bulk Employee Pills OR Single Current Shift Badge */}
          {isBulkMode ? (
            <div className="pt-2 border-t border-slate-200/80 flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
              {bulkEmployees.map((emp) => (
                <span
                  key={emp.key ?? emp.EmployeeId ?? emp.EmployeeCode}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-700"
                >
                  <span className="font-semibold text-slate-800">
                    {emp.EmployeeName || "Employee"}
                  </span>
                  {emp.EmployeeCode && (
                    <span className="text-slate-400">({emp.EmployeeCode})</span>
                  )}
                </span>
              ))}
            </div>
          ) : (
            record?.ShiftName && (
              <div className="pt-2 border-t border-slate-200/80 flex items-center gap-2 text-xs text-slate-600 flex-wrap">
                <span className="text-slate-400">Clicked Cell Shift:</span>
                <span className="font-semibold text-slate-800 capitalize bg-white px-2 py-0.5 rounded border border-slate-200">
                  {record.ShiftName}
                  {record.StartTime && record.EndTime && (
                    <span className="text-slate-500 font-normal ml-1">
                      ({formatTime(record.StartTime)} - {formatTime(record.EndTime)})
                    </span>
                  )}
                </span>
              </div>
            )
          )}
        </div>

        {/* Multi-Date & Detail ID Selector */}
        {dateGroups.length > 0 ? (
          <div className="border border-slate-200 rounded-xl p-3.5 bg-white space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-slate-700">
                  Select Dates to Update{" "}
                  <span className="text-[#042E41] font-bold">
                    ({selectedDates.length} / {dateGroups.length})
                  </span>
                </p>
                <p className="text-[11px] text-slate-400">
                  Check multiple dates or apply a date range to update multiple shifts at once
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                {dateGroups.length > 1 && (
                  <button
                    type="button"
                    onClick={handleSelectAllDates}
                    className="px-2.5 py-1 text-[11px] font-semibold text-[#042E41] bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-md transition cursor-pointer"
                  >
                    Select All
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetDates}
                  className="px-2.5 py-1 text-[11px] font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition cursor-pointer"
                >
                  {isBulkMode ? "Clear Dates" : "Clicked Date Only"}
                </button>
              </div>
            </div>

            {dateGroups.length > 1 && (
              <div className="flex flex-wrap items-end gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                <div className="flex-1 min-w-[125px]">
                  <label
                    htmlFor="modal-range-from"
                    className="block text-[10px] font-semibold text-slate-500 mb-1"
                  >
                    From Date
                  </label>
                  <input
                    id="modal-range-from"
                    type="date"
                    value={rangeFromDate}
                    min={minAvailableDate || undefined}
                    max={rangeToDate || maxAvailableDate || undefined}
                    onChange={(e) =>
                      setCustomRange({
                        key: sessionKey,
                        from: e.target.value,
                        to: rangeToDate,
                      })
                    }
                    className="w-full px-2 py-1 text-xs text-slate-700 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#042E41]"
                  />
                </div>
                <div className="flex-1 min-w-[125px]">
                  <label
                    htmlFor="modal-range-to"
                    className="block text-[10px] font-semibold text-slate-500 mb-1"
                  >
                    To Date
                  </label>
                  <input
                    id="modal-range-to"
                    type="date"
                    value={rangeToDate}
                    min={rangeFromDate || minAvailableDate || undefined}
                    max={maxAvailableDate || undefined}
                    onChange={(e) =>
                      setCustomRange({
                        key: sessionKey,
                        from: rangeFromDate,
                        to: e.target.value,
                      })
                    }
                    className="w-full px-2 py-1 text-xs text-slate-700 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#042E41]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyDateRange}
                  className="px-3 py-1.5 text-xs font-semibold !text-white bg-[#042E41] hover:bg-[#063b67] rounded-md transition cursor-pointer"
                >
                  Select Range
                </button>
              </div>
            )}

            <div className="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pr-1">
              {dateGroups.map((group) => {
                const isChecked = selectedDates.includes(group.attendanceDate);
                const firstRec = group.records[0];
                const isClicked =
                  !isBulkMode &&
                  clickedIsoDate === group.attendanceDate;
                return (
                  <label
                    key={group.attendanceDate}
                    className={`flex items-start gap-2 p-2 rounded-lg border text-xs cursor-pointer transition select-none ${
                      isChecked
                        ? "border-[#042E41] bg-[#042E41]/5 text-slate-900"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleToggleDate(group.attendanceDate)}
                      className="mt-0.5 accent-[#042E41] cursor-pointer"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-slate-800 flex items-center justify-between gap-1">
                        <span className="truncate">
                          {formatDateShort(group.attendanceDate)}
                        </span>
                        {isClicked && (
                          <span className="text-[9px] px-1 py-0.2 rounded bg-sky-100 text-sky-700 font-semibold shrink-0">
                            Clicked
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {isBulkMode
                          ? `${group.records.length} / ${bulkEmployees.length} emp${bulkEmployees.length === 1 ? "" : "s"}`
                          : `${firstRec?.shiftName || firstRec?.shiftCode || "Scheduled"} · #${firstRec?.detailId}`}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
            No scheduled duty roster records found for the selected employees in the current date range.
          </div>
        )}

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
            onClick={handleCloseModal}
            disabled={updating}
            className="cancelButton px-4 py-2 mt-1"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              updating ||
              loadingShifts ||
              !selectedShiftId ||
              selectedRecords.length === 0
            }
            className="px-5 addButton py-2"
          >
            {updating && (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            <span>
              {updating
                ? "Updating Shift..."
                : isBulkMode && selectedRecords.length > 0
                ? `Update Shift (${selectedRecords.length} Record${selectedRecords.length === 1 ? "" : "s"})`
                : selectedDates.length > 1
                ? `Update Shift (${selectedDates.length} Dates)`
                : "Update Shift"}
            </span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default UpdateRosterShiftModal;
