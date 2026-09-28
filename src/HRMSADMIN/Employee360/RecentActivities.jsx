const activityColors = [
  "bg-emerald-500",
  "bg-rose-500",
  "bg-blue-500",
  "bg-violet-500",
  "bg-amber-400",
];

const RecentActivities = ({ activities = [], onViewAll }) => {
  return (
    <section className="h-full rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-3">
        <h3 className="text-sm font-bold text-slate-800">Recent Activities</h3>

        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-medium text-blue-600 hover:underline"
        >
          View All
        </button>
      </div>

      <div className="space-y-4 p-3">
        {activities.length > 0 ? (
          activities.map((activity, index) => (
            <div key={activity.id ?? index} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  className={`mt-1 h-3 w-3 shrink-0 rounded-full ${
                    activityColors[index % activityColors.length]
                  }`}
                />
                {index !== activities.length - 1 && (
                  <span className="mt-1 min-h-5 w-px flex-1 bg-slate-200" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <p className="text-[10px] text-slate-500">
                    {activity.date || "—"}
                  </p>

                  <p className="text-[10px] text-slate-500">
                    {activity.time || ""}
                  </p>
                </div>

                <p className="mt-1 text-xs font-semibold text-slate-700">
                  {activity.title || "Activity"}
                </p>

                {activity.description && (
                  <p className="mt-0.5 break-words text-[10px] text-slate-500">
                    {activity.description}
                  </p>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="py-6 text-center text-xs text-slate-500">
            No recent activities available.
          </p>
        )}
      </div>
    </section>
  );
};

export default RecentActivities;
