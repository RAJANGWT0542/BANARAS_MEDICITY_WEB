
import {
  FiEye,
  FiEdit2,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

function ExpenseTable({
  expenses,
  page,
  pageSize,
  totalRecords,
  totalPages,
  onPageChange,
  onPageSizeChange,
  onEdit,
  onDelete,
}) {
  function formatDate(date) {
    if (!date) return "-";

    const [year, month, day] = date.split("-");
    return `${day}-${month}-${year}`;
  }

  function formatAmount(amount) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  }

  function getStatusClass(status) {
    if (status === "Approved") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Pending") {
      return "bg-yellow-100 text-yellow-700";
    }

    if (status === "Rejected") {
      return "bg-red-100 text-red-700";
    }

    return "bg-gray-100 text-gray-600";
  }

  const startRecord =
    totalRecords === 0 ? 0 : (page - 1) * pageSize + 1;

  const endRecord = Math.min(page * pageSize, totalRecords);

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">

      {/* Expense Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1200px] text-left text-xs">

          <thead className="bg-[#e5eef2] text-[#042e41]">
            <tr>
              <th className="px-3 py-3">#</th>
              <th className="px-3 py-3">Claim No.</th>
              <th className="px-3 py-3">Claim Date</th>
              <th className="px-3 py-3">Employee ID</th>
              <th className="px-3 py-3">Employee Name</th>
              <th className="px-3 py-3">Department</th>
              <th className="px-3 py-3">Category</th>
              <th className="px-3 py-3">Purpose</th>
              <th className="px-3 py-3 text-right">Amount</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Approved By</th>
              <th className="px-3 py-3">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {expenses.length > 0 ? (
              expenses.map((expense, index) => (
                <tr
                  key={expense.id}
                  className="transition hover:bg-gray-50"
                >
                  <td className="px-3 py-3">
                    {(page - 1) * pageSize + index + 1}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3 font-medium text-[#042e41]">
                    {expense.claimNo}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">
                    {formatDate(expense.claimDate)}
                  </td>

                  <td className="px-3 py-3">
                    {expense.employeeId}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">
                    {expense.employeeName}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">
                    {expense.department}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">
                    {expense.category}
                  </td>

                  <td
                    className="max-w-48 truncate px-3 py-3"
                    title={expense.purpose}
                  >
                    {expense.purpose}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3 text-right font-semibold">
                    {formatAmount(expense.amount)}
                  </td>

                  <td className="px-3 py-3">
                    <span
                      className={`inline-block min-w-20 rounded-full px-3 py-1 text-center font-semibold ${getStatusClass(
                        expense.status
                      )}`}
                    >
                      {expense.status}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">
                    {expense.approvedBy || "-"}
                  </td>

                  {/* Actions */}
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">

                      <button
                        type="button"
                        title="View Expense"
                        onClick={() => onEdit(expense)}
                        className="rounded bg-sky-500 p-2 text-white hover:bg-sky-600"
                      >
                        <FiEye size={15} />
                      </button>

                      <button
                        type="button"
                        title="Edit Expense"
                        onClick={() => onEdit(expense)}
                        className="rounded bg-[#042e41] p-2 text-white hover:bg-[#06445e]"
                      >
                        <FiEdit2 size={15} />
                      </button>

                      <button
                        type="button"
                        title="Delete Expense"
                        onClick={() => onDelete(expense.id)}
                        className="rounded bg-red-500 p-2 text-white hover:bg-red-600"
                      >
                        <FiTrash2 size={15} />
                      </button>

                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={12}
                  className="px-4 py-10 text-center text-sm text-gray-500"
                >
                  No expense records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">

        <p className="text-xs text-gray-600">
          Showing {startRecord} to {endRecord} of {totalRecords} records
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="rounded-md border border-gray-300 p-2 hover:bg-gray-100 disabled:opacity-40"
            aria-label="Previous page"
          >
            <FiChevronLeft size={15} />
          </button>

          <span className="text-xs text-gray-600">
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="rounded-md border border-gray-300 p-2 hover:bg-gray-100 disabled:opacity-40"
            aria-label="Next page"
          >
            <FiChevronRight size={15} />
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-600">
          <label htmlFor="expensePageSize">Rows:</label>

          <select
            id="expensePageSize"
            value={pageSize}
            onChange={(event) =>
              onPageSizeChange(Number(event.target.value))
            }
            className="rounded-md border border-gray-300 bg-white px-2 py-2 outline-none focus:border-[#042e41]"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export default ExpenseTable;
