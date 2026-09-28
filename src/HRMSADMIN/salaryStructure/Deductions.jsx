import { Plus } from "lucide-react";

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const normalize = (value = "") =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

// Calculate deduction amount.
const getDeductionAmount = (item, basicPay) => {
  const amount = Math.max(0, Number(item.amount) || 0);

  if (item.type === "Percentage") {
    return Number(
      (
        (Math.max(0, Number(basicPay) || 0) * amount) /
        100
      ).toFixed(2)
    );
  }

  return amount;
};

// Convert API salary structure into deduction rows.
export const mapApiDeductions = (salaryData) => {
  if (!salaryData) return [];

  const deductions = [
    {
      id: "deduction-pf",
      component: "Employee Provident Fund (EPF)",
      type: "Fixed",
      amount: Number(salaryData.PFEmployee) || 0,
      calculation: "Employee PF",
    },
    {
      id: "deduction-esic",
      component: "Employee ESIC",
      type: "Fixed",
      amount: Number(salaryData.ESICEmployee) || 0,
      calculation: "Employee ESIC",
    },
    {
      id: "deduction-pt",
      component: "Professional Tax (PT)",
      type: "Fixed",
      amount: Number(salaryData.ProfessionalTax) || 0,
      calculation: "Professional Tax",
    },
    {
      id: "deduction-tds",
      component: "Income Tax (TDS)",
      type: "Fixed",
      amount: Number(salaryData.TDS) || 0,
      calculation: "Income Tax",
    },
    {
      id: "deduction-other",
      component: "Other Deduction",
      type: "Fixed",
      amount: Number(salaryData.OtherDeduction) || 0,
      calculation: "Other Deduction",
    },
  ];

  return deductions.filter((item) => item.amount > 0);
};

const Deductions = ({
  items = [],
  onChange,
  basicPay = 0,
}) => {
  // Update a deduction field.
  const updateItem = (id, key, value) => {
    const updatedItems = items.map((item) =>
      item.id === id
        ? {
            ...item,
            [key]:
              key === "amount"
                ? Math.max(0, Number(value) || 0)
                : value,
          }
        : item
    );

    onChange(updatedItems);
  };

  // Add a new deduction row.
  const addItem = () => {
    const newItem = {
      id: `deduction-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`,
      component: "New Deduction",
      type: "Fixed",
      amount: 0,
      calculation: "-",
    };

    onChange([...items, newItem]);
  };

  // Calculate total deductions.
  const total = items.reduce(
    (sum, item) => sum + getDeductionAmount(item, basicPay),
    0
  );

  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-100 bg-red-50 px-3 py-2">
        <h3 className="text-xs font-bold text-red-700 sm:text-sm">
          4. Deductions (Employee Share)
        </h3>

        <button
          type="button"
          onClick={addItem}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-red-200 bg-white px-2 py-1.5 text-[11px] font-medium text-red-700 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-200"
        >
          <Plus size={13} />
          Add Deduction
        </button>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto hide-scrollbar">
        <table className="w-full min-w-[500px] border-collapse text-left text-[10px] sm:text-xs">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              {[
                "S.No",
                "Component",
                "Type",
                "Amount / %",
                "Calculation",
                "Amount (₹)",
              ].map((label) => (
                <th
                  key={label}
                  className="whitespace-nowrap border-b border-slate-200 px-2 py-2 font-semibold"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {items.length > 0 ? (
              items.map((item, index) => {
                const amount = getDeductionAmount(item, basicPay);

                return (
                  <tr
                    key={item.id}
                    className="transition hover:bg-red-50/30"
                  >
                    {/* Serial Number */}
                    <td className="whitespace-nowrap border-b border-slate-100 px-2 py-1.5">
                      {index + 1}
                    </td>

                    {/* Component */}
                    <td className="border-b border-slate-100 px-2 py-1.5">
                      <input
                        type="text"
                        value={item.component ?? item.name ?? ""}
                        onChange={(event) =>
                          updateItem(
                            item.id,
                            "component",
                            event.target.value
                          )
                        }
                        className="w-36 rounded border border-transparent bg-transparent px-1 py-1 text-slate-700 outline-none focus:border-[#042e41] focus:bg-white"
                        aria-label={`Deduction component ${index + 1}`}
                      />
                    </td>

                    {/* Type */}
                    <td className="border-b border-slate-100 px-2 py-1.5">
                      <select
                        value={item.type ?? "Fixed"}
                        onChange={(event) =>
                          updateItem(
                            item.id,
                            "type",
                            event.target.value
                          )
                        }
                        className="w-full min-w-[85px] rounded border border-slate-200 bg-white px-1 py-1 outline-none focus:border-[#042e41]"
                        aria-label={`Deduction type ${index + 1}`}
                      >
                        <option value="Fixed">Fixed</option>
                        <option value="Percentage">Percentage</option>
                      </select>
                    </td>

                    {/* Amount / Percentage */}
                    <td className="border-b border-slate-100 px-2 py-1.5">
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.amount ?? 0}
                          onChange={(event) =>
                            updateItem(
                              item.id,
                              "amount",
                              event.target.value
                            )
                          }
                          className="w-20 rounded border border-slate-200 px-1 py-1 outline-none focus:border-[#042e41]"
                          aria-label={`Deduction amount ${index + 1}`}
                        />

                        {item.type === "Percentage" && (
                          <span className="text-slate-600">%</span>
                        )}
                      </div>
                    </td>

                    {/* Calculation */}
                    <td className="border-b border-slate-100 px-2 py-1.5 text-slate-600">
                      {item.type === "Percentage"
                        ? `${Number(item.amount) || 0}% of Basic`
                        : item.calculation || "-"}
                    </td>

                    {/* Calculated Amount */}
                    <td className="whitespace-nowrap border-b border-slate-100 px-2 py-1.5 font-medium text-slate-800">
                      {formatMoney(amount)}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-5 text-center text-slate-400"
                >
                  No deductions added. Click "Add Deduction" to add one.
                </td>
              </tr>
            )}
          </tbody>

          {/* Total */}
          <tfoot>
            <tr className="bg-[#042e41]/5 font-bold text-[#042e41]">
              <td colSpan={5} className="px-2 py-2">
                Total Deductions (B)
              </td>

              <td className="whitespace-nowrap px-2 py-2">
                ₹{formatMoney(total)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
};

export default Deductions;
