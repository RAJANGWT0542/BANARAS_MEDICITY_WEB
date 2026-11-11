import React, { useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getTodayEmployeeDetailsApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";
import { Link } from "react-router-dom";
import GlobalLoader from "../../components/GlobalLoader";

const getTodayDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

function StatCards({
  departmentIds: propDepartmentIds,
  branchIds: propBranchIds,
  assignedDeptsLoaded: propAssignedDeptsLoaded,
}) {
  const {
    user,
    refreshKey,
    assignedDepartments,
    allAssignedDepartmentData,
    assignedDeptsLoaded: authAssignedDeptsLoaded,
    fetchAssignDepartmentApi,
    selectedDepartmentIds,
    selectedBranchIds,
    branchesLoaded,
  } = useAuth();

  console.log("dashboardData", propDepartmentIds);

  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const roleName = user?.RoleName;
  const isAdmin = String(roleName || "").trim().toLowerCase() === "admin";

  const assignedDeptsLoaded =
    propAssignedDeptsLoaded !== undefined
      ? propAssignedDeptsLoaded
      : authAssignedDeptsLoaded;

  // Use TopNav selected departmentIds if set, otherwise passed prop or Admin assigned departments (null for Super Admin)
  const departmentIds = useMemo(() => {
    if (selectedDepartmentIds) {
      return selectedDepartmentIds;
    }
    if (propDepartmentIds !== undefined) {
      return propDepartmentIds;
    }
    if (!isAdmin) return null;

    const list =
      Array.isArray(assignedDepartments) && assignedDepartments.length > 0
        ? assignedDepartments
        : Array.isArray(allAssignedDepartmentData)
        ? allAssignedDepartmentData.filter(
            (item) =>
              item.IsAssigned === true ||
              item.IsAssigned === 1 ||
              item.IsAssigned === "true" ||
              item.IsAssigned === "1"
          )
        : [];

    const ids = list
      .map((item) => item.DepartmentId)
      .filter(Boolean)
      .join(",");

    return ids || null;
  }, [
    selectedDepartmentIds,
    propDepartmentIds,
    isAdmin,
    assignedDepartments,
    allAssignedDepartmentData,
  ]);

  const effectiveBranchIds =
    (propBranchIds !== undefined ? propBranchIds : selectedBranchIds) ||
    (branchId != null ? String(branchId) : null);

  // Ensure assigned departments are fetched for Admin if loaded directly
  useEffect(() => {
    if (user?.EmployeeId && isAdmin && !assignedDeptsLoaded && fetchAssignDepartmentApi) {
      fetchAssignDepartmentApi(user.EmployeeId);
    }
  }, [user?.EmployeeId, isAdmin, assignedDeptsLoaded, fetchAssignDepartmentApi]);

  const isQueryEnabled =
    Boolean(companyId && effectiveBranchIds) &&
    branchesLoaded &&
    (!isAdmin || assignedDeptsLoaded);

  const { data: dashboardData, isLoading: loading } = useQuery({
    queryKey: [
      "todayEmployeeDetails",
      companyId,
      effectiveBranchIds,
      departmentIds,
      roleName,
      refreshKey,
    ],
    queryFn: async () => {
      const targetDeptIds = departmentIds ? String(departmentIds) : null;

      const payload = {
        companyId: Number(companyId),
        branchIds: String(effectiveBranchIds),
        attendanceDate: getTodayDate(),
        departmentIds: targetDeptIds,
        roleName: roleName || null,
      };

      const response = await getTodayEmployeeDetailsApi(payload);
      return response?.data || null;
    },
    enabled: isQueryEnabled,
  });

  if ((loading && !dashboardData) || !branchesLoaded || (isAdmin && !assignedDeptsLoaded)) {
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