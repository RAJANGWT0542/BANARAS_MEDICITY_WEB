
import { FiEye } from "react-icons/fi";

function ExpensePreview({ formData }) {
  // Format date as DD-MM-YYYY
  function formatDate(date) {
    if (!date) return "-";

    const [year, month, day] = date.split("-");
    return `${day}-${month}-${year}`;
  }

  // Format amount in Indian currency
  function formatAmount(amount) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  }

  const details = [
    {
      label: "Employee Name",
      value: formData.employeeName,
    },
    {
      label: "Department",
      value: formData.department,
    },
    {
      label: "Expense Category",
      value: formData.category,
    },
    {
      label: "Expense Date",
      value: formatDate(formData.expenseDate),
    },
    {
      label: "Purpose",
      value: formData.purpose,
    },
    {
      label: "Amount",
      value: formatAmount(formData.amount),
    },
    {
      label: "Status",
      value: formData.status || "Pending",
    },
    {
      label: "Remarks",
      value: formData.remarks,
    },
  ];

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">

      {/* Preview heading */}
      <div className="flex items-center gap-2 bg-[#e5eef2] px-4 py-3">
        <FiEye size={17} className="text-[#042e41]" />

        <h3 className="text-sm font-bold text-[#042e41]">
          Expense Preview
        </h3>
      </div>

      {/* Preview details */}
      <div className="grid grid-cols-1 divide-y divide-gray-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">

        {details.map((item) => (
          <div
            key={item.label}
            className="grid grid-cols-[120px_10px_minmax(0,1fr)] gap-2 border-b border-gray-100 px-3 py-2.5"
          >
            <span className="text-xs text-gray-500">
              {item.label}
            </span>

            <span className="text-xs text-gray-400">:</span>

            <span className="break-words text-xs font-medium text-[#042e41]">
              {item.value || "-"}
            </span>
          </div>
        ))}

      </div>

      {/* Attachment count */}
      <div className="border-t border-gray-100 px-4 py-2.5 text-xs text-gray-500">
        Attached files: {formData.attachments?.length || 0}
      </div>

    </div>
  );
}

export default ExpensePreview;
