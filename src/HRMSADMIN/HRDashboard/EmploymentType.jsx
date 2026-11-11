import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { useAuth } from "../../../hook/AuthContext";
import { getEmployementTypeApi } from "../../../Api/hrms";

const TYPE_COLORS = {
  permanent: "#3B82F6",
  trainee: "#F59E0B",
  contract: "#10B981",
};

const getTypeColor = (type) =>
  TYPE_COLORS[type?.trim().toLowerCase()] || "#8B5CF6";

const EmploymentType = ({
  departmentId,
  departmentIds: propDepartmentIds,
  assignedDeptsLoaded: propAssignedDeptsLoaded,
}) => {
  const {
    user,
    refreshKey,
    assignedDepartmentIds,
    assignedDeptsLoaded: authAssignedDeptsLoaded,
    fetchAssignDepartmentApi,
    selectedDepartmentIds,
  } = useAuth();

  const companyId = user?.CompanyId;
  const branchIds = user?.BranchId ? String(user.BranchId) : null;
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
    return isAdmin ? assignedDepartmentIds : null;
  }, [selectedDepartmentIds, propDepartmentIds, departmentId, isAdmin, assignedDepartmentIds]);

  useEffect(() => {
    if (user?.EmployeeId && isAdmin && !assignedDeptsLoaded && fetchAssignDepartmentApi) {
      fetchAssignDepartmentApi(user.EmployeeId);
    }
  }, [user?.EmployeeId, isAdmin, assignedDeptsLoaded, fetchAssignDepartmentApi]);

  const isQueryEnabled = !!(companyId && branchIds) && (!isAdmin || assignedDeptsLoaded);

  const {
    data,
    isLoading: loading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["employmentTypeCount", companyId, branchIds, departmentIds, roleName, refreshKey],
    queryFn: async () => {
      const targetDeptIds = departmentIds ? String(departmentIds) : null;
      const response = await getEmployementTypeApi(
        companyId,
        branchIds,
        targetDeptIds
      );
      console.log("employemnt res:", response);
      if (
        !(response?.status === 1 || response?.status === true) ||
        !response?.data
      ) {
        throw new Error(
          response?.message || "Unable to fetch employment summary."
        );
      }
      return response.data;
    },
    enabled: isQueryEnabled,
  });

  // API returns a flat array: [{ EmployeeType, EmployeeCount }, ...]
  const summary = Array.isArray(data) ? data : [];

  const employmentTotal = summary.reduce(
    (sum, item) => sum + (Number(item.EmployeeCount) || 0),
    0
  );
  const total = employmentTotal;

  const categories = summary.map((item, index) => {
    const count = Number(item.EmployeeCount) || 0;
    const name = item.EmployeeType || "Other";

    return {
      id: `${name}-${index}`,
      name,
      count,
      percentage:
        total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0,
      color: getTypeColor(name),
    };
  });

  const error = queryError
    ? queryError.response?.data?.message ||
      queryError.message ||
      "Something went wrong while loading employment data."
    : "";

  const fetchEmploymentSummary = () => {
    refetch();
  };

  const gradient = categories.reduce(
    (result, item) => {
      const start = result.current;
      const end = start + item.percentage;

      result.stops.push(`${item.color} ${start}% ${end}%`);
      result.current = end;

      return result;
    },
    { current: 0, stops: [] }
  ).stops;

  const chartBackground =
    total > 0 && gradient.length
      ? `conic-gradient(${gradient.join(", ")})`
      : "#E2E8F0";

  return (
    <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-800">Employment Type</h3>

        <button
          type="button"
          onClick={() => fetchEmploymentSummary()}
          disabled={loading}
          aria-label="Refresh employment type data"
          className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-[150px] items-center justify-center">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <RefreshCw size={15} className="animate-spin" />
            Loading employment data...
          </div>
        </div>
      ) : error ? (
        <div className="flex min-h-[150px] flex-col items-center justify-center gap-2 text-center">
          <p className="text-xs text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => fetchEmploymentSummary()}
            className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      ) : categories.length === 0 ? (
        <div className="flex min-h-[150px] items-center justify-center text-xs text-slate-500">
          No employment type data available.
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-4">
          <div
            className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full"
            style={{ background: chartBackground }}
            role="img"
            aria-label="Employment type distribution"
          >
            <div className="flex h-[76px] w-[76px] flex-col items-center justify-center rounded-full bg-white">
              <span className="text-xl font-bold text-slate-800">{total}</span>
              <span className="text-[10px] text-slate-500">Total</span>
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
                    {item.percentage}% ({item.count})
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

export default EmploymentType;