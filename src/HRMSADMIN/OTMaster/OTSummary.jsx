import {
  Users,
  Clock3,
  IndianRupee,
} from "lucide-react";

const OTSummary = () => {
  const summary = [
    {
      label: "Total Employees",
      value: "128",
      icon: Users,
    },
    {
      label: "Total OT Hours",
      value: "342.50",
      icon: Clock3,
    },
    {
      label: "Total OT Amount",
      value: "₹68,450",
      icon: IndianRupee,
    },
  ];

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">

      <h2 className="mb-3 text-sm font-semibold text-[#042e41]">
        OT Summary
      </h2>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">

        {summary.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-md border border-slate-100 bg-slate-50 p-2.5"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#042e41]/10">
                <Icon className="h-4 w-4 text-[#042e41]" />
              </div>

              <div>
                <p className="text-[11px] text-slate-500">
                  {item.label}
                </p>

                <p className="text-sm font-bold text-[#042e41]">
                  {item.value}
                </p>
              </div>
            </div>
          );
        })}

      </div>
    </div>
  );
};

export default OTSummary;