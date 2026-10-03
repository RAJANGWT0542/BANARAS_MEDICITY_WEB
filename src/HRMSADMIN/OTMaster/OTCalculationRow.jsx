import { MoreVertical } from "lucide-react";

const OTCalculationRow = ({ employee, serialNumber }) => {
  const isApproved = employee.status === "Approved";

  return (
    <tr className="border-b border-slate-100 text-xs text-slate-700 hover:bg-slate-50">
      {/* Checkbox */}
      <td className="px-3 py-2.5">
        <input
          type="checkbox"
          className="h-3.5 w-3.5 accent-[#042e41]"
        />
      </td>

      {/* S.No */}
      <td className="px-3 py-2.5">
        {serialNumber}
      </td>

      {/* Employee ID */}
      <td className="px-3 py-2.5 font-medium text-[#042e41]">
        {employee.employeeId}
      </td>

      {/* Employee Name */}
      <td className="px-3 py-2.5 font-medium text-slate-800">
        {employee.name}
      </td>

      {/* Department */}
      <td className="px-3 py-2.5">
        {employee.department}
      </td>

      {/* Date */}
      <td className="px-3 py-2.5 whitespace-nowrap">
        {employee.date}
      </td>

      {/* Day */}
      <td className="px-3 py-2.5">
        {employee.day}
      </td>

      {/* In Time */}
      <td className="px-3 py-2.5 whitespace-nowrap">
        {employee.inTime}
      </td>

      {/* Out Time */}
      <td className="px-3 py-2.5 whitespace-nowrap">
        {employee.outTime}
      </td>

      {/* OT Hours */}
      <td className="px-3 py-2.5 font-semibold text-[#042e41]">
        {employee.otHours}
      </td>

      {/* OT Rate */}
      <td className="px-3 py-2.5">
        {employee.otRate}
      </td>

      {/* OT Amount */}
      <td className="px-3 py-2.5 font-semibold text-slate-800">
        {employee.otAmount}
      </td>

      {/* Status */}
      <td className="px-3 py-2.5">
        <span
          className={`inline-flex rounded-full px-2 py-1 text-[10px] font-medium ${
            isApproved
              ? "bg-green-100 text-green-700"
              : "bg-amber-100 text-amber-700"
          }`}
        >
          {employee.status}
        </span>
      </td>

      {/* Action */}
      <td className="px-3 py-2.5 text-center">
        <button
          type="button"
          className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#042e41]"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
      </td>
    </tr>
  );
};

export default OTCalculationRow;