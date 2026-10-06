import {
  UserRound,
  IndianRupee,
} from "lucide-react";

const SummaryRow = ({ label, value, highlight = false }) => {
  return (
    <div
      className={`flex items-center justify-between border-b border-slate-100 py-1.5 last:border-b-0 ${
        highlight ? "text-red-600" : ""
      }`}
    >
      <span
        className={`text-[11px] ${
          highlight
            ? "font-bold text-red-600"
            : "text-slate-600"
        }`}
      >
        {label}
      </span>

      <span
        className={`text-[11px] font-semibold ${
          highlight
            ? "text-red-600"
            : "text-slate-700"
        }`}
      >
        {value}
      </span>
    </div>
  );
};

const EmployeeSummary = () => {
  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">

      {/* Header */}
      <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2.5">
        <UserRound className="h-4 w-4 text-[#042e41]" />

        <h2 className="text-sm font-bold text-[#042e41]">
          Employee Summary
        </h2>
      </div>

      <div className="p-3">

        {/* Employee */}
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#042e41]/10 text-lg font-bold text-[#042e41]">
            RK
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="truncate text-sm font-bold text-[#042e41]">
                Rahul Kumar
              </h3>

              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-semibold text-emerald-700">
                Active
              </span>
            </div>

            <p className="text-[10px] text-slate-500">
              EMP00123
            </p>

            <p className="truncate text-[10px] text-slate-500">
              Software Developer | IT Department
            </p>
          </div>
        </div>

        {/* Salary */}
        <div className="mt-2">
          <SummaryRow
            label="Basic Salary (₹)"
            value="40,000"
          />

          <SummaryRow
            label="Gross Salary (₹)"
            value="52,000"
          />

          <SummaryRow
            label="Previous Advances"
            value="2"
          />

          <SummaryRow
            label="Total Advance Amount"
            value="₹ 1,00,000"
          />

          <SummaryRow
            label="Recovered Amount"
            value="₹ 70,000"
          />

          <SummaryRow
            label="Outstanding Advance"
            value="₹ 30,000"
            highlight
          />
        </div>

        {/* Small note */}
        <div className="mt-2 flex items-center gap-1 text-[9px] text-slate-400">
          <IndianRupee className="h-3 w-3" />
          Advance balance is recovered through payroll.
        </div>
      </div>
    </section>
  );
};

export default EmployeeSummary;