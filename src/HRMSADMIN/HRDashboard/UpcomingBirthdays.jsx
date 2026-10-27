import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Cake, CalendarDays, Users } from "lucide-react";
import { getEmployeeBirthdayByYearApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";

const UpcomingBirthdays = () => {
  const { user } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const departmentId = user?.DepartmentId;
  const roleName = user?.RoleName;

  const {
    data: birthdays = [],
    isLoading: loading,
    error: queryError,
  } = useQuery({
    queryKey: ['upcomingBirthdays', companyId, branchId,departmentId,roleName],
    queryFn: async () => {
      const response = await getEmployeeBirthdayByYearApi(companyId, branchId,departmentId,roleName);
      if (response?.status && Array.isArray(response.data)) {
        return response.data;
      }
      return [];
    },
    enabled: !!(companyId && branchId),
  });

  const error = queryError
    ? (queryError.response?.data?.message || queryError.message || "Unable to load birthdays. Please try again.")
    : "";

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
