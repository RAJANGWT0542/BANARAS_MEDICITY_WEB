import AttendanceCell from "./AttendanceCell";

const AttendanceEmployeeRow = ({
  employee,
  attendanceDays = [],
}) => {
  const getAttendanceCode = (status) => {
    const value = String(status ?? "")
      .trim()
      .toUpperCase();

    if (value === "P" || value === "PRESENT") {
      return "P";
    }

    if (value === "A" || value === "ABSENT") {
      return "A";
    }

    if (value === "L" || value === "LEAVE") {
      return "L";
    }

    if (value === "H" || value === "HALF DAY" || value === "HALFDAY") {
      return "H";
    }

    // Week Off
    if (
      value === "WO" ||
      value === "W/O" ||
      value === "WEEK OFF" ||
      value === "WEEKLY OFF" ||
      value === "WEEKOFF"
    ) {
      return "WO";
    }

    // Holiday
    if (value === "R" || value === "HOLIDAY" || value === "HOL") {
      return "R";
    }

    // Work From Home
    if (
      value === "WFH" ||
      value === "WORK FROM HOME" ||
      value === "WORKFROMHOME"
    ) {
      return "WFH";
    }

    return value || "";
  };

  return (
    <tr className="group bg-white hover:bg-slate-50/80 border-b border-[#cfd6da] transition-colors">
      {/* ================= S.NO. ================= */}
      <td className="sticky left-0 z-10 w-[45px] min-w-[45px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1 py-1 text-center align-middle text-[10px] font-medium text-slate-800 shadow-[1px_0_0_0_#cfd6da]">
        {employee?.SNo ?? employee?.EmployeeId ?? "-"}
      </td>

      {/* ================= EMPLOYEE NAME ================= */}
      <td className="sticky left-[45px] z-10 w-[140px] min-w-[140px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-2 py-1 text-left align-middle text-[10px] font-medium text-slate-800 shadow-[1px_0_0_0_#cfd6da]">
        <span className="block truncate" title={employee?.EmployeeName || ""}>
          {employee?.EmployeeName || "-"}
        </span>
      </td>

      {/* ================= EMPLOYEE ID ================= */}
      <td className="sticky left-[185px] z-10 w-[90px] min-w-[90px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1 py-1 text-center align-middle text-[10px] font-medium text-slate-800 shadow-[1px_0_0_0_#cfd6da]">
        {employee?.EmployeeCode || employee?.EmployeeId || "-"}
      </td>

      {/* ================= DESIGNATION ================= */}
      <td className="sticky left-[275px] z-10 w-[120px] min-w-[120px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1.5 py-1 text-left align-middle text-[9px] font-medium text-slate-800 leading-tight shadow-[1px_0_0_0_#cfd6da]">
        <span className="line-clamp-2" title={employee?.DesignationName || ""}>
          {employee?.DesignationName || "-"}
        </span>
      </td>

      {/* ================= ATTENDANCE WITH TIME ================= */}
      {attendanceDays.map((day) => {
        const dayKey = `Day${String(day).padStart(2, "0")}`;
        const checkInKey = `${dayKey}CheckInTime`;
        const checkOutKey = `${dayKey}CheckOutTime`;

        const status = getAttendanceCode(employee?.[dayKey]);
        const isWeekend = status === "R" || status === "WO";

        return (
          <AttendanceCell
            key={`${employee?.EmployeeId || employee?.EmployeeCode}-${day}`}
            status={status}
            isWeekend={isWeekend}
            checkInTime={employee?.[checkInKey]}
            checkOutTime={employee?.[checkOutKey]}
          />
        );
      })}

      {/* ================= PRESENT ================= */}
      <td className="w-[48px] min-w-[48px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1 py-1 text-center align-middle text-[10px] font-semibold text-slate-800">
        {employee?.PresentDays ?? 0}
      </td>

      {/* ================= ABSENT ================= */}
      <td className="w-[48px] min-w-[48px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1 py-1 text-center align-middle text-[10px] font-semibold text-slate-800">
        {employee?.AbsentDays ?? 0}
      </td>

      {/* ================= LEAVE ================= */}
      <td className="w-[48px] min-w-[48px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1 py-1 text-center align-middle text-[10px] font-semibold text-slate-800">
        {employee?.LeaveDays ?? 0}
      </td>

      {/* ================= HALF DAY ================= */}
      <td className="w-[52px] min-w-[52px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1 py-1 text-center align-middle text-[10px] font-semibold text-slate-800">
        {employee?.HalfDays ?? 0}
      </td>

      {/* ================= WEEK OFF ================= */}
      <td className="w-[55px] min-w-[55px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1 py-1 text-center align-middle text-[10px] font-semibold text-slate-800">
        {employee?.WeekOffDays ?? 0}
      </td>

      {/* ================= HOLIDAY ================= */}
      <td className="w-[55px] min-w-[55px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1 py-1 text-center align-middle text-[10px] font-semibold text-slate-800">
        {employee?.HolidayDays ?? 0}
      </td>

      {/* ================= TOTAL DAYS ================= */}
      <td className="w-[55px] min-w-[55px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1 py-1 text-center align-middle text-[10px] font-semibold text-slate-800">
        {employee?.TotalDays ?? attendanceDays.length}
      </td>

      {/* ================= PAYABLE DAYS ================= */}
      <td className="w-[65px] min-w-[65px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1 py-1 text-center align-middle text-[10px] font-semibold text-slate-800">
        {employee?.PayableDays ?? 0}
      </td>

      {/* GROSS SALARY */}
      <td className="w-[85px] min-w-[85px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1 py-1 text-center align-middle text-[10px] font-semibold text-slate-800">
        {Number(employee?.GrossSalary ?? 0).toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </td>

      {/* PF */}
      <td className="w-[65px] min-w-[65px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1 py-1 text-center align-middle text-[10px] font-semibold text-slate-800">
        {Number(employee?.PFEmployee ?? 0).toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </td>

      {/* ESIC */}
      <td className="w-[65px] min-w-[65px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1 py-1 text-center align-middle text-[10px] font-semibold text-slate-800">
        {Number(employee?.ESICEmployee ?? 0).toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </td>

      {/* TOTAL DEDUCTION */}
      <td className="w-[90px] min-w-[90px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1 py-1 text-center align-middle text-[10px] font-semibold text-slate-800">
        {Number(employee?.TotalDeduction ?? 0).toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </td>

      {/* NET SALARY */}
      <td className="w-[85px] min-w-[85px] border border-[#cfd6da] bg-white group-hover:bg-slate-50 px-1 py-1 text-center align-middle text-[10px] font-semibold text-slate-800">
        {Number(employee?.NetSalary ?? 0).toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </td>
    </tr>
  );
};

export default AttendanceEmployeeRow;
