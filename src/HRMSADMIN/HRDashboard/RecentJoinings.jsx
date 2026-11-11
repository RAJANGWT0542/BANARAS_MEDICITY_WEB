import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Users, RefreshCw } from "lucide-react";
import { getRecetJionlast30DaysApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";

const RecentJoinings = ({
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
    data: employees = [],
    isLoading: loading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: [
      "recentJoiningsLast30Days",
      companyId,
      effectiveBranchIds,
      departmentIds,
      roleName,
      refreshKey,
    ],
    queryFn: async () => {
      const targetDeptIds = departmentIds ? String(departmentIds) : null;
      const response = await getRecetJionlast30DaysApi(
        companyId,
        String(effectiveBranchIds),
        targetDeptIds
      );
      if ((response?.status === 1 || response?.status === true) && Array.isArray(response.data)) {
        return response.data;
      }
      return [];
    },
    enabled: isQueryEnabled,
  });

  const error = queryError
    ? (queryError.response?.data?.message || queryError.message || "Failed to load recent joinings. Please try again.")
    : "";

  const fetchRecentJoinings = () => {
    refetch();
  };

  const formatDate = (date) => {
    if (!date) return "--";

    // Extract the date portion to avoid timezone-related date shifts.
    const datePart = String(date).split("T")[0];
    const parts = datePart.split("-");

    if (parts.length !== 3) return "--";

    const [year, month, day] = parts;
    const parsedDate = new Date(
      Number(year),
      Number(month) - 1,
      Number(day)
    );

    if (Number.isNaN(parsedDate.getTime())) return "--";

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm min-h-full scrollbar-hide overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <Users size={15} className="shrink-0 text-sky-600" />

          <h3 className="truncate text-sm font-bold text-slate-800">
            Recent Joinings
          </h3>

          {!loading && !error && (
            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
              {employees.length}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => fetchRecentJoinings()}
          disabled={loading}
          className="flex shrink-0 items-center gap-1 text-xs font-medium text-sky-600 transition hover:text-sky-800 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Refresh recent joinings"
        >
          <RefreshCw
            size={12}
            className={loading ? "animate-spin" : ""}
          />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto scrollbar-hide ">
        <table className="w-full border-collapse text-left text-[10px]">
          <thead className="bg-slate-50">
            <tr className="text-slate-600">
              <th className="whitespace-nowrap px-2 py-2 font-semibold">
                ID
              </th>
              <th className="whitespace-nowrap px-2 py-2 font-semibold">
                Name
              </th>
              <th className="whitespace-nowrap px-2 py-2 font-semibold">
                Department
              </th>
              <th className="whitespace-nowrap px-2 py-2 font-semibold">
                Designation
              </th>
              <th className="whitespace-nowrap px-2 py-2 font-semibold">
                DOJ
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-3 py-8 text-center text-xs text-slate-500"
                >
                  <div className="flex items-center justify-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
                    Fetching recent joinings...
                  </div>
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center">
                  <p className="text-xs text-rose-600">{error}</p>

                  <button
                    type="button"
                    onClick={() => fetchRecentJoinings()}
                    className="mt-2 text-xs font-semibold text-sky-600 hover:underline"
                  >
                    Try Again
                  </button>
                </td>
              </tr>
            ) : employees.length > 0 ? (
              employees.slice(0,5).map((employee) => (
                <tr
                  key={employee.EmployeeId}
                  className="border-t border-slate-100 transition-colors hover:bg-sky-50"
                >
                  <td className="whitespace-nowrap px-2 py-2 font-medium text-sky-700">
                    {employee.EmployeeCode || "--"}
                  </td>

                  <td
                    className="whitespace-nowrap px-2 py-2 font-medium text-slate-700"
                    title={employee.FirstName}
                  >
                    {employee.FirstName?.trim() || ""}{" "}
                    {employee.MiddleName?.trim() || ""}{" "}
                    {employee.LastName?.trim() || ""}
                  </td>

                  <td className="whitespace-nowrap px-2 py-2 text-slate-600">
                    {employee.DepartmentName || "--"}
                  </td>

                  <td className="whitespace-nowrap px-2 py-2 text-slate-600">
                    {employee.DesignationName || "--"}
                  </td>

                  <td className="whitespace-nowrap px-2 py-2 text-slate-600">
                    {formatDate(employee.JoiningDate)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={5}
                  className="px-3 py-8 text-center text-xs text-slate-500"
                >
                  No recent joinings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default RecentJoinings;
