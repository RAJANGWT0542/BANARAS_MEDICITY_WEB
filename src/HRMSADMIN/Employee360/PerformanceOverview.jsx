const PerformanceOverview = ({ performance = {}, onViewDetails }) => {
  const points = performance.monthlyScores || [];
  const maxScore = Math.max(5, ...points.map((item) => Number(item.score) || 0));

  return (
    <section className="h-full rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-3">
        <h3 className="text-sm font-bold text-slate-800">Performance Overview</h3>

        <button
          type="button"
          onClick={onViewDetails}
          className="text-xs font-medium text-blue-600 hover:underline"
        >
          View Details
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 p-3 sm:grid-cols-[minmax(0,1fr)_110px]">
        <div className="min-w-0">
          <div className="flex h-28 items-end gap-1 border-b border-l border-slate-200 px-2">
            {points.length > 0 ? (
              points.map((item, index) => {
                const score = Math.max(0, Number(item.score) || 0);
                const height = Math.min(100, (score / maxScore) * 100);

                return (
                  <div
                    key={`${item.month}-${index}`}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                  >
                    <div className="mb-1 text-[9px] text-slate-500">
                      {score}
                    </div>

                    <div
                      className="w-full max-w-5 rounded-t-sm bg-blue-500"
                      style={{ height: `${height}%` }}
                      title={`${item.month}: ${score}`}
                    />

                    <span className="mt-1 text-[8px] text-slate-500">
                      {item.month}
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="m-auto text-xs text-slate-400">
                No performance data
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-[10px] text-slate-500">Current Rating</p>
            <p className="text-xl font-bold text-slate-800">
              {performance.rating ?? "—"}
              <span className="text-xs font-normal text-slate-500"> / 5</span>
            </p>
            <p className="text-[10px] text-emerald-600">
              {performance.ratingLabel || ""}
            </p>
          </div>

          <div>
            <p className="text-[10px] text-slate-500">Last Appraisal</p>
            <p className="text-sm font-semibold text-slate-800">
              {performance.lastAppraisal || "—"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PerformanceOverview;
