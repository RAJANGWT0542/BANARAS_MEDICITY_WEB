function formatDate(date) {
  if (!date) return "-";

  const [year, month, day] = String(date).split("T")[0].split("-");
  return year && month && day ? `${day}-${month}-${year}` : date;
}

function formatAmount(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

function ExpenseDetails({ expense }) {
  const details = [
    ["Claim No.", expense.claimNo],
    ["Claim Date", formatDate(expense.claimDate)],
    ["Employee ID", expense.employeeId],
    ["Employee Name", expense.employeeName],
    ["Department", expense.department],
    ["Expense Type", expense.expenseType],
    ["Expense Category", expense.category],
    ["Expense Date", formatDate(expense.expenseDate)],
    ["Payment Mode", expense.paymentMode],
    ["Amount", formatAmount(expense.amount)],
    ["Purpose", expense.purpose],
    ["Project / Client", expense.project],
    ["Description / Remarks", expense.remarks],
    ["Status", expense.status],
    ["Approved By", expense.approvedBy],
  ];

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className="grid grid-cols-1 divide-y divide-gray-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        {details.map(([label, value]) => (
          <div
            key={label}
            className="grid grid-cols-[140px_10px_minmax(0,1fr)] gap-2 border-b border-gray-100 px-3 py-3"
          >
            <span className="text-xs text-gray-500">{label}</span>
            <span className="text-xs text-gray-400">:</span>
            <span className="break-words text-xs font-medium text-[#042e41]">
              {value || "-"}
            </span>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-100 px-4 py-3">
        <h3 className="mb-2 text-xs font-semibold text-gray-600">
          Attachments
        </h3>
        {expense.attachments?.length ? (
          <ul className="space-y-1">
            {expense.attachments.map((attachment, index) => {
              const attachmentName =
                typeof attachment === "string"
                  ? attachment
                  : attachment?.FileName ||
                    attachment?.fileName ||
                    attachment?.name ||
                    `Attachment ${index + 1}`;

              return (
                <li
                  key={`${attachmentName}-${index}`}
                  className="break-words text-xs text-[#042e41]"
                >
                  {attachmentName}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-xs text-gray-500">No attachments</p>
        )}
      </div>
    </div>
  );
}

export default ExpenseDetails;
