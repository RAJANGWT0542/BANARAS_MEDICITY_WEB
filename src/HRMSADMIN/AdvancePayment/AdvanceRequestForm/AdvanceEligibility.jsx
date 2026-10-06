import {
  CircleDollarSign,
} from "lucide-react";

const AdvanceEligibility = () => {
  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-slate-200 bg-[#042e41]/5 px-3 py-2.5">
        <CircleDollarSign className="h-4 w-4 text-[#042e41]" />

        <h2 className="text-sm font-bold text-[#042e41]">
          Advance Eligibility
        </h2>
      </div>

      <div className="divide-y divide-slate-100 p-2">
        <EligibilityRow
          label="Monthly Basic Salary"
          value="40,000"
        />

        <EligibilityRow
          label="Eligible Advance (2 Months)"
          value="80,000"
        />

        <EligibilityRow
          label="Total Taken Till Date"
          value="1,00,000"
        />

        <EligibilityRow
          label="Current Outstanding"
          value="30,000"
        />

        <div className="flex items-center justify-between rounded bg-emerald-50 px-2 py-2">
          <span className="text-[10px] font-semibold text-slate-600">
            Available Limit
          </span>

          <span className="text-xs font-bold text-emerald-700">
            50,000
          </span>
        </div>
      </div>
    </section>
  );
};

const EligibilityRow = ({ label, value }) => {
  return (
    <div className="flex items-center justify-between gap-2 px-2 py-2">
      <span className="text-[10px] text-slate-600">
        {label}
      </span>

      <span className="text-[10px] font-semibold text-slate-700">
        {value}
      </span>
    </div>
  );
};

export default AdvanceEligibility;