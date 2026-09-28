const statusStyles = {
  Completed: "bg-emerald-100 text-emerald-700",
  "In Progress": "bg-blue-100 text-blue-700",
  Scheduled: "bg-amber-100 text-amber-700",
  Pending: "bg-slate-100 text-slate-600",
};

const TrainingDevelopment = ({ trainings = [], onViewAll }) => {
  return (
    <section className="h-full rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-3">
        <h3 className="text-sm font-bold text-slate-800">
          Training & Development
        </h3>
        
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-medium text-blue-600 hover:underline"
        >
          View All
        </button>
      </div>

      <div className="overflow-x-auto p-3">
        <table className="w-full min-w-[320px] border-collapse text-left">
          <thead>
            <tr className="bg-slate-50 text-[10px] text-slate-600">
              <th className="px-2 py-2 font-semibold">Date</th>
              <th className="px-2 py-2 font-semibold">Training Program</th>
              <th className="px-2 py-2 font-semibold">Status</th>
            </tr>
          </thead>

          <tbody>
            {trainings.length > 0 ? (
              trainings.map((training, index) => (
                <tr key={training.id ?? index} className="border-t border-slate-100">
                  <td className="whitespace-nowrap px-2 py-2 text-[10px] text-slate-600">
                    {training.date || "—"}
                  </td>

                  <td className="px-2 py-2 text-[10px] text-slate-700">
                    {training.program || "—"}
                  </td>

                  <td className="px-2 py-2">
                    <span
                      className={`whitespace-nowrap rounded px-2 py-1 text-[9px] font-medium ${
                        statusStyles[training.status] ||
                        "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {training.status || "—"}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3} className="px-2 py-6 text-center text-xs text-slate-500">
                  No training records available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default TrainingDevelopment;
