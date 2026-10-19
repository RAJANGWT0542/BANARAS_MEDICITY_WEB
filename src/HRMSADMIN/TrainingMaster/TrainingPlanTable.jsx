
import {
  FiCalendar,
  FiEye,
  FiEdit2,
  FiTrash2,
} from "react-icons/fi";
import { FiCheck, FiClock, FiChevronDown, FiChevronUp } from "react-icons/fi";
import { useState } from "react";

function TrainingPlanTable({ trainings = [], onEdit, onDelete, onStatusChange,}) {

  const [openStatusId, setOpenStatusId] = useState(null);

  function formatDate(date) {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function getTypeStyle(type) {
    const typeColors = {
      Induction: "bg-emerald-100 text-emerald-700",
      Technical: "bg-sky-100 text-sky-700",
      Compliance: "bg-amber-100 text-amber-700",
      Safety: "bg-rose-100 text-rose-700",
      "Soft Skills": "bg-violet-100 text-violet-700",
      Management: "bg-[#e5eef2] text-[#042e41]",
    };

    return typeColors[type] || "bg-gray-100 text-gray-700";
  }

  return (
    <div className="h-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-4">
        <FiCalendar className="text-[#042e41]" size={19} />

        <h2 className="font-bold text-[#042e41]">
          Training Master Plan List
        </h2>

        <span className="ml-auto rounded-full bg-[#e5eef2] px-2.5 py-1 text-xs font-semibold text-[#042e41]">
          {trainings.length}
        </span>
      </div>

      {/* Table */}
      <div className="max-h-[430px] overflow-auto">
        <table className="w-full min-w-[1000px] text-left text-xs">
          <thead className="bg-[#e5eef2] text-[#042e41]">
            <tr>
              <th className="px-3 py-3">#</th>
              <th className="px-3 py-3">Training Title</th>
              <th className="px-3 py-3">Dept.</th>
              <th className="px-3 py-3">Training Type</th>
              <th className="px-3 py-3">Mode</th>
              <th className="px-3 py-3">Start Date</th>
              <th className="px-3 py-3">End Date</th>
              <th className="px-3 py-3">Trainer</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Actions</th>
            </tr>
          </thead>


          <tbody className="divide-y divide-gray-100">
            {trainings.length > 0 ? (
              trainings.map((item, index) => (
                <tr
                  key={item.id ?? index}
                  className="hover:bg-gray-50"
                >
                  <td className="px-3 py-3">
                    {index + 1}
                  </td>

                  <td className="min-w-40 px-3 py-3 font-medium text-gray-800">
                    {item.title || "-"}
                  </td>

                  <td className="px-3 py-3">
                    {item.department || "-"}
                  </td>

                  <td className="px-3 py-3">
                    <span
                      className={`rounded-md px-2 py-1 font-medium ${getTypeStyle(
                        item.type
                      )}`}
                    >
                      {item.type || "-"}
                    </span>
                  </td>

                  <td className="px-3 py-3">
                    {item.mode || "-"}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">
                    {formatDate(item.startDate)}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">
                    {formatDate(item.endDate)}
                  </td>

                  <td className="px-3 py-3">
                    {item.trainer || "-"}
                  </td>

             
<td className="relative px-3 py-3">
  <div className="relative inline-block">
    <button
      type="button"
      onClick={() =>
        setOpenStatusId(
          openStatusId === item.id ? null : item.id
        )
      }
      className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
        item.status === "Approved"
          ? "bg-green-100 text-green-700"
          : "bg-amber-100 text-amber-700"
      }`}
    >
      {item.status || "Pending"}

      {openStatusId === item.id ? (
        <FiChevronUp size={12} />
      ) : (
        <FiChevronDown size={12} />
      )}
    </button>

    {openStatusId === item.id && (
      <div className="absolute right-0 top-full z-50 mt-2 w-28 rounded-md border border-gray-200 bg-white py-1 shadow-lg">
        <button
          type="button"
          onClick={() => {
            onStatusChange?.(item.id, "Approved");
            setOpenStatusId(null);
          }}
          className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50"
        >
          <FiCheck className="text-green-600" size={14} />
          Approved
        </button>

        <button
          type="button"
          onClick={() => {
            onStatusChange?.(item.id, "Pending");
            setOpenStatusId(null);
          }}
          className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50"
        >
          <FiClock className="text-amber-600" size={14} />
          Pending
        </button>
      </div>
    )}
  </div>
</td>

                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        title="View training"
                        onClick={() => onEdit?.(item)}
                        className="rounded-md p-1.5 text-gray-500 hover:bg-[#e5eef2] hover:text-[#042e41]"
                      >
                        <FiEye size={15} />
                      </button>

                      <button
                        type="button"
                        title="Edit training"
                        onClick={() => onEdit?.(item)}
                        className="rounded-md p-1.5 text-gray-500 hover:bg-[#e5eef2] hover:text-[#042e41]"
                      >
                        <FiEdit2 size={15} />
                      </button>

                      <button
                        type="button"
                        title="Delete training"
                        onClick={() => onDelete?.(item.id)}
                        className="rounded-md p-1.5 text-red-500 hover:bg-red-50"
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
                  colSpan={10}
                  className="px-4 py-10 text-center text-gray-500"
                >
                  No training plans found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TrainingPlanTable;
