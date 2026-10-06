import {
  Search,
  Download,
  Eye,
  Pencil,
  Check,
  Trash2,
  Printer,
  ChevronDown,
} from "lucide-react";

const advanceData = [
  {
    id: "ADV0001",
    employee: "Rahul Kumar",
    department: "IT",
    requestDate: "26-09-2026",
    amount: "50,000",
    paid: "50,000",
    recovered: "20,000",
    outstanding: "30,000",
    installments: "12",
    nextDeduction: "01-10-2026",
    status: "Approved",
  },
  {
    id: "ADV0002",
    employee: "Priya Singh",
    department: "HR",
    requestDate: "20-09-2026",
    amount: "40,000",
    paid: "40,000",
    recovered: "40,000",
    outstanding: "0",
    installments: "8",
    nextDeduction: "---",
    status: "Completed",
  },
  {
    id: "ADV0003",
    employee: "Amit Verma",
    department: "Accounts",
    requestDate: "18-09-2026",
    amount: "30,000",
    paid: "30,000",
    recovered: "10,000",
    outstanding: "20,000",
    installments: "10",
    nextDeduction: "01-10-2026",
    status: "Active",
  },
  {
    id: "ADV0004",
    employee: "Neha Sharma",
    department: "Nursing",
    requestDate: "15-09-2026",
    amount: "25,000",
    paid: "0",
    recovered: "0",
    outstanding: "25,000",
    installments: "6",
    nextDeduction: "---",
    status: "Pending",
  },
  {
    id: "ADV0005",
    employee: "Sandeep Yadav",
    department: "Pharmacy",
    requestDate: "10-09-2026",
    amount: "20,000",
    paid: "20,000",
    recovered: "5,000",
    outstanding: "15,000",
    installments: "5",
    nextDeduction: "01-10-2026",
    status: "Active",
  },
];

const statusClass = (status) => {
  switch (status) {
    case "Approved":
      return "bg-emerald-100 text-emerald-700";

    case "Completed":
      return "bg-[#042e41]/10 text-[#042e41]";

    case "Active":
      return "bg-[#042e41]/10 text-[#042e41]";

    case "Pending":
      return "bg-orange-100 text-orange-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
};

const AdvancePaymentList = () => {
  return (
    <section className="mt-3 rounded-lg border border-slate-200 bg-white shadow-sm">

      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-100 p-3 lg:flex-row lg:items-center lg:justify-between">

        {/* Title */}
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#042e41]/10">
            <WalletIcon />
          </div>

          <h2 className="text-sm font-bold text-[#042e41]">
            Advance Payment List
          </h2>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:justify-end">

          {/* Department */}
          <div className="relative">
            <select
              defaultValue="All Departments"
              className="h-8 w-full appearance-none rounded-md border border-slate-300 bg-white px-2.5 pr-7 text-[10px] outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41] sm:w-32"
            >
              <option>All Departments</option>
              <option>IT</option>
              <option>HR</option>
              <option>Accounts</option>
              <option>Nursing</option>
              <option>Pharmacy</option>
            </select>

            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          </div>

          {/* Date */}
          <div className="flex items-center rounded-md border border-slate-300 bg-white px-2">
            <input
              type="date"
              defaultValue="2026-09-01"
              className="h-8 w-28 border-0 bg-transparent text-[10px] outline-none"
            />

            <span className="px-1 text-[10px] text-slate-400">
              -
            </span>

            <input
              type="date"
              defaultValue="2026-09-30"
              className="h-8 w-28 border-0 bg-transparent text-[10px] outline-none"
            />
          </div>

          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search by Employee ID..."
              className="h-8 w-full rounded-md border border-slate-300 px-2.5 pr-8 text-[10px] outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41] sm:w-44"
            />

            <Search className="absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </div>

          <button
            type="button"
            className="flex h-8 items-center justify-center gap-1 rounded-md bg-[#042e41] px-3 text-[10px] font-semibold text-white hover:bg-[#063c53]"
          >
            <Search className="h-3.5 w-3.5" />
            Search
          </button>

          <button
            type="button"
            className="flex h-8 items-center justify-center gap-1 rounded-md bg-emerald-600 px-3 text-[10px] font-semibold text-white hover:bg-emerald-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1250px] border-collapse">
          <thead>
            <tr className="bg-slate-50">
              <th className="px-2 py-2 text-center text-[9px] font-bold text-slate-600">
                #
              </th>

              <th className="px-2 py-2 text-left text-[9px] font-bold text-slate-600">
                Advance ID
              </th>

              <th className="px-2 py-2 text-left text-[9px] font-bold text-slate-600">
                Employee
              </th>

              <th className="px-2 py-2 text-left text-[9px] font-bold text-slate-600">
                Department
              </th>

              <th className="px-2 py-2 text-left text-[9px] font-bold text-slate-600">
                Request Date
              </th>

              <th className="px-2 py-2 text-right text-[9px] font-bold text-slate-600">
                Amount (₹)
              </th>

              <th className="px-2 py-2 text-right text-[9px] font-bold text-slate-600">
                Paid (₹)
              </th>

              <th className="px-2 py-2 text-right text-[9px] font-bold text-slate-600">
                Recovered (₹)
              </th>

              <th className="px-2 py-2 text-right text-[9px] font-bold text-slate-600">
                Outstanding (₹)
              </th>

              <th className="px-2 py-2 text-center text-[9px] font-bold text-slate-600">
                Installments
              </th>

              <th className="px-2 py-2 text-left text-[9px] font-bold text-slate-600">
                Next Deduction
              </th>

              <th className="px-2 py-2 text-center text-[9px] font-bold text-slate-600">
                Status
              </th>

              <th className="px-2 py-2 text-center text-[9px] font-bold text-slate-600">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {advanceData.map((item, index) => (
              <tr
                key={item.id}
                className="border-t border-slate-100 transition hover:bg-slate-50"
              >
                <td className="px-2 py-2 text-center text-[9px] text-slate-600">
                  {index + 1}
                </td>

                <td className="px-2 py-2 text-[9px] font-medium text-[#042e41]">
                  {item.id}
                </td>

                <td className="px-2 py-2 text-[9px] text-slate-700">
                  {item.employee}
                </td>

                <td className="px-2 py-2 text-[9px] text-slate-600">
                  {item.department}
                </td>

                <td className="whitespace-nowrap px-2 py-2 text-[9px] text-slate-600">
                  {item.requestDate}
                </td>

                <td className="px-2 py-2 text-right text-[9px] text-slate-700">
                  {item.amount}
                </td>

                <td className="px-2 py-2 text-right text-[9px] text-slate-700">
                  {item.paid}
                </td>

                <td className="px-2 py-2 text-right text-[9px] text-slate-700">
                  {item.recovered}
                </td>

                <td className="px-2 py-2 text-right text-[9px] font-semibold text-red-600">
                  {item.outstanding}
                </td>

                <td className="px-2 py-2 text-center text-[9px] text-slate-700">
                  {item.installments}
                </td>

                <td className="whitespace-nowrap px-2 py-2 text-[9px] text-slate-600">
                  {item.nextDeduction}
                </td>

                <td className="px-2 py-2 text-center">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[8px] font-semibold ${statusClass(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>
                </td>

                <td className="px-2 py-2">
                  <div className="flex items-center justify-center gap-1">

                    <button
                      type="button"
                      title="View"
                      className="flex h-6 w-6 items-center justify-center rounded text-[#042e41] hover:bg-[#042e41]/10"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Edit"
                      className="flex h-6 w-6 items-center justify-center rounded text-slate-600 hover:bg-slate-100"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Approve"
                      className="flex h-6 w-6 items-center justify-center rounded text-emerald-600 hover:bg-emerald-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Delete"
                      className="flex h-6 w-6 items-center justify-center rounded text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Print"
                      className="flex h-6 w-6 items-center justify-center rounded text-slate-600 hover:bg-slate-100"
                    >
                      <Printer className="h-3.5 w-3.5" />
                    </button>

                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-2 border-t border-slate-100 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[10px] text-slate-500">
          Showing 1 to 5 of 5 records
        </p>

        <div className="flex items-center gap-1">
          <button
            type="button"
            className="h-7 rounded border border-slate-200 px-2 text-[10px] text-slate-500"
          >
            Previous
          </button>

          <button
            type="button"
            className="h-7 w-7 rounded bg-[#042e41] text-[10px] font-semibold text-white"
          >
            1
          </button>

          <button
            type="button"
            className="h-7 rounded border border-slate-200 px-2 text-[10px] text-slate-500"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
};

/* Small custom icon */
const WalletIcon = () => {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-4 w-4 text-[#042e41]"
    >
      <rect x="3" y="5" width="18" height="15" rx="2" />
      <path d="M3 8h18" />
      <path d="M16 13h3" />
    </svg>
  );
};

export default AdvancePaymentList;