import { useEffect } from "react";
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

// Identify tax rows.
const isProfessionalTax = (item) =>
  ["professionaltaxpt", "professionaltax", "pt"].includes(
    normalize(item.component ?? item.name)
  );

const isIncomeTax = (item) =>
  ["incometaxtds", "incometax", "tds"].includes(
    normalize(item.component ?? item.name)
  );

// Identify Employee PF.
const isEmployeePF = (item) =>
  ["employeeprovidentfundepf", "employeeprovidentfund", "epf", "pfemployee"].includes(
    normalize(item.component ?? item.name)
  );

// Identify Employee ESIC.
const isEmployeeESIC = (item) =>
  ["employeesic", "employeesstateinsurance", "esicemployee", "esic"].includes(
    normalize(item.component ?? item.name)
  );

// Convert API salary structure into contribution rows.
const getContributionsFromAPI = (salaryData) => {
  if (!salaryData) return [];

  return [
    {
      id: "api-employee-pf",
      component: "Employee PF",
      type: "Fixed",
      amount: Number(salaryData.PFEmployee) || 0,
      calculation: "As per salary structure",
    },
    {
      id: "api-employee-esic",
      component: "Employee ESIC",
      type: "Fixed",
      amount: Number(salaryData.ESICEmployee) || 0,
      calculation: "As per salary structure",
    },
    {
      id: "api-professional-tax",
      component: "Professional Tax (PT)",
      type: "Fixed",
      amount: Number(salaryData.ProfessionalTax) || 0,
      calculation: "As per State",
    },
    {
      id: "api-income-tax",
      component: "Income Tax (TDS)",
      type: "Fixed",
      amount: Number(salaryData.TDS) || 0,
      calculation: "As per slab",
    },
  ];
};

const EmployerContributions = ({
  items = [],
  onChange,
  basicPay = 0,
  salaryData = null,
}) => {

  useEffect(() => {
    if (!salaryData || !onChange) return;

    const apiContributions = getContributionsFromAPI(salaryData);

    onChange((previousItems) => {
      const existingItems = Array.isArray(previousItems)
        ? previousItems
        : [];

      // Preserve any custom contribution rows already present.
      const customItems = existingItems.filter(
        (item) =>
          !isEmployeePF(item) &&
          !isEmployeeESIC(item) &&
          !isProfessionalTax(item) &&
          !isIncomeTax(item)
      );

      return [...apiContributions, ...customItems];
    });
  }, [salaryData, onChange]);

  // Update a contribution field.
  const updateItem = (id, key, value) => {
    onChange(
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              [key]:
                key === "amount"
                  ? Math.max(0, Number(value) || 0)
                  : value,
            }
          : item
      )
    );
  };

  // Add a new contribution row.
  const addItem = () => {
    onChange([
      ...items,
      {
        id: `contribution-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`,
        component: "New Contribution",
        type: "Fixed",
        amount: 0,
        calculation: "-",
      },
    ]);
  };

  // Calculate amount for Fixed or Percentage contribution.
  const getAmount = (item) => {
    const value = Number(item.amount) || 0;

    if (item.type === "Percentage") {
      return Number(((Number(basicPay) * value) / 100).toFixed(2));
    }

    return value;
  };

  // Calculate total contributions.
  const total = items.reduce(
    (sum, item) => sum + getAmount(item),
    0
  );

  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#042e41]/20 bg-[#042e41]/5 px-3 py-2">
        <h3 className="text-xs font-bold text-[#042e41] sm:text-sm">
          3. Employer Contributions (Monthly)
        </h3>

        <button
          type="button"
          onClick={addItem}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-emerald-300 bg-white px-2 py-1.5 text-[11px] font-medium text-emerald-700 transition hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        >
          <Plus size={13} />
          Add Contribution
        </button>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto hide-scrollbar">
        <table className="w-full min-w-[560px] border-collapse text-left text-[10px] sm:text-xs">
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
                const amount = getAmount(item);

                const isTax =
                  isProfessionalTax(item) || isIncomeTax(item);

                return (
                  <tr
                    key={item.id}
                    className="transition hover:bg-[#042e41]/5"
                  >
                    {/* Serial Number */}
                    <td className="whitespace-nowrap border-b border-slate-100 px-2 py-1.5">
                      {index + 1}
                    </td>

                    {/* Component Name */}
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
                        aria-label={`Contribution component ${index + 1}`}
                        className="w-32 rounded border border-transparent bg-transparent px-1 py-1 text-slate-700 outline-none transition focus:border-[#042e41] focus:bg-white"
                      />

                      {isTax && (
                        <span className="ml-1 text-[9px] text-slate-400">
                          Tax
                        </span>
                      )}
                    </td>

                    {/* Contribution Type */}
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
                        aria-label={`Contribution type ${index + 1}`}
                        className="w-full min-w-[90px] rounded border border-slate-200 bg-white px-1 py-1 outline-none focus:border-[#042e41]"
                      >
                        <option value="Fixed">Fixed</option>
                        <option value="Percentage">Percentage</option>
                      </select>
                    </td>

                    {/* Amount or Percentage */}
                    <td className="border-b border-slate-100 px-2 py-1.5">
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.amount ?? ""}
                          onChange={(event) =>
                            updateItem(
                              item.id,
                              "amount",
                              event.target.value
                            )
                          }
                          aria-label={`Contribution amount ${index + 1}`}
                          className="w-16 rounded border border-slate-200 px-1 py-1 outline-none focus:border-[#042e41]"
                        />

                        {item.type === "Percentage" && (
                          <span className="text-slate-600">%</span>
                        )}
                      </div>
                    </td>

                    {/* Calculation Description */}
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
                  className="px-3 py-6 text-center text-slate-500"
                >
                  No contributions added. Click "Add Contribution" to add one.
                </td>
              </tr>
            )}
          </tbody>

          {/* Total Contributions */}
          <tfoot>
            <tr className="bg-[#042e41]/5 font-bold text-[#042e41]">
              <td colSpan={5} className="px-2 py-2">
                Total Employer Contribution (C)
              </td>

              <td className="whitespace-nowrap px-2 py-2">
                {formatMoney(total)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
};

export default EmployerContributions;
