import {
  CalendarDays,
  Plane,
  Umbrella,
  BriefcaseMedical,
  FileText,
} from "lucide-react";
import { useAuth } from "../../../hook/AuthContext";
import { useEffect, useState } from "react";
import { getLeaveTotalSummaryApi } from "../../../Api/hrms";

const iconMap = {
  "calendar-days": CalendarDays,
  plane: Plane,
  umbrella: Umbrella,
  "briefcase-medical": BriefcaseMedical,
  "file-text": FileText,
};

const LeaveSummary = () => {
  const { user, fromDate, toDate } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;

  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!companyId || !branchId) return;

    let cancelled = false;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await getLeaveTotalSummaryApi(
          companyId,
          branchId,
          fromDate,
          toDate
        );

        if (cancelled) return;

        if (response?.status === 1 && response?.data?.summary) {
          setSummaryData(response.data.summary);
        } else {
          setSummaryData(null);
        }
      } catch (err) {
        if (cancelled) return;
        console.log("error of leave summary", err);
        setError("Failed to load leave summary.");
        setSummaryData(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [companyId, branchId, fromDate, toDate]);

  // Transform API summary object into display array
  const summaryItems = summaryData
    ? [
        {
          id: "total",
          name: "Total Leave",
          count: summaryData.TotalLeave,
          icon: "calendar-days",
          color: "text-emerald-600",
        },
        {
          id: "casual",
          name: "Casual Leave",
          count: summaryData.CasualLeave,
          icon: "plane",
          color: "text-sky-600",
        },
        {
          id: "sick",
          name: "Sick Leave",
          count: summaryData.SickLeave,
          icon: "briefcase-medical",
          color: "text-rose-600",
        },
        {
          id: "earned",
          name: "Earned Leave",
          count: summaryData.EarnedLeave,
          icon: "umbrella",
          color: "text-amber-600",
        },
        {
          id: "other",
          name: "Other Leave",
          count: summaryData.OtherLeave,
          icon: "file-text",
          color: "text-violet-600",
        },
      ]
    : [];

  return (
    <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm h-full flex flex-col">
      <h3 className="mb-3 text-sm font-bold text-slate-800">
        Leave Summary
      </h3>

      {loading ? (
        <div className="py-6 text-center text-xs text-slate-500">
          Loading leave summary…
        </div>
      ) : error ? (
        <div className="py-6 text-center text-xs text-rose-500">{error}</div>
      ) : summaryItems.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-500">
          No leave summary data available.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {summaryItems.map((item) => {
            const Icon = iconMap[item.icon] || CalendarDays;

            return (
              <div
                key={item.id}
                className="flex min-w-0 flex-col items-center rounded-md bg-slate-50 px-2 py-3 text-center"
              >
                <Icon size={22} className={item.color} />

                <p className="mt-2 text-lg font-bold text-slate-800">
                  {item.count}
                </p>

                <p className="text-[10px] text-slate-500">{item.name}</p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default LeaveSummary;