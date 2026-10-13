
import {
  FiPackage,
  FiUsers,
  FiCheckCircle,
  FiTool,
} from "react-icons/fi";

const cardsConfig = [
  {
    key: "total",
    title: "Total Assets",
    description: "All registered assets",
    icon: FiPackage,
    iconClass: "bg-slate-100 text-slate-700",
  },
  {
    key: "assigned",
    title: "Assigned Assets",
    description: "Currently with employees",
    icon: FiUsers,
    iconClass: "bg-blue-50 text-blue-700",
  },
  {
    key: "available",
    title: "Available Assets",
    description: "Ready to be assigned",
    icon: FiCheckCircle,
    iconClass: "bg-emerald-50 text-emerald-700",
  },
  {
    key: "repair",
    title: "Under Repair",
    description: "Maintenance required",
    icon: FiTool,
    iconClass: "bg-amber-50 text-amber-700",
  },
];

export default function AssetSummaryCards({ summary }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cardsConfig.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.key}
            className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {card.title}
                </p>

                <h2 className="mt-3 text-3xl font-bold text-gray-900">
                  {summary[card.key]}
                </h2>
              </div>

              <div className={`rounded-xl p-3 ${card.iconClass}`}>
                <Icon size={22} />
              </div>
            </div>

            <p className="mt-4 text-xs text-gray-500">
              {card.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
