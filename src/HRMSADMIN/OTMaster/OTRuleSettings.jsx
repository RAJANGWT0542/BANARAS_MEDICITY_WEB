import { Clock3, Settings } from "lucide-react";

const OTRuleSettings = () => {
  const rules = [
    {
      label: "Normal Working Hours",
      value: "8 Hours / Day",
    },
    {
      label: "Overtime Eligible After",
      value: "8 Hours",
    },
    {
      label: "OT Rate (Weekday)",
      value: "1.5 × Hourly Rate",
    },
    {
      label: "OT Rate (Weekend)",
      value: "2.0 × Hourly Rate",
    },
    {
      label: "Holiday OT Rate",
      value: "2.0 × Hourly Rate",
    },
    {
      label: "Minimum OT",
      value: "1 Hour",
    },
  ];

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#042e41]/10">
            <Settings className="h-4 w-4 text-[#042e41]" />
          </div>

          <h2 className="text-sm font-semibold text-[#042e41]">
            OT Rule Settings (Current)
          </h2>
        </div>
      </div>

      {/* Rules */}
      <div className="space-y-2">
        {rules.map((rule) => (
          <div
            key={rule.label}
            className="flex items-center justify-between gap-3 border-b border-slate-100 pb-1.5 last:border-b-0"
          >
            <span className="text-xs text-slate-600">
              {rule.label}
            </span>

            <span className="shrink-0 text-xs font-medium text-slate-800">
              {rule.value}
            </span>
          </div>
        ))}
      </div>

      {/* Edit Button */}
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          className="flex items-center gap-1 text-xs font-medium text-[#042e41] hover:underline"
        >
          <Clock3 className="h-3.5 w-3.5" />
          Edit OT Rules
        </button>
      </div>
    </div>
  );
};

export default OTRuleSettings;