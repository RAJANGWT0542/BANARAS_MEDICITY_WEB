import { Plus, Pencil } from "lucide-react";

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// Normalize names for consistent component matching.
const normalize = (value = "") =>
  String(value).trim().toLowerCase().replace(/[^a-z0-9]/g, "");

// Map UI earning names to API response fields.
const earningFieldMap = {
  basicpay: "BasicSalary",
  dearnessallowance: "DA",
  da: "DA",
  houserentallowance: "HRA",
  hra: "HRA",
  transportallowance: "TA",
  ta: "TA",
  conveyanceallowance: "ConveyanceAllowance",
  medicalallowance: "MedicalAllowance",
  specialallowance: "SpecialAllowance",
  otherallowance: "OtherAllowance",
};

// Get the corresponding amount from the API salary object.
const getApiAmount = (component, salaryData) => {
  if (!salaryData) return null;

  const normalizedName = normalize(component);
  const field = earningFieldMap[normalizedName];

  if (!field) return null;

  const value = salaryData[field];

  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const amount = Number(value);

  return Number.isFinite(amount) && amount >= 0
    ? amount
    : null;
};

// Use API salary when the earning has not been entered yet.
// An explicit non-zero amount in items takes precedence.
const getDisplayItems = (items, salaryData) =>
  items.map((item) => {
    const currentAmount = item.amount;
    const hasEnteredAmount =
      currentAmount !== null &&
      currentAmount !== undefined &&
      currentAmount !== "";

    const apiAmount = getApiAmount(
      item.component,
      salaryData
    );

    const amount =
      hasEnteredAmount && Number(currentAmount) !== 0
        ? currentAmount
        : apiAmount !== null
          ? apiAmount
          : currentAmount ?? 0;

    return {
      ...item,
      amount,
      type: item.type || "Fixed",
    };
  });

// Calculate the actual rupee amount for an earning.
const getItemAmount = (item, basicSalary) => {
  const value = Number(item.amount) || 0;

  if (item.type === "Percentage") {
    return Number(((basicSalary * value) / 100).toFixed(2));
  }

  return value;
};

const SalaryComponents = ({
  items = [],
  onChange,
  salaryData = null,
}) => {
  // Resolve display values using the API response.
  const displayItems = getDisplayItems(items, salaryData);

  const basicSalary =
    Number(
      displayItems.find(
        (item) =>
          normalize(item.component) === normalize("Basic Pay")
      )?.amount
    ) || 0;

  // Update an earning field.
  const updateItem = (id, key, value) => {
    onChange(
      displayItems.map((item) =>
        item.id === id
          ? {
              ...item,
              [key]: value,
            }
          : item
      )
    );
  };

  // Add a new earning row.
  const addItem = () => {
    onChange([
      ...displayItems,
      {
        id: `earning-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`,
        component: "New Earning",
        type: "Fixed",
        amount: 0,
        calculation: "-",
      },
    ]);
  };

  // Edit earning amount or percentage using a prompt.
  const editComponentAmount = (item) => {
    const nextAmount = window.prompt(
      "Enter Amount / %",
      String(item.amount ?? "")
    );

    // Do nothing if the user clicks Cancel.
    if (nextAmount === null) return;

    const value = nextAmount.trim();
    const parsedAmount = Number(value);

    // Validate the entered amount.
    if (
      value === "" ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount < 0
    ) {
      window.alert("Please enter a valid amount.");
      return;
    }

    updateItem(item.id, "amount", parsedAmount);
  };

  // Calculate total earnings.
  const total = displayItems.reduce(
    (sum, item) => sum + getItemAmount(item, basicSalary),
    0
  );

  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#042e41]/20 bg-[#042e41]/5 px-3 py-2">
        <h3 className="text-xs font-bold text-[#042e41] sm:text-sm">
          2. Earnings (Monthly)
        </h3>

        <button
          type="button"
          onClick={addItem}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-emerald-300 bg-white px-2 py-1.5 text-[11px] font-medium text-emerald-700 transition hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        >
          <Plus size={13} />
          Add Earning
        </button>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto hide-scrollbar">
        <table className="w-full min-w-[620px] border-collapse text-left text-[10px] sm:text-xs">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              {[
                "S.No",
                "Component",
                "Type",
                "Amount / %",
                "Calculation",
                "Amount (₹)",
                "Action",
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
            {displayItems.length > 0 ? (
              displayItems.map((item, index) => {
                const amount = getItemAmount(item, basicSalary);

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
                        value={item.component ?? ""}
                        onChange={(e) =>
                          updateItem(
                            item.id,
                            "component",
                            e.target.value
                          )
                        }
                        aria-label={`Earning component ${index + 1}`}
                        className="w-32 rounded border border-transparent bg-transparent px-1 py-1 text-slate-700 outline-none transition focus:border-[#042e41] focus:bg-white"
                      />
                    </td>

                    {/* Earning Type */}
                    <td className="border-b border-slate-100 px-2 py-1.5">
                      <select
                        value={item.type ?? "Fixed"}
                        onChange={(e) =>
                          updateItem(
                            item.id,
                            "type",
                            e.target.value
                          )
                        }
                        aria-label={`Earning type ${index + 1}`}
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
                          onChange={(e) =>
                            updateItem(
                              item.id,
                              "amount",
                              e.target.value
                            )
                          }
                          aria-label={`Earning amount ${index + 1}`}
                          className="w-16 rounded border border-slate-200 px-1 py-1 outline-none focus:border-[#042e41]"
                        />

                        {item.type === "Percentage" && (
                          <span className="text-slate-600">%</span>
                        )}
                      </div>
                    </td>

                    {/* Calculation Description */}
                    <td className="whitespace-nowrap border-b border-slate-100 px-2 py-1.5 text-slate-600">
                      {item.type === "Percentage"
                        ? `${Number(item.amount) || 0}% of Basic`
                        : item.calculation || "-"}
                    </td>

                    {/* Calculated Amount */}
                    <td className="whitespace-nowrap border-b border-slate-100 px-2 py-1.5 font-medium text-slate-800">
                      {money(amount)}
                    </td>

                    {/* Actions */}
                    <td className="border-b border-slate-100 px-2 py-1.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          title="Edit amount or percentage"
                          aria-label={`Edit earning amount ${index + 1}`}
                          onClick={() => editComponentAmount(item)}
                          className="rounded border border-[#042e41]/20 p-1 text-[#042e41] transition hover:bg-[#042e41]/5 focus:outline-none focus:ring-2 focus:ring-[#042e41]/20"
                        >
                          <Pencil size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={7}
                  className="px-3 py-6 text-center text-slate-500"
                >
                  No earnings added. Click "Add Earning" to add one.
                </td>
              </tr>
            )}
          </tbody>

          {/* Total Earnings */}
          <tfoot>
            <tr className="bg-[#042e41]/5 font-bold text-[#042e41]">
              <td colSpan={5} className="px-2 py-2">
                Total Earnings (A)
              </td>

              <td
                colSpan={2}
                className="whitespace-nowrap px-2 py-2"
              >
                {money(total)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
};

export default SalaryComponents;
