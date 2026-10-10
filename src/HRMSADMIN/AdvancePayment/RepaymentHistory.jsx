import { WalletCards } from "lucide-react";

const RepaymentHistory = ({ repaymentHistory = [] }) => {
  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2.5">
        <WalletCards className="h-4 w-4 text-[#042e41]" />

        <h2 className="text-sm font-bold text-[#042e41]">
          Repayment History
        </h2>
      </div>

      {/* Table */}
      <div className="max-h-[370px] overflow-x-auto p-2">
        <table className="w-full min-w-[420px] border-collapse">
          <thead>
            <tr className="bg-[#042e41]/5">
              <th className="px-2 py-2 text-left text-xs font-bold text-[#042e41]">
                Month
              </th>

              <th className="px-2 py-2 text-right text-xs font-bold text-[#042e41]">
                Deduction (₹)
              </th>

              <th className="px-2 py-2 text-right text-xs font-bold text-[#042e41]">
                Balance (₹)
              </th>

              <th className="px-2 py-2 text-center text-xs font-bold text-[#042e41]">
                Status
              </th>
            </tr>
          </thead>

          <tbody>
            {repaymentHistory.length > 0 ? (
              repaymentHistory.map((item, index) => (
                <tr
                  key={item.RepaymentId ?? index}
                  className="border-t border-slate-100 transition-colors hover:bg-slate-50"
                >
                  <td className="px-2 py-2 text-xs text-slate-700">
                    {item.MonthName ?? item.Month ?? "---"}
                  </td>

                  <td className="px-2 py-2 text-right text-xs font-semibold text-slate-700">
                    {Number(
                      item.DeductionAmount ?? item.deduction ?? 0
                    ).toLocaleString("en-IN")}
                  </td>

                  <td className="px-2 py-2 text-right text-xs font-medium text-slate-700">
                    {Number(
                      item.BalanceAmount ?? item.balance ?? 0
                    ).toLocaleString("en-IN")}
                  </td>

                  <td className="px-2 py-2 text-center">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        (item.Status ?? item.status) === "Deducted"
                          ? "bg-emerald-100 text-emerald-700"
                          : (item.Status ?? item.status) === "Pending"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.Status ?? item.status ?? "---"}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={4}
                  className="px-2 py-6 text-center text-xs text-slate-500"
                >
                  No repayment history available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default RepaymentHistory;
