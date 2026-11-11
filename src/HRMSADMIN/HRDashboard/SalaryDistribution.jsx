import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSalaryDistributionByCtcApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";

const SalaryDistribution = ({
  departmentIds: propDepartmentIds,
  branchIds: propBranchIds,
  assignedDeptsLoaded: propAssignedDeptsLoaded,
}) => {
  const {
    user,
    refreshKey,
    assignedDepartmentIds,
    assignedDeptsLoaded: authAssignedDeptsLoaded,
    fetchAssignDepartmentApi,
    selectedDepartmentIds,
    selectedBranchIds,
    branchesLoaded,
  } = useAuth();

  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const roleName = user?.RoleName;
  const isAdmin = String(roleName || "").trim().toLowerCase() === "admin";

  const assignedDeptsLoaded =
    propAssignedDeptsLoaded !== undefined ? propAssignedDeptsLoaded : authAssignedDeptsLoaded;

  const departmentIds = useMemo(() => {
    if (selectedDepartmentIds) {
      return selectedDepartmentIds;
    }
    if (propDepartmentIds !== undefined) {
      return propDepartmentIds;
    }
    return isAdmin ? assignedDepartmentIds : null;
  }, [selectedDepartmentIds, propDepartmentIds, isAdmin, assignedDepartmentIds]);

  const effectiveBranchIds =
    (propBranchIds !== undefined ? propBranchIds : selectedBranchIds) ||
    (branchId != null ? String(branchId) : null);

  useEffect(() => {
    if (user?.EmployeeId && isAdmin && !assignedDeptsLoaded && fetchAssignDepartmentApi) {
      fetchAssignDepartmentApi(user.EmployeeId);
    }
  }, [user?.EmployeeId, isAdmin, assignedDeptsLoaded, fetchAssignDepartmentApi]);

  const isQueryEnabled =
    Boolean(companyId && effectiveBranchIds) &&
    branchesLoaded &&
    (!isAdmin || assignedDeptsLoaded);

  const {
    data: categories = [],
    isLoading: loading,
    error: queryError,
  } = useQuery({
    queryKey: [
      "salaryDistributionByCtc",
      companyId,
      effectiveBranchIds,
      departmentIds,
      roleName,
      refreshKey,
    ],
    queryFn: async () => {
      const targetDeptIds = departmentIds ? String(departmentIds) : null;
      const response = await getSalaryDistributionByCtcApi(
        companyId,
        String(effectiveBranchIds),
        targetDeptIds
      );
      if (response?.status === 1 && Array.isArray(response?.data)) {
        return response.data.map((item, index) => ({
          id: index,
          range: item.CTCLabel,
          count: item.EmployeeCount,
        }));
      }
      return [];
    },
    enabled: isQueryEnabled,
  });

  const error = queryError ? "Failed to load salary distribution." : null;

  const maxValue = Math.max(
    ...categories.map((item) => item.count),
    1
  );

  const colors = [
    "bg-emerald-500",
    "bg-emerald-500",
    "bg-sky-500",
    "bg-emerald-500",
    "bg-sky-500",
    "bg-violet-500",
  ];

  return (
    <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm min-h-full overflow-y-auto scrollbar-hide">
      <h3 className="mb-3 text-sm font-bold text-slate-800">
        Salary Distribution by CTC
      </h3>

      {loading ? (
        <div className="py-6 text-center text-xs text-slate-500">
          Loading chart…
        </div>
      ) : error ? (
        <div className="py-6 text-center text-xs text-rose-500">{error}</div>
      ) : categories.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-500">
          No salary distribution data available.
        </div>
      ) : (
        <div className="relative">
          {/* Chart grid */}
          <div className="absolute inset-0 flex flex-col justify-between pb-6">
            {[100, 80, 60, 40, 20, 0].map((value) => (
              <div
                key={value}
                className="flex items-center gap-2 border-b border-slate-100"
              >
                <span className="w-5 text-[9px] text-slate-500">{value}</span>
                <div className="flex-1 border-t border-dashed border-slate-100" />
              </div>
            ))}
          </div>

          {/* Bars */}
          <div className="relative ml-7 flex h-36 items-end justify-around gap-2">
            {categories.map((item, index) => (
              <div
                key={item.id}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
              >
                <span className="mb-1 text-[9px] font-medium text-slate-600">
                  {item.count}
                </span>

                <div
                  className={`w-full max-w-10 rounded-t-sm ${
                    colors[index % colors.length]
                  } transition-all duration-500 hover:opacity-80`}
                  style={{
                    height: `${(item.count / maxValue) * 76}%`,
                  }}
                  title={`${item.range}: ${item.count} employees`}
                />
              </div>
            ))}
          </div>

          {/* X-axis labels */}
          <div className="ml-7 mt-1 flex justify-around gap-2">
            {categories.map((item) => (
              <span
                key={item.id}
                className="min-w-0 flex-1 text-center text-[9px] text-slate-600"
              >
                {item.range}
              </span>
            ))}
          </div>

          <p className="mt-1 text-center text-[9px] text-slate-500">
            Annual CTC Range (INR)
          </p>
        </div>
      )}
    </section>
  );
};

export default SalaryDistribution;