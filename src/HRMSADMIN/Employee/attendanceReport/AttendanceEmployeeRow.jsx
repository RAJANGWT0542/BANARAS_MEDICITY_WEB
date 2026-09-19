import AttendanceCell from "./AttendanceCell";

const AttendanceEmployeeRow = ({
  employee,
  attendanceDays = [],
}) => {
  // =====================================================
  // CONVERT API STATUS TO UI STATUS
  // =====================================================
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

    if (
      value === "H" ||
      value === "HALF DAY" ||
      value === "HALFDAY"
    ) {
      return "H";
    }

    if (
      value === "R" ||
      value === "HOLIDAY" ||
      value === "WEEK OFF" ||
      value === "WEEKLY OFF"
    ) {
      return "R";
    }

    return "";
  };

  return (
    <tr className="bg-white hover:bg-slate-50 border-b border-[#cfd6da]">

      {/* ================= S.NO. ================= */}
      <td className="sticky left-0 z-10 w-[45px] min-w-[45px] border border-[#cfd6da] bg-white px-1 py-1.5 text-center align-middle text-[10px] font-medium text-slate-800 shadow-[1px_0_0_0_#cfd6da]">
        {employee?.SNo ?? employee?.EmployeeId ?? "-"}
      </td>

      {/* ================= EMPLOYEE NAME ================= */}
      <td className="sticky left-[45px] z-10 w-[140px] min-w-[140px] border border-[#cfd6da] bg-white px-2 py-1.5 text-left align-middle text-[10px] font-medium text-slate-800 truncate shadow-[1px_0_0_0_#cfd6da]">
        {employee?.EmployeeName || "-"}
      </td>

      {/* ================= EMPLOYEE ID ================= */}
      <td className="sticky left-[185px] z-10 w-[90px] min-w-[90px] border border-[#cfd6da] bg-white px-1 py-1.5 text-center align-middle text-[10px] font-medium text-slate-800 shadow-[1px_0_0_0_#cfd6da]">
        {employee?.EmployeeCode || employee?.EmployeeId || "-"}
      </td>

      {/* ================= DESIGNATION ================= */}
      <td className="sticky left-[275px] z-10 w-[120px] min-w-[120px] border border-[#cfd6da] bg-white px-1.5 py-1.5 text-left align-middle text-[9px] font-medium text-slate-800 leading-tight shadow-[1px_0_0_0_#cfd6da]">
        {employee?.DesignationName || "-"}
      </td>

      {/* ================= ATTENDANCE ================= */}
      {attendanceDays.map((day) => {
        const dayKey = `Day${String(day).padStart(2, "0")}`;

        const status = getAttendanceCode(
          employee?.[dayKey]
        );

        const isWeekend = status === "R";

        return (
          <AttendanceCell
            key={`${employee?.EmployeeId}-${day}`}
            status={status}
            isWeekend={isWeekend}
          />
        );
      })}

      {/* ================= PRESENT ================= */}
      <td className="w-[48px] min-w-[48px] border border-[#cfd6da] bg-white px-1 py-1.5 text-center align-middle text-[10px] font-semibold text-slate-800">
        {employee?.PresentDays ?? 0}
      </td>

      {/* ================= ABSENT ================= */}
      <td className="w-[48px] min-w-[48px] border border-[#cfd6da] bg-white px-1 py-1.5 text-center align-middle text-[10px] font-semibold text-slate-800">
        {employee?.AbsentDays ?? 0}
      </td>

      {/* ================= LEAVE ================= */}
      <td className="w-[48px] min-w-[48px] border border-[#cfd6da] bg-white px-1 py-1.5 text-center align-middle text-[10px] font-semibold text-slate-800">
        {employee?.LeaveDays ?? 0}
      </td>

      {/* ================= HALF DAY ================= */}
      <td className="w-[52px] min-w-[52px] border border-[#cfd6da] bg-white px-1 py-1.5 text-center align-middle text-[10px] font-semibold text-slate-800">
        {employee?.HalfDays ?? 0}
      </td>

      {/* ================= TOTAL DAYS ================= */}
      <td className="w-[55px] min-w-[55px] border border-[#cfd6da] bg-white px-1 py-1.5 text-center align-middle text-[10px] font-semibold text-slate-800">
        {employee?.TotalDays ?? attendanceDays.length}
      </td>

    </tr>
  );
};

export default AttendanceEmployeeRow;