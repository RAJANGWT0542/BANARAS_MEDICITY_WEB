import {
  FiCalendar,
  FiEye,
  FiEdit2,
  FiTrash2,
} from "react-icons/fi";

function TrainingPlanTable({ trainings, onEdit, onDelete }) {
  function formatDate(date) {
    if (!date) return "-";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function getStatusStyle(status) {
    const styles = {
      Completed: "bg-green-100 text-green-700",
      Ongoing: "bg-teal-100 text-teal-700",
      Scheduled: "bg-amber-100 text-amber-700",
      Planned: "bg-gray-100 text-gray-700",
    };

    return styles[status] || "bg-gray-100 text-gray-600";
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

      <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-4">
        <FiCalendar className="text-[#042e41]" size={19} />

        <h2 className="font-bold text-[#042e41]">
          Training Master Plan List
        </h2>

        <span className="ml-auto rounded-full bg-[#e5eef2] px-2.5 py-1 text-xs font-semibold text-[#042e41]">
          {trainings.length}
        </span>
      </div>

      <div className="overflow-auto max-h-[430px]">
        <table className="w-full min-w-[850px] text-left text-xs">

          <thead className="bg-[#e5eef2] text-[#042e41]">
            <tr>
              <th className="px-3 py-3">#</th>
              <th className="px-3 py-3">Training Title</th>
              <th className="px-3 py-3">Dept.</th>
              <th className="px-3 py-3">Training Type</th>
              <th className="px-3 py-3">Mode</th>
              <th className="px-3 py-3">Start Date</th>
              <th className="px-3 py-3">End Date</th>
              <th className="px-3 py-3">Employees</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {trainings.length > 0 ? (
              trainings.map((item, index) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-3 py-3">{index + 1}</td>

                  <td className="min-w-40 px-3 py-3 font-medium text-gray-800">
                    {item.title}
                  </td>

                  <td className="px-3 py-3">{item.department}</td>

                  <td className="px-3 py-3">
                    <span className={`rounded-md px-2 py-1 font-medium ${getTypeStyle(item.type)}`}>
                      {item.type}
                    </span>
                  </td>

                  <td className="px-3 py-3">{item.mode}</td>

                  <td className="whitespace-nowrap px-3 py-3">
                    {formatDate(item.startDate)}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3">
                    {formatDate(item.endDate)}
                  </td>

                  <td className="px-3 py-3 text-center">
                    {item.employees}
                  </td>

                  <td className="px-3 py-3">
                    <span className={`whitespace-nowrap rounded-full px-2.5 py-1 font-semibold ${getStatusStyle(item.status)}`}>
                      {item.status}
                    </span>
                  </td>

                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        title="View training"
                        onClick={() => onEdit(item)}
                        className="rounded-md p-1.5 text-gray-500 hover:bg-[#e5eef2] hover:text-[#042e41]"
                      >
                        <FiEye size={15} />
                      </button>

                      <button
                        type="button"
                        title="Edit training"
                        onClick={() => onEdit(item)}
                        className="rounded-md p-1.5 text-gray-500 hover:bg-[#e5eef2] hover:text-[#042e41]"
                      >
                        <FiEdit2 size={15} />
                      </button>

                      <button
                        type="button"
                        title="Delete training"
                        onClick={() => onDelete(item.id)}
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
                <td colSpan={10} className="px-4 py-10 text-center text-gray-500">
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
