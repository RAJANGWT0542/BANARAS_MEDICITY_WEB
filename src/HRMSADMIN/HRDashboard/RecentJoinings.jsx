import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Users, RefreshCw } from "lucide-react";
import { getRecetJionlast30DaysApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";


const RecentJoinings = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const {user} = useAuth()
  const companyId = user?.CompanyId
  const branchId = user?.BranchId

  const fetchRecentJoinings = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError("");

      const response = await getRecetJionlast30DaysApi(companyId,branchId)
      const result = response;
      // API returns status as 1 on success.
      if (
        (result?.status === 1 || result?.status === true) &&
        Array.isArray(result.data)
      ) {
        setEmployees(result.data);
      } else {
        setEmployees([]);
        setError(result?.message || "Unable to fetch recent joinings.");
      }
    } catch (err) {
      if (err.code === "ERR_CANCELED") return;

      console.error("Recent joinings API error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load recent joinings. Please try again."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchRecentJoinings(controller.signal);

    return () => controller.abort();
  }, [fetchRecentJoinings]);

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
