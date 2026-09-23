import { useEffect, useState } from "react";
import axios from "axios";
import { Cake, CalendarDays, Users } from "lucide-react";
import { getEmployeeBirthdayByYearApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";


const UpcomingBirthdays = () => {
  const [birthdays, setBirthdays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const {user} = useAuth()
  const companyId = user?.CompanyId
  const branchId = user?.BranchId

  useEffect(() => {
    const controller = new AbortController();

    const fetchBirthdays = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await getEmployeeBirthdayByYearApi(companyId,branchId)
        const result = response;
        if (result?.status && Array.isArray(result.data)) {
          setBirthdays(result.data);
        } else {
          setBirthdays([]);
          setError(
            result?.message || "Unable to fetch birthdays."
          );
        }
      } catch (err) {
        if (err.code === "ERR_CANCELED") return;

        console.error("Birthday API error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load birthdays. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBirthdays();

    return () => controller.abort();
  }, []);

  const formatBirthday = (date) => {
    if (!date) return "--";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "--";

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    });
  };

  const getInitials = (name) => {
    if (!name) return "?";

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  const getProfileImage = (employee) => {
    if (
      employee.ProfilePhoto &&
      employee.ProfilePhoto.startsWith("http")
    ) {
      return employee.ProfilePhoto;
    }

    if (
      employee.ProfileImageBase64 &&
      employee.ProfileImageContentType
    ) {
      return `data:${employee.ProfileImageContentType};base64,${employee.ProfileImageBase64}`;
    }

    return null;
  };

  return (
    <section className="min-w-0 rounded-lg border border-slate-200 bg-white shadow-sm min-h-full overflow-y-auto scrollbar-hide">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <Cake size={16} className="text-pink-500" />

          <h3 className="text-sm font-bold text-slate-800">
            Upcoming Birthdays
          </h3>
        </div>

        <button
          type="button"
          onClick={() => {
            console.log("View all birthdays");
          }}
          className="shrink-0 text-xs font-medium text-sky-600 transition hover:text-sky-800"
        >
          View All
        </button>
      </div>

      {/* Content */}
      <div className="p-3">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
            Loading birthdays...
          </div>
        ) : error ? (
          <div className="py-6 text-center">
            <p className="text-sm text-rose-600">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 text-xs font-semibold text-sky-600 hover:underline"
            >
              Retry
            </button>
          </div>
        ) : birthdays.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Users size={24} className="mb-2 text-slate-300" />

            <p className="text-sm font-medium text-slate-600">
              No upcoming birthdays
            </p>

            <p className="mt-1 text-xs text-slate-400">
              No birthdays found for the next 7 days.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {birthdays.map((employee) => {
              const image = getProfileImage(employee);

              return (
                <div
                  key={employee.EmployeeId}
                  className="flex min-w-0 items-center justify-between gap-2 rounded-md px-1 py-1 transition hover:bg-slate-50"
                >
                  {/* Employee details */}
                  <div className="flex min-w-0 items-center gap-2">
                    {image ? (
                      <img
                        src={image}
                        alt={employee.EmployeeName}
                        className="h-9 w-9 shrink-0 rounded-full border border-slate-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-700">
                        {getInitials(employee.EmployeeName)}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p
                        className="truncate text-xs font-semibold text-slate-800"
                        title={employee.EmployeeName}
                      >
                        {employee.EmployeeName || "Unknown Employee"}
                      </p>

                      <p
                        className="truncate text-[10px] text-slate-500"
                        title={employee.DesignationName}
                      >
                        {employee.DesignationName || "Employee"}
                      </p>
                    </div>
                  </div>

                  {/* Birthday date */}
                  <div className="flex shrink-0 items-center gap-1.5 text-pink-500">
                    <CalendarDays size={14} />

                    <span className="text-[10px] font-medium text-slate-600">
                      {formatBirthday(employee.BirthdayDate)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default UpcomingBirthdays;
