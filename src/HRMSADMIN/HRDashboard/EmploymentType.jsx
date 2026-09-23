import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { RefreshCw } from "lucide-react";
import { useAuth } from "../../../hook/AuthContext";
import { getGenderEmployeeTypeApi } from "../../../Api/hrms";

const API_URL =
  "http://192.168.1.39:5006/api/Employee/gender-employment-summary";

const TYPE_COLORS = {
  permanent: "#3B82F6",
  trainee: "#F59E0B",
  contract: "#10B981",
};

const getTypeColor = (type) =>
  TYPE_COLORS[type?.trim().toLowerCase()] || "#8B5CF6";

const EmploymentType = () => {
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const {user} = useAuth()
    const companyId = user?.CompanyId
    const branchId = user?.BranchId

  const fetchEmploymentSummary = useCallback(
    async (signal) => {
      try {
        setLoading(true);
        setError("");
              const response = await getGenderEmployeeTypeApi(companyId, branchId)
        const result = response;

        if (
          !(result?.status === 1 || result?.status === true) ||
          !result?.data
        ) {
          throw new Error(
            result?.message || "Unable to fetch employment summary."
          );
        }

        const summary = result.data.employmentTypeSummary || [];
        const genderTotal = Number(result.data.genderSummary?.Total) || 0;

        const mappedCategories = summary.map((item, index) => {
          const count = Number(item.Total) || 0;
          const name = item.EmployeeType || "Other";

          return {
            id: `${name}-${index}`,
            name,
            count,
            percentage:
              genderTotal > 0
                ? Number(((count / genderTotal) * 100).toFixed(1))
                : 0,
            color: getTypeColor(name),
          };
        });

        const employmentTotal = mappedCategories.reduce(
          (sum, item) => sum + item.count,
          0
        );

        setCategories(mappedCategories);
        setTotal(genderTotal || employmentTotal);
      } catch (err) {
        if (err.code === "ERR_CANCELED" || axios.isCancel(err)) return;

        console.error("Employment summary API error:", err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Something went wrong while loading employment data."
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchEmploymentSummary(controller.signal);

    return () => controller.abort();
  }, [fetchEmploymentSummary]);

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
        <h3 className="text-sm font-bold text-slate-800">
          Employment Type
        </h3>

        <button
          type="button"
          onClick={() => fetchEmploymentSummary()}
          disabled={loading}
          aria-label="Refresh employment type data"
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
              <span className="text-xl font-bold text-slate-800">
                {total}
              </span>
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
