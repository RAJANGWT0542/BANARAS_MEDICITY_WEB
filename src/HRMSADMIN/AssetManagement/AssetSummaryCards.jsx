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
    icon: FiPackage,
    iconColor: "text-[#042e41]",
    iconBg: "bg-[#e5eef2]",
  },
  {
    key: "assigned",
    title: "Assigned Assets",
    icon: FiUsers,
    iconColor: "text-blue-600",
    iconBg: "bg-blue-100",
  },
  {
    key: "available",
    title: "Available Assets",
    icon: FiCheckCircle,
    iconColor: "text-green-600",
    iconBg: "bg-green-100",
  },
  {
    key: "repair",
    title: "Under Repair",
    icon: FiTool,
    iconColor: "text-amber-600",
    iconBg: "bg-amber-100",
  },
];

export default function AssetSummaryCards({ summary }) {
  return (
    <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {cardsConfig.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.key}
            className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
          >
            {/* Icon */}
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${card.iconBg} ${card.iconColor}`}
            >
              <Icon size={23} />
            </div>

            {/* Title and Value */}
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-500">
                {card.title}
              </p>

              <h3 className="mt-1 break-words text-lg font-bold text-[#042e41]">
                {summary[card.key] ?? 0}
              </h3>
            </div>
          </div>
        );
      })}
    </div>
  );
}
