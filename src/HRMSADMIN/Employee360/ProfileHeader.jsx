const DetailItem = ({ icon, label, value, iconClass = "text-blue-600" }) => (
  <div className="flex min-w-0 items-start gap-2">
    <span className={`mt-0.5 shrink-0 text-sm font-semibold ${iconClass}`}>
      {icon}
    </span>

    <div className="min-w-0">
      <p className="text-[10px] leading-tight text-slate-500">{label}</p>
      <p className="break-words text-xs font-medium leading-4 text-slate-800">
        {value || "—"}
      </p>
    </div>
  </div>
);

const ProfileHeader = ({
  employee = {},
  onEdit,
  onDownload,
  onMore,
}) => {
  const fullName =
    employee.name || employee.employeeName || "Employee Name";

  const isInactive = employee.status?.toLowerCase() === "inactive";

  return (
    <section className="w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="relative min-h-[170px] p-3 sm:p-4">
        {/* ================= ACTION BUTTONS ================= */}
        <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="flex h-8 items-center gap-1.5 rounded-md bg-blue-600 px-3 text-[11px] font-semibold text-white transition hover:bg-blue-700"
          >
            ✎ Edit Profile
          </button>

          <button
            type="button"
            onClick={onDownload}
            className="flex h-8 items-center gap-1.5 rounded-md bg-emerald-600 px-3 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
          >
            ⇩ Download Profile
          </button>

          <button
            type="button"
            onClick={onMore}
            aria-label="More profile options"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-base text-slate-700 transition hover:bg-slate-50"
          >
            ⋮
          </button>
        </div>

        {/* ================= QUOTE ================= */}
        {employee.quote && (
          <div className="absolute right-3 top-[49px] hidden rounded-md bg-violet-50 px-3 py-1.5 sm:block">
            <p className="text-[10px] italic text-violet-700">
              “{employee.quote}”
            </p>
          </div>
        )}

        {/* ================= PROFILE CONTENT ================= */}
        <div className="grid grid-cols-1 gap-4 pt-10 sm:pt-12 lg:grid-cols-[125px_255px_minmax(0,1fr)] lg:gap-3 lg:pt-0">
          {/* Profile image */}
          <div className="flex justify-center lg:justify-start">
            {employee.profileImage ? (
              <img
                src={employee.profileImage}
                alt={fullName}
                className="h-28 w-28 rounded-full border-4 border-slate-100 bg-slate-100 object-cover sm:h-32 sm:w-32"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-slate-100 bg-slate-100 text-4xl text-slate-500 sm:h-32 sm:w-32">
                👤
              </div>
            )}
          </div>

          {/* Basic employee information */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              <h2 className="text-xl font-bold leading-tight text-slate-800">
                {fullName}
              </h2>

              <span
                className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
                  isInactive
                    ? "bg-red-100 text-red-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                <span className="mr-1">●</span>
                {employee.status || "—"}
              </span>
            </div>

            <p className="mt-1 text-sm text-slate-600">
              {employee.employeeId || "—"}
              <span className="mx-2">|</span>
              {employee.designation || "—"}
            </p>

            <p className="mt-0.5 text-sm text-slate-600">
              {employee.department || "—"}
            </p>

            <div className="mt-2 space-y-1">
              <DetailItem
                icon="☎"
                label=""
                value={employee.phone}
              />

              <DetailItem
                icon="✉"
                label=""
                value={employee.email}
              />

              <DetailItem
                icon="▦"
                label=""
                value={employee.joiningDate}
              />

              <DetailItem
                icon="♟"
                label=""
                value={
                  employee.reportingTo
                    ? `Reporting to: ${employee.reportingTo}`
                    : ""
                }
              />

              {employee.workLocation && (
                <DetailItem
                  icon="⌖"
                  label=""
                  value={employee.workLocation}
                />
              )}
            </div>
          </div> 

          {/* Additional details */}
          <div className="grid grid-cols-2 content-center gap-x-3 gap-y-4 border-t border-slate-200 pt-4 sm:grid-cols-3 lg:mt-12 lg:grid-cols-6 lg:gap-x-0 lg:gap-y-3 lg:border-l lg:border-t-0 lg:pt-0">
            <div className="lg:border-r lg:border-slate-200 lg:px-2">
              <DetailItem
                icon="▦"
                label="Date of Birth"
                value={employee.dateOfBirth}
              />
            </div>

            <div className="lg:border-r lg:border-slate-200 lg:px-2">
              <DetailItem
                icon="⚥"
                label="Gender"
                value={employee.gender}
              />
            </div>

            <div className="lg:border-r lg:border-slate-200 lg:px-2">
              <DetailItem
                icon="●"
                iconClass="text-red-600"
                label="Blood Group"
                value={employee.bloodGroup}
              />
            </div>

            <div className="lg:border-r lg:border-slate-200 lg:px-2">
              <DetailItem
                icon="▣"
                label="Employment Type"
                value={employee.employmentType}
              />
            </div>

            <div className="lg:border-r lg:border-slate-200 lg:px-2">
              <DetailItem
                icon="♟"
                label="Marital Status"
                value={employee.maritalStatus}
              />
            </div>

            <div className="lg:px-2">
              <DetailItem
                icon="⌖"
                label="Address"
                value={employee.address}
              />
            </div>
          </div>
        </div>

        {/* Quote for small screens */}
        {employee.quote && (
          <div className="mt-4 rounded-md bg-violet-50 px-3 py-2 text-right sm:hidden">
            <p className="text-[10px] italic text-violet-700">
              “{employee.quote}”
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProfileHeader;
