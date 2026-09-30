const AttendanceSummary = ({ attendance = {} }) => {

  console.log("kkkkkkk",attendance)
  const percentage = Math.min(
    100,
    Math.max(0, Number(attendance?.percentage) || 0)
  );

  const segments = [
    { label: "Present", value: attendance.PresentDays ?? 0, color: "bg-emerald-500" },
    { label: "Absent", value: attendance.AbsentDays ?? 0, color: "bg-rose-500" },
    { label: "On Leave", value: attendance.LeaveDays ?? 0, color: "bg-amber-400" },
    { label: "Half Day", value: attendance.HalfDays ?? 0, color: "bg-blue-500" },
    { label: "Weekly Off", value: attendance.WeekOffDays ?? 0, color: "bg-violet-500" }
  ];

  const total = segments.reduce((sum, item) => sum + Number(item.value || 0), 0);

  return (
    <section className="h-full rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-3 py-3">
        <h3 className="text-sm font-bold text-slate-800">
          Attendance Summary (Current Month)
        </h3>
      </div>

      <div className="p-3">
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div
            className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full"
            style={{
              background: `conic-gradient(#10b981 0% ${percentage}%, #e2e8f0 ${percentage}% 100%)`,
            }}
          >
            <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white">
              <span className="text-2xl font-bold text-slate-800">
                {attendance.PresentDays != null ? `${attendance.AttendancePercentage}%` : "—"}
              </span>
              <span className="text-[10px] text-slate-500">Present</span>
            </div>
          </div>

          <div className="w-full space-y-2">
            {segments.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                  <span className="text-slate-600">{item.label}</span>
                </div>

                <span className="font-semibold text-slate-700">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-3 text-[10px] text-slate-600">
          <span>
            Total Working Days: <b>{attendance.TotalWorkingDays ?? "—"}</b>
          </span>
          <span>
            Present: <b>{attendance.PresentDays ?? "—"}</b>
          </span>
          <span>
            Attendance: <b>{attendance.AttendancePercentage != null ? `${attendance.AttendancePercentage}%` : "—"}</b>
          </span>
        </div>
      </div>
    </section>
  );
};

export default AttendanceSummary;
