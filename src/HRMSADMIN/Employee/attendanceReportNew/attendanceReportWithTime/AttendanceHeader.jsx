import logo from '../../../../assets/logotrsp.png';

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const AttendanceHeader = ({
  title = "Employee Attendance Sheet",
  subtitle = "(Department Wise)",
  month = null,
  year = null,
}) => {
  const monthName = MONTH_NAMES[(Number(month) || 9) - 1] || "September";
  const displaySubtitle = `${subtitle} - ${monthName} ${year || 2026}`;

  return (
    <header className="w-full bg-white py-3">
      <div className="grid grid-cols-1 items-center px-3 gap-3 lg:grid-cols-[285px_1fr_285px] lg:px-4">
        {/* ================= LEFT : LOGO ================= */}
        <div className="flex items-center justify-center lg:justify-start">
          <img
            src={logo}
            alt="Gravity Web Technologies"
            className="h-16 max-h-20 w-auto object-contain"
          />
        </div>

        {/* ================= CENTER : TITLE ================= */}
        <div className="flex justify-center text-center">
          <div>
            <h1 className="text-base sm:text-xl font-bold leading-tight text-[#063b67]">
              {title}
            </h1>
            <p className="mt-0.5 text-xs sm:text-sm font-semibold leading-tight text-[#063b67]">
              {displaySubtitle}
            </p>
          </div>
        </div>

        {/* ================= RIGHT : LEGEND ================= */}
        <div className="flex justify-center lg:justify-end">
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs bg-slate-50 p-2 rounded-md border border-slate-200">
            <div className="flex items-center gap-1.5">
              <span className="flex h-4 w-4 items-center justify-center rounded-[3px] bg-[#16a765] text-[9px] font-bold text-white shadow-xs">
                P
              </span>
              <span className="text-[10px] font-semibold text-slate-700">Present</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="flex h-4 w-4 items-center justify-center rounded-[3px] bg-[#d97706] text-[9px] font-bold text-white shadow-xs">
                H
              </span>
              <span className="text-[10px] font-semibold text-slate-700">Half Day</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="flex h-4 w-4 items-center justify-center rounded-[3px] bg-[#ef2024] text-[9px] font-bold text-white shadow-xs">
                A
              </span>
              <span className="text-[10px] font-semibold text-slate-700">Absent</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="flex h-4 w-4 items-center justify-center rounded-[3px] bg-[#64748b] text-[9px] font-bold text-white shadow-xs">
                WO
              </span>
              <span className="text-[10px] font-semibold text-slate-700">Week Off</span>
            </div>

            <div className="flex items-center gap-1.5 col-span-2">
              <span className="flex h-4 w-4 items-center justify-center rounded-[3px] bg-[#174bd1] text-[9px] font-bold text-white shadow-xs">
                L
              </span>
              <span className="text-[10px] font-semibold text-[#174bd1]">Leave</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AttendanceHeader;