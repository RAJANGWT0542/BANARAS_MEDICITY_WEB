import { useEffect, useState } from "react";
import { getAllShifts } from "../../../../Api/hrms";
import getShiftDisplayCode, { getShiftDisplayColors } from "./shiftDisplay";

const formatTime12h = (timeStr) => {
  if (!timeStr) return "";
  const parts = String(timeStr).trim().split(":");
  if (parts.length < 2) return timeStr;

  let hours = parseInt(parts[0], 10);
  const minutes = parts[1];
  if (isNaN(hours)) return timeStr;

  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  const hoursStr = String(hours).padStart(2, "0");

  return `${hoursStr}:${minutes} ${ampm}`;
};

const ShiftTiming = ({ employees = [] }) => {
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadShifts = async () => {
      try {
        setLoading(true);

        // 1. Fetch all shifts from API
        const response = await getAllShifts();
        let apiShifts = [];
        if (Array.isArray(response)) {
          apiShifts = response;
        } else if (Array.isArray(response?.data)) {
          apiShifts = response.data;
        }

        // 2. Also check if passed employees (or raw duty roster data) contain shift definitions
        const employeeShifts = [];
        if (Array.isArray(employees)) {
          employees.forEach((emp) => {
            if (emp?.ShiftName || emp?.StartTime) {
              employeeShifts.push(emp);
            }
          });
        }

        // 3. Merge shifts by ShiftName / ShiftCode / ShiftId
        const shiftMap = new Map();

        apiShifts.forEach((s) => {
          const key = (s.ShiftName || s.ShiftCode || s.ShiftId || "").toLowerCase();
          if (key) shiftMap.set(key, s);
        });

        employeeShifts.forEach((s) => {
          const key = (s.ShiftName || s.ShiftCode || s.ShiftId || "").toLowerCase();
          if (key && !shiftMap.has(key)) {
            shiftMap.set(key, s);
          }
        });

        const merged = Array.from(shiftMap.values());

        if (isMounted) {
          setShifts(merged);
        }
      } catch (err) {
        console.error("Error fetching shifts for ShiftTiming:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadShifts();

    return () => {
      isMounted = false;
    };
  }, [employees?.length]);

  return (
    <div className="h-full border-b border-slate-300 lg:border-b-0 lg:border-r">
      <div className="bg-[#063b67] px-3 py-2">
        <h3 className="text-[10px] font-semibold !text-white sm:text-sm">
          Shift Timing & Codes
        </h3>
      </div>

      <div className="space-y-2 p-3">
        {shifts.length > 0 ? (
          shifts.map((shift) => {
            const code = getShiftDisplayCode(shift) || shift.ShiftCode || "S";
            const startStr = formatTime12h(shift.StartTime);
            const endStr = formatTime12h(shift.EndTime);
            const timingStr = startStr && endStr ? `${startStr} – ${endStr}` : "";
            const workingHours =
              shift.WorkingHours != null
                ? Number(shift.WorkingHours).toFixed(2)
                : null;
            const graceTime = shift.GraceTimeInMinutes;

            const label = String(shift.ShiftName || "Shift").trim();

            return (
              <div
                key={shift.ShiftId || shift.ShiftCode || shift.ShiftName}
                className="flex flex-wrap items-center gap-1.5 text-[10px] sm:text-xs"
              >
                <span
                  style={getShiftDisplayColors(code)}
                  className="flex h-5 min-w-[28px] items-center justify-center rounded-sm font-bold"
                >
                  {code}
                </span>

                <span className="font-semibold text-slate-800">{label}</span>

                {timingStr && (
                  <span className="text-slate-600 font-medium">
                    ({timingStr})
                  </span>
                )}

                {workingHours && (
                  <span className="bg-slate-100 text-slate-700 text-[9px] px-1.5 py-0.5 rounded font-semibold border border-slate-200">
                    {workingHours} Hrs
                  </span>
                )}

                {graceTime != null && Number(graceTime) > 0 && (
                  <span className="bg-slate-100 text-slate-600 text-[9px] px-1.5 py-0.5 rounded font-medium border border-slate-200">
                    Grace: {graceTime}m
                  </span>
                )}
              </div>
            );
          })
        ) : (
          <div className="py-2 text-xs text-slate-500">
            {loading ? "Loading shift timings..." : "No shift timings found."}
          </div>
        )}

        {/* Standard Off & Holiday codes */}
        <div className="pt-1 mt-1 border-t border-slate-200 space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] sm:text-xs">
            <span
              style={getShiftDisplayColors("OFF")}
              className="flex h-5 min-w-[28px] items-center justify-center rounded-sm font-bold"
            >
              OFF
            </span>
            <span className="font-medium text-slate-700">Weekly Off</span>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] sm:text-xs">
            <span
              style={getShiftDisplayColors("WH")}
              className="flex h-5 min-w-[28px] items-center justify-center rounded-sm font-bold"
            >
              WH
            </span>
            <span className="font-medium text-slate-700">Holiday</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShiftTiming;
