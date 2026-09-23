import { useEffect, useState } from "react";
import { getSalaryDistributionByCtcApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";

const SalaryDistribution = () => {
  const { user } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!companyId || !branchId) return;

    let cancelled = false;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await getSalaryDistributionByCtcApi(
          companyId,
          branchId
        );

        if (cancelled) return;

        if (response?.status === 1 && Array.isArray(response?.data)) {
          const mapped = response.data.map((item, index) => ({
            id: index,
            range: item.CTCLabel,
            count: item.EmployeeCount,
          }));
          setCategories(mapped);
        } else {
          setCategories([]);
        }
      } catch (err) {
        if (cancelled) return;
        console.log(err);
        setError("Failed to load salary distribution.");
        setCategories([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [companyId, branchId]);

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