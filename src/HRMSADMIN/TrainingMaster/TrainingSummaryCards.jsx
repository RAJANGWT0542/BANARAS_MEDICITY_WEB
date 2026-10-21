
import {
  FiUsers,
  FiBookOpen,
  FiPlayCircle,
  FiCheckCircle,
  FiBarChart2,
} from "react-icons/fi";

const cardsConfig = [
  {
    key: "totalEmployees",
    title: "Total Employees",
    icon: FiUsers,
    iconColor: "text-[#042e41]",
    iconBg: "bg-[#e5eef2]",
    note: "Active Employees",
  },
  {
    key: "plannedTrainings",
    title: "Planned Trainings",
    icon: FiBookOpen,
    iconColor: "text-[#042e41]",
    iconBg: "bg-[#e5eef2]",
    note: "Available Plans",
  },
  {
    key: "ongoingTrainings",
    title: "Ongoing Trainings",
    icon: FiPlayCircle,
    iconColor: "text-amber-600",
    iconBg: "bg-amber-100",
    note: "In Progress",
  },
  {
    key: "completedTrainings",
    title: "Completed Trainings",
    icon: FiCheckCircle,
    iconColor: "text-green-600",
    iconBg: "bg-green-100",
    note: "Completed Plans",
  },
  {
    key: "completionRate",
    title: "Completion Rate",
    icon: FiBarChart2,
    iconColor: "text-[#042e41]",
    iconBg: "bg-[#e5eef2]",
    note: "Training completion",
  },
];

export default function TrainingSummaryCards({
  totalEmployees,
  plannedTrainings,
  ongoingTrainings,
  completedTrainings,
  completionRate,
  isLoading = false,
}) {
  const summary = {
    totalEmployees,
    plannedTrainings,
    ongoingTrainings,
    completedTrainings,
    completionRate,
  };

  return (
    <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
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
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-gray-500">
                {card.title}
              </p>

              <h3 className="mt-1 break-words text-lg font-bold text-[#042e41]">
                {isLoading ? (
                  <span className="inline-block h-6 w-12 animate-pulse rounded bg-gray-200" />
                ) : card.key === "completionRate" ? (
                  `${String(summary[card.key] ?? 0).replace("%", "")}%`
                ) : (
                  summary[card.key] ?? 0
                )}
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                {card.note}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
