import React, { useEffect, useState } from "react";
import { getLatestRecentAppliedLeave, getTodayEmployeeDetailsApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";
import { Link } from "react-router-dom";
import GlobalLoader from "../../components/GlobalLoader";

function StatCards() {
  const { user } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentLeaveData, setRecentLeaveData] = useState([]);

  const payload = {
    companyId,
    branchId,
  };

  useEffect(() => {
    if (!companyId || !branchId) return;
    getEmployeeDetails();
    getRecetLeave();
  }, [companyId, branchId]);

  const getEmployeeDetails = async () => {
    try {
      setLoading(true);
      const response = await getTodayEmployeeDetailsApi(payload);
      if (response?.data) {
        setDashboardData(response.data);
      }
    } catch (error) {
      console.error("Error fetching employee details:", error);
    } finally {
      setLoading(false);
    }
  };

  const getRecetLeave = async () => {
    try {
      const response = await getLatestRecentAppliedLeave(companyId, branchId);
      console.log("recent app:", response);
      setRecentLeaveData(response.data);
    } catch (error) {
      console.log("error", error);
    }
  };

  if (loading) {
    return <GlobalLoader fullScreen message="Loading dashboard..." />;
  }

  const cards = [
    {
      to: "/today-all-employee",
      label: "Total Employees",
      value: dashboardData?.TotalEmployees || 0,
      iconBg: "bg-teal-50",
      iconColor: "text-teal-600",
      valueColor: "text-slate-800",
      labelColor: "text-slate-500",
      hoverBorder: "hover:border-teal-300",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
      ),
    },
    {
      to: "/today-present-employee",
      label: "Present Today",
      value: dashboardData?.PresentToday || 0,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      valueColor: "text-slate-800",
      labelColor: "text-slate-500",
      hoverBorder: "hover:border-emerald-300",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      to: "/today-absent-employee",
      label: "Absent Today",
      value: dashboardData?.AbsentToday || 0,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
      valueColor: "text-slate-800",
      labelColor: "text-slate-500",
      hoverBorder: "hover:border-rose-300",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
            d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      to: "/today-onleave-employee",
      label: "On Leave",
      value: dashboardData?.OnLeave || 0,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      valueColor: "text-slate-800",
      labelColor: "text-slate-500",
      hoverBorder: "hover:border-amber-300",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
  ];

  return (
    <div className="mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-2">
        {cards.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className={`group flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm transition-all duration-300 hover:shadow-md ${card.hoverBorder}`}
          >
            {/* Left: label + value */}
            <div className="min-w-0">
              <p
                className={`text-[11px] font-semibold uppercase tracking-wide ${card.labelColor}`}
              >
                {card.label}
              </p>

              <p className={`mt-1 text-2xl font-bold leading-none ${card.valueColor}`}>
                {card.value}
              </p>
            </div>

            {/* Right: icon */}
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${card.iconBg} ${card.iconColor} transition-transform duration-300 group-hover:scale-110`}
            >
              {card.icon}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default StatCards;