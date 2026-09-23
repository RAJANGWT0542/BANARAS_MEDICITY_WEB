import { useEffect, useState } from "react";
import { getTotalHeadCount } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";

const DepartmentWiseStaff = () => {
  const { user } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!companyId || !branchId) return;

    let cancelled = false;

    const getDepartmentWiseStaff = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await getTotalHeadCount(companyId, branchId);
        console.log("api data:", response);

        if (cancelled) return;

        if (response?.status === 1) {
          const mapped = (response?.data || []).map((dept) => ({
            id: dept.DepartmentId,
            name: dept.DepartmentName,
            shortName: dept.DepartmentShortName,
            code: dept.DepartmentCode,
            employees: Number(dept.EmployeeCount) || 0,
          }));
          setDepartments(mapped);
        } else {
          setDepartments([]);
        }
      } catch (err) {
        if (cancelled) return;
        console.log(err);
        setError("Failed to load department data.");
        setDepartments([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    getDepartmentWiseStaff();

    return () => {
      cancelled = true;
    };
  }, [companyId, branchId]);

  // Max employees from API data
  const maxEmployees = Math.max(
    ...departments.map((d) => d.employees),
    1
  );

  // Dynamic axis max — adapts to data size
  const roundTo = maxEmployees <= 20 ? 5 : maxEmployees <= 100 ? 10 : 50;
  const axisMax = Math.max(roundTo, Math.ceil(maxEmployees / roundTo) * roundTo);
  const axisSteps = 5;
  const axisLabels = Array.from(
    { length: axisSteps + 1 },
    (_, i) => Math.round((axisMax / axisSteps) * i)
  );

  const barColors = [
    "bg-sky-500",
    "bg-emerald-500",
    "bg-amber-500",
    "bg-violet-500",
    "bg-cyan-500",
    "bg-rose-400",
    "bg-orange-400",
    "bg-indigo-400",
    "bg-teal-500",
    "bg-blue-400",
  ];

  // Bar container fixed width (in px) — change 180 to whatever you prefer
  const BAR_WIDTH = 180;

  return (
    <section
      id="people"
      className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-800">
          Department-wise Staff
        </h3>
        <button
          type="button"
          className="shrink-0 text-xs font-medium text-sky-600 hover:text-sky-800"
        >
          View Details
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-8 text-xs text-slate-500">
          <div className="w-5 h-5 border-2 border-slate-200 border-t-sky-500 rounded-full animate-spin mr-2" />
          Loading...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="py-6 text-center text-xs text-red-600">{error}</div>
      )}

      {/* Empty */}
      {!loading && !error && departments.length === 0 && (
        <div className="py-6 text-center text-xs text-slate-400">
          No department data found.
        </div>
      )}

      {/* Data */}
      {!loading && !error && departments.length > 0 && (
        <>
          <div className="space-y-2">
            {departments.map((department, index) => (
              <div
                key={department.id}
                className="grid grid-cols-[90px_minmax(0,1fr)_30px] items-center gap-2"
              >
                <span
                  className="truncate text-right text-[10px] text-slate-600"
                  title={department.name}
                >
                  {department.name}
                </span>

                <div className="flex justify-start">
                  <div
                    className="h-3.5 overflow-hidden rounded-sm bg-slate-100"
                    style={{ width: `${BAR_WIDTH}px` }}
                  >
                    <div
                      className={`h-full rounded-sm ${
                        barColors[index % barColors.length]
                      } transition-all duration-500`}
                      style={{
                        width: `${(department.employees / axisMax) * 100}%`,
                      }}
                      title={`${department.employees} employees`}
                    />
                  </div>
                </div>

                <span className="text-[10px] font-semibold tabular-nums text-slate-700">
                  {department.employees}
                </span>
              </div>
            ))}
          </div>

          {/* Axis labels — aligned under the fixed-width bar area */}
          <div className="mt-3 flex border-t border-slate-100 pt-2 pl-[98px] text-[9px] text-slate-400">
            <div
              className="flex justify-between"
              style={{ width: `${BAR_WIDTH}px` }}
            >
              {axisLabels.map((number) => (
                <span key={number}>{number}</span>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default DepartmentWiseStaff;