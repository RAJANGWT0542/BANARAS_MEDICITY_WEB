import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { getEmployeeStatsApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";

const STATUS_COLORS = {
  Active: "#10B981",
  OnLeave: "#F59E0B",
  NoticePeriod: "#3B82F6",
  Inactive: "#EF4444",
};

const STATUS_LABELS = {
  Active: "Active",
  OnLeave: "On Leave",
  NoticePeriod: "Notice Period",
  Inactive: "Inactive",
};

const EmployeeStatus = ({
  EmployeeStatusData,
  departmentId,
  departmentIds: propDepartmentIds,
  branchIds: propBranchIds,
  assignedDeptsLoaded: propAssignedDeptsLoaded,
}) => {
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


  console.log("ggggggg",EmployeeStatusData)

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
    if (departmentId !== undefined) {
      return departmentId;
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
    departmentId,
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

  const {
    data,
    isLoading: loading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["employeeStatus", companyId, effectiveBranchIds, departmentIds, roleName, refreshKey],
    queryFn: async () => {
      const targetDeptIds = departmentIds ? String(departmentIds) : null;
      const response = await getEmployeeStatsApi(
        companyId,
        String(effectiveBranchIds),
        targetDeptIds
      );
      if (!(response?.status === 1 || response?.status === true) || !response?.data) {
        throw new Error(response?.message || "Unable to fetch employee status summary.");
      }
      return response.data;
    },
    enabled: isQueryEnabled,
  });

  const employeeTotal = Number(data?.Total) || 0;
  const statusKeys = ["Active", "OnLeave", "NoticePeriod", "Inactive"];
  const categories = data
    ? statusKeys.map((key) => {
        const count = Number(data[key]) || 0;
        return {
          id: key,
          name: STATUS_LABELS[key],
          count,
          percentage:
            employeeTotal > 0
              ? Number(((count / employeeTotal) * 100).toFixed(1))
              : 0,
          color: STATUS_COLORS[key],
        };
      })
    : [];

  const total = employeeTotal;

  const error = queryError
    ? (queryError.response?.data?.message || queryError.message || "Something went wrong while loading employee status.")
    : "";

  const fetchEmployeeStatus = () => {
    refetch();
  };

  const gradientStops = [];
  let currentPercentage = 0;

  categories.forEach((item) => {
    const start = currentPercentage;
    const end = start + item.percentage;

    if (item.percentage > 0) {
      gradientStops.push(`${item.color} ${start}% ${end}%`);
    }

    currentPercentage = end;
  });

  const chartBackground =
    total > 0 && gradientStops.length > 0
      ? `conic-gradient(${gradientStops.join(", ")})`
      : "#E2E8F0";

  return (
    <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-800">
          Employee Status
        </h3>

        <button
          type="button"
          onClick={() => fetchEmployeeStatus()}
          disabled={loading}
          aria-label="Refresh employee status"
          className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-[150px] items-center justify-center">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <RefreshCw size={15} className="animate-spin" />
            Loading employee status...
          </div>
        </div>
      ) : error ? (
        <div className="flex min-h-[150px] flex-col items-center justify-center gap-2 text-center">
          <p className="text-xs text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => fetchEmployeeStatus()}
            className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-4">
          <div
            className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full"
            style={{ background: chartBackground }}
            role="img"
            aria-label="Employee status distribution"
          >
            <div className="flex h-[76px] w-[76px] flex-col items-center justify-center rounded-full bg-white">
              <span className="text-xl font-bold text-slate-800">
                {total}
              </span>
              <span className="text-[10px] text-slate-500">
                Total
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            {categories.map((item) => (
              <div key={item.id} className="flex items-start gap-2">
                <span
                  className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />

                <div>
                  <p className="text-xs font-medium text-slate-700">
                    {item.name}
                  </p>

                  <p className="text-[10px] text-slate-500">
                    {item.count} ({item.percentage}%)
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default EmployeeStatus;
