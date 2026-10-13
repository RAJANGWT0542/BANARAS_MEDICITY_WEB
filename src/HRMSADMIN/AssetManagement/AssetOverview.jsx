
import { FiPackage, FiPlus, FiUsers } from "react-icons/fi";

export default function AssetOverview({ summary, onAddAsset, onViewAssigned }) {
  const assignedPercentage = summary.total
    ? Math.round((summary.assigned / summary.total) * 100)
    : 0;

  const distribution = [
    {
      label: "Assigned",
      count: summary.assigned,
      color: "bg-blue-500",
    },
    {
      label: "Available",
      count: summary.available,
      color: "bg-emerald-500",
    },
    {
      label: "Under Repair",
      count: summary.repair,
      color: "bg-amber-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Asset allocation overview */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">
              Asset Overview
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Current allocation across the organization
            </p>
          </div>

          <FiPackage size={22} className="text-gray-400" />
        </div>

        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-gray-600">Assigned Assets</span>
            <span className="font-semibold text-gray-900">
              {assignedPercentage}%
            </span>
          </div>

          <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-[#042e41] transition-all"
              style={{ width: `${assignedPercentage}%` }}
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          {distribution.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-gray-100 p-3"
            >
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${item.color}`} />
                <span className="text-xs text-gray-500">
                  {item.label}
                </span>
              </div>

              <p className="mt-2 text-xl font-bold text-gray-900">
                {item.count}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div className="rounded-xl bg-[#042e41] p-5 text-white shadow-sm">
        <h2 className="font-semibold">Quick Actions</h2>

        <p className="mt-2 text-sm leading-6 text-white/70">
          Manage company equipment and employee assignments.
        </p>

        <div className="mt-5 space-y-3">
          <button
            onClick={onAddAsset}
            className="flex w-full items-center gap-3 rounded-lg bg-white/10 p-3 text-left transition hover:bg-white/20"
          >
            <span className="rounded-lg bg-white/10 p-2">
              <FiPlus size={18} />
            </span>

            <span>
              <span className="block text-sm font-medium">
                Add New Asset
              </span>
              <span className="mt-1 block text-xs text-white/60">
                Register company equipment
              </span>
            </span>
          </button>

          <button
            onClick={onViewAssigned}
            className="flex w-full items-center gap-3 rounded-lg bg-white/10 p-3 text-left transition hover:bg-white/20"
          >
            <span className="rounded-lg bg-white/10 p-2">
              <FiUsers size={18} />
            </span>

            <span>
              <span className="block text-sm font-medium">
                View Assigned Assets
              </span>
              <span className="mt-1 block text-xs text-white/60">
                See assets held by employees
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
