import { Import } from 'lucide-react';
import { FiCheck, FiClock, FiX, FiChevronDown } from 'react-icons/fi';
import { useState } from 'react';
import { FiEye, FiEdit2, FiTrash2 } from 'react-icons/fi';

function getStatusClass(status) {
  if (status === 'Approved') {
    return 'bg-green-100 text-green-700';
  }

  if (status === 'Pending') {
    return 'bg-yellow-100 text-yellow-700';
  }

  if (status === 'Rejected') {
    return 'bg-red-100 text-red-700';
  }

  return 'bg-gray-100 text-gray-600';
}

function ExpenseTable({ expenses, onView, onEdit, onDelete, onStatusUpdate }) {
  function formatDate(date) {
    if (!date) return '-';

    const datePart = date.split('T')[0];
    const [year, month, day] = datePart.split('-');

    return `${year}-${month}-${day}`;
  }

  function formatAmount(amount) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount || 0);
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      <div className="overflow-auto max-h-[500px]">
        <table className="w-full min-w-[1200px] text-left text-xs">
          <thead className="text-[#042e41]">
            <tr>
              <th className="sticky top-0 z-10 bg-[#e5eef2] px-3 py-3">#</th>
              <th className="sticky top-0 z-10 bg-[#e5eef2] px-3 py-3">Claim No.</th>
              <th className="sticky top-0 z-10 bg-[#e5eef2] px-3 py-3">Claim Date</th>
              <th className="sticky top-0 z-10 bg-[#e5eef2] px-3 py-3">Employee ID</th>
              <th className="sticky top-0 z-10 bg-[#e5eef2] px-3 py-3">Employee Name</th>
              <th className="sticky top-0 z-10 bg-[#e5eef2] px-3 py-3">Department</th>
              <th className="sticky top-0 z-10 bg-[#e5eef2] px-3 py-3">Category</th>
              <th className="sticky top-0 z-10 bg-[#e5eef2] px-3 py-3">Purpose</th>
              <th className="sticky top-0 z-10 bg-[#e5eef2] px-3 py-3 text-right">Amount</th>
              <th className="sticky top-0 z-10 bg-[#e5eef2] px-3 py-3">Status</th>
              <th className="sticky top-0 z-10 bg-[#e5eef2] px-3 py-3">Approved By</th>
              <th className="sticky top-0 z-10 bg-[#e5eef2] px-3 py-3">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {expenses.length > 0 ? (
              expenses.map((expense, index) => (
                <tr key={expense.id} className="transition hover:bg-gray-50">
                  <td className="px-3 py-3">{index + 1}</td>

                  <td className="whitespace-nowrap px-3 py-3 font-medium text-[#042e41]">
                    {expense.claimNo}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">{formatDate(expense.claimDate)}</td>

                  <td className="px-3 py-3">{expense.employeeId}</td>

                  <td className="whitespace-nowrap px-3 py-3">{expense.employeeName}</td>

                  <td className="whitespace-nowrap px-3 py-3">{expense.department}</td>

                  <td className="whitespace-nowrap px-3 py-3">{expense.category}</td>

                  <td className="max-w-48 truncate px-3 py-3" title={expense.purpose}>
                    {expense.purpose}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3 text-right font-semibold">
                    {formatAmount(expense.amount)}
                  </td>

                  <td className="px-3 py-3">
                    <ExpenseStatusDropdown expense={expense} onStatusUpdate={onStatusUpdate} />
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">{expense?.approvedBy}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        title="View Expense"
                        onClick={() => onView(expense)}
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
                <td colSpan={12} className="px-4 py-10 text-center text-sm text-gray-500">
                  No expense records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ExpenseStatusDropdown({ expense, onStatusUpdate }) {
  const [isOpen, setIsOpen] = useState(false);

  const statuses = [
    {
      label: 'Approved',
      icon: FiCheck,
      color: 'text-green-700',
      iconColor: 'text-green-600',
    },
    {
      label: 'Pending',
      icon: FiClock,
      color: 'text-amber-700',
      iconColor: 'text-amber-600',
    },
    {
      label: 'Rejected',
      icon: FiX,
      color: 'text-red-700',
      iconColor: 'text-red-600',
    },
  ];

  const currentStatus = statuses.find((item) => item.label === expense.status) || statuses[1];

  const handleStatusChange = async (status) => {
    setIsOpen(false);

    if (status === expense.status) return;

    await onStatusUpdate(expense, status);
  };

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`inline-flex items-center gap-1 min-w-20 justify-center rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
          expense.status
        )}`}
      >
        {expense.status}
        <FiChevronDown size={12} />
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close status menu"
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute right-0 top-full z-20 mt-1 min-w-[130px] rounded-md border border-gray-200 bg-white py-1 shadow-lg">
            {statuses.map((item) => {
              const Icon = item.icon;
              const isSelected = expense.status === item.label;

              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleStatusChange(item.label)}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-xs hover:bg-gray-50 ${
                    isSelected ? 'font-semibold' : 'font-normal'
                  } ${item.color}`}
                >
                  <Icon size={14} className={item.iconColor} />
                  {item.label}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default ExpenseTable;
