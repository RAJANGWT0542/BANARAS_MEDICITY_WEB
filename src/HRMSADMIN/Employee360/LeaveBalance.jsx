const leaveColors = [
  "bg-blue-500",
  "bg-pink-500",
  "bg-emerald-500",
  "bg-violet-500",
  "bg-amber-400",
];

/* Map API keys → UI rows */
const LEAVE_CONFIG = [
  { key: "CasualLeave",            label: "Casual Leave (CL)" },
  { key: "SickLeave",              label: "Sick Leave (SL)" },
  { key: "EarnedLeave",            label: "Earned Leave (EL)" },
  { key: "MaternityPaternity",     label: "Maternity/Paternity" },
  { key: "OtherLeave",             label: "Other Leave" },
];

const mapLeaveBalance = (data) => {
  if (!data || typeof data !== "object") return [];

  return LEAVE_CONFIG.map(({ key, label }) => {
    const total     = Math.max(0, Number(data[`${key}Total`])     || 0);
    const available = Math.max(0, Number(data[`${key}Available`]) || 0);
    const used      = Math.max(0, total - available);

    return { id: key, name: label, total, used, available };
  });
};

const LeaveBalance = ({ leaveBalance, onViewAll }) => {
  const leaves = mapLeaveBalance(leaveBalance);

  console.log("leave balance :", leaves);

  return (
    <section className="h-full rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-3">
        <h3 className="text-sm font-bold text-slate-800">Leave Balance</h3>

        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-medium text-blue-600 hover:underline"
        >
          View All
        </button>
      </div>

      <div className="space-y-4 p-3">
        {leaves.length > 0 ? (
          leaves.map((leave, index) => {
            const total = Math.max(0, Number(leave.total) || 0);
            const used  = Math.max(0, Number(leave.used) || 0);
            const percentage =
              total > 0 ? Math.min(100, (used / total) * 100) : 0;

            return (
              <div key={leave.id ?? leave.name}>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-slate-700">
                    {leave.name}
                  </span>

                  <span className="shrink-0 text-[10px] text-slate-500">
                    {used} / {total}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${
                      leaveColors[index % leaveColors.length]
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })
        ) : (
          <p className="py-6 text-center text-xs text-slate-500">
            No leave balance data available.
          </p>
        )}
      </div>
    </section>
  );
};

export default LeaveBalance;