import { useEffect, useState } from "react";
import { getTopErnerApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";

const formatCurrency = (amount) => {
  const n = Number(amount);
  if (!Number.isFinite(n)) return "₹ 0";
  return `₹ ${n.toLocaleString("en-IN")}`;
};

const TopEarners = () => {
  const { user, fromDate, toDate } = useAuth();
  const branchId = user?.BranchId;
  const companyId = user?.CompanyId;

  const [topEarnersData, setTopEarnersData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!companyId || !branchId) return;

    let cancelled = false;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await getTopErnerApi(
          companyId,
          branchId,
          fromDate,
          toDate
        );

        if (cancelled) return;

        if (response?.status === 1 && Array.isArray(response?.data)) {
          setTopEarnersData(response.data);
        } else {
          setTopEarnersData([]);
        }
      } catch (err) {
        if (cancelled) return;
        console.log("error", err);
        setError("Failed to load top earners.");
        setTopEarnersData([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [companyId, branchId, fromDate, toDate]);

  return (
    <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm h-full flex flex-col">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-800">
          Top Earners (This Month)
        </h3>

        <button
          type="button"
          onClick={() => console.log("View all top earners")}
          className="shrink-0 text-xs font-medium text-sky-600 transition hover:text-sky-800"
        >
          View All
        </button>
      </div>

      {/* Loading / Error / Empty / Data */}
      {loading ? (
        <div className="py-8 text-center text-xs text-slate-500">
          Loading top earners…
        </div>
      ) : error ? (
        <div className="py-8 text-center text-xs text-rose-500">{error}</div>
      ) : topEarnersData.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500">
          No salary records available.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
          {topEarnersData.map((employee) => (
            <article
              key={employee.EmployeeId}
              className="relative flex min-w-0 flex-col items-center rounded-md border border-slate-100 bg-slate-50 p-2 text-center transition hover:border-sky-200 hover:bg-sky-50"
            >
              {/* Rank */}
              <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 text-[10px] font-bold text-amber-700">
                {employee.Rank}
              </span>

              {/* Avatar */}
              <div className="mb-2 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky-100 text-sky-700">
                <span className="text-sm font-bold">
                  {employee.Initial || employee.EmployeeName?.charAt(0)}
                </span>
              </div>

              {/* Employee Information */}
              <p
                className="w-full whitespace-wrap text-[10px] font-semibold text-slate-700"
                title={employee.EmployeeName}
              >
                {employee.EmployeeName}
              </p>

              {/* Salary */}
              <p className="mt-2 w-full rounded bg-white px-1 py-1 text-[10px] font-bold text-slate-700">
                {formatCurrency(employee.NetSalary)}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default TopEarners;