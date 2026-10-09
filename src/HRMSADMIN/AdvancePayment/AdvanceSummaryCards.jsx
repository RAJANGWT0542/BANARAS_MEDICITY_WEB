import {
  Clock3,
  CheckCircle2,
  WalletCards,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

import { useEffect, useState } from "react";
import { getAdvanceDashboardApi } from "../../../Api/hrms";

const summaryData = [
  {
    title: "Pending Requests",
    key: "PendingRequests",
    link: "View Pending",
    icon: Clock3,
    bg: "bg-[#042e41]/5",
    iconBg: "bg-[#042e41]",
    iconColor: "text-white",
  },
  {
    title: "Approved Advances",
    key: "ApprovedAdvances",
    link: "View Approved",
    icon: CheckCircle2,
    bg: "bg-emerald-50",
    iconBg: "bg-emerald-500",
    iconColor: "text-white",
  },
  {
    title: "Paid Advances",
    key: "PaidAdvances",
    link: "View Details",
    icon: WalletCards,
    bg: "bg-orange-50",
    iconBg: "bg-orange-500",
    iconColor: "text-white",
    isAmount: true,
  },
  {
    title: "Outstanding Balance",
    key: "OutstandingBalance",
    link: "View Outstanding",
    icon: AlertCircle,
    bg: "bg-red-50",
    iconBg: "bg-red-500",
    iconColor: "text-white",
    isAmount: true,
  },
];

const AdvanceSummaryCards = ({ refreshKey }) => {
  const [dashboardData, setDashboardData] = useState({
    PendingRequests: 0,
    ApprovedAdvances: 0,
    PaidAdvances: 0,
    OutstandingBalance: 0,
  });

  useEffect(() => {
    const fetchAdvanceDashboard = async () => {
      try {
        const response = await getAdvanceDashboardApi();

        if (response?.status === 1 && response?.data) {
          setDashboardData(response.data);
        }
      } catch (error) {
        console.error("ADVANCE DASHBOARD API ERROR:", error);
      }
    };

    fetchAdvanceDashboard();
  }, [refreshKey]);

  const formatValue = (value, isAmount = false) => {
    const number = Number(value ?? 0);

    return isAmount
      ? `₹ ${number.toLocaleString("en-IN")}`
      : number.toLocaleString("en-IN");
  };

  return (
    <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {summaryData.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className={`rounded-lg border border-slate-200 ${item.bg} p-3 shadow-sm`}
          >
            <div className="flex items-center gap-3">
              {/* Icon */}
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${item.iconBg}`}
              >
                <Icon className={`h-5 w-5 ${item.iconColor}`} />
              </div>

              {/* Content */}
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-slate-600">
                  {item.title}
                </p>

                <p className="mt-0.5 truncate text-lg font-bold text-[#042e41]">
                  {formatValue(
                    dashboardData[item.key],
                    item.isAmount
                  )}
                </p>

                <button
                  type="button"
                  className="mt-1 flex items-center gap-1 text-[10px] font-medium text-[#042e41] hover:underline"
                >
                  {item.link}
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AdvanceSummaryCards;
