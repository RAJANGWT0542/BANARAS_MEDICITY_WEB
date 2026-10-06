import {
  CircleDollarSign,
  UserRound,
} from "lucide-react";

const EmployeeSummary = () => {
  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-slate-200 bg-[#042e41]/5 px-3 py-2.5">
        <UserRound className="h-4 w-4 text-[#042e41]" />

        <h2 className="text-sm font-bold text-[#042e41]">
          Employee Summary
        </h2>
      </div>
      
      <div className="p-3">
        {/* Employee */}
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100">
            <span className="text-xl">👨🏻</span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="truncate text-sm font-bold text-[#042e41]">
                Rahul Kumar
              </h3>

              <span className="rounded bg-emerald-100 px-2 py-1 text-[9px] font-semibold text-emerald-700">
                Active
              </span>
            </div>

            <p className="text-[10px] text-slate-600">
              EMP00123
            </p>

            <p className="truncate text-[10px] text-slate-500">
              Software Developer | IT Department
            </p>
          </div>
        </div>

        {/* Salary Details */}
        <div className="mt-3 divide-y divide-slate-100">
          <SummaryRow label="Basic Salary (₹)" value="40,000" />
          <SummaryRow label="Gross Salary (₹)" value="52,000" />
          <SummaryRow label="Previous Advances" value="2" />
          <SummaryRow label="Total Advance Amount" value="₹ 1,00,000" />
          <SummaryRow label="Recovered Amount" value="₹ 70,000" />

          <div className="flex items-center justify-between bg-red-50 px-2 py-1.5">
            <span className="text-[10px] font-semibold text-red-600">
              Outstanding Advance
            </span>

            <span className="text-xs font-bold text-red-600">
              ₹ 30,000
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

const SummaryRow = ({ label, value }) => {
  return (
    <div className="flex items-center justify-between gap-2 py-1.5">
      <span className="text-[10px] text-slate-600">
        {label}
      </span>

      <span className="text-[10px] font-medium text-slate-700">
        {value}
      </span>
    </div>
  );
};

export default EmployeeSummary;