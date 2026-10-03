import { TrendingUp } from "lucide-react";

const OTMonthlyTrend = () => {
  const monthlyData = [
    {
      month: "Apr 2026",
      hours: "285.50",
      amount: "₹56,200",
    },
    {
      month: "May 2026",
      hours: "312.00",
      amount: "₹61,850",
    },
    {
      month: "Jun 2026",
      hours: "298.50",
      amount: "₹59,420",
    },
    {
      month: "Jul 2026",
      hours: "330.00",
      amount: "₹65,100",
    },
    {
      month: "Aug 2026",
      hours: "318.50",
      amount: "₹63,780",
    },
    {
      month: "Sep 2026",
      hours: "342.50",
      amount: "₹68,450",
    },
  ];

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">

      {/* Header */}
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#042e41]/10">
          <TrendingUp className="h-4 w-4 text-[#042e41]" />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-[#042e41]">
            Monthly OT Trend
          </h2>

          <p className="text-[11px] text-slate-500">
            Previous six months
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[350px] text-left">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] text-slate-500">
              <th className="px-2 py-2 font-medium">
                Month
              </th>

              <th className="px-2 py-2 font-medium">
                OT Hours
              </th>

              <th className="px-2 py-2 text-right font-medium">
                OT Amount
              </th>
            </tr>
          </thead>

          <tbody>
            {monthlyData.map((item) => (
              <tr
                key={item.month}
                className="border-b border-slate-100 last:border-0"
              >
                <td className="px-2 py-2 text-xs font-medium text-slate-700">
                  {item.month}
                </td>

                <td className="px-2 py-2 text-xs text-slate-600">
                  {item.hours}
                </td>

                <td className="px-2 py-2 text-right text-xs font-semibold text-[#042e41]">
                  {item.amount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default OTMonthlyTrend;