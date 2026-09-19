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
    <tr className="h-[25px] bg-white">

      {/* ================= S.NO. ================= */}
      <td className="h-[25px] w-[40px] min-w-[40px] border border-[#cfd6da] bg-white px-1 text-center align-middle text-[9px] font-medium text-slate-700">
        {employee?.SNo ?? employee?.EmployeeId ?? "-"}
      </td>

      {/* ================= EMPLOYEE NAME ================= */}
      <td className="h-[25px] w-[125px] min-w-[125px] border border-[#cfd6da] bg-white px-2 text-left align-middle text-[9px] font-medium text-slate-700">
        {employee?.EmployeeName || "-"}
      </td>

      {/* ================= EMPLOYEE ID ================= */}
      <td className="h-[25px] w-[95px] min-w-[95px] border border-[#cfd6da] bg-white px-1 text-center align-middle text-[9px] font-medium text-slate-700">
        {employee?.EmployeeCode || employee?.EmployeeId || "-"}
      </td>

      {/* ================= DESIGNATION ================= */}
      <td className="h-[25px] w-[112px] min-w-[112px] border border-[#cfd6da] bg-white px-1 text-left align-middle text-[9px] font-medium text-slate-700">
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
      <td className="h-[25px] w-[45px] min-w-[45px] border border-[#cfd6da] bg-white text-center align-middle text-[9px] font-medium text-slate-700">
        {employee?.PresentDays ?? 0}
      </td>

      {/* ================= ABSENT ================= */}
      <td className="h-[25px] w-[45px] min-w-[45px] border border-[#cfd6da] bg-white text-center align-middle text-[9px] font-medium text-slate-700">
        {employee?.AbsentDays ?? 0}
      </td>

      {/* ================= LEAVE ================= */}
      <td className="h-[25px] w-[42px] min-w-[42px] border border-[#cfd6da] bg-white text-center align-middle text-[9px] font-medium text-slate-700">
        {employee?.LeaveDays ?? 0}
      </td>

      {/* ================= HALF DAY ================= */}
      <td className="h-[25px] w-[52px] min-w-[52px] border border-[#cfd6da] bg-white text-center align-middle text-[9px] font-medium text-slate-700">
        {employee?.HalfDays ?? 0}
      </td>

      {/* ================= TOTAL DAYS ================= */}
      <td className="sticky right-0 z-20 h-[25px] w-[52px] min-w-[52px] border border-[#cfd6da] bg-white text-center align-middle text-[9px] font-medium text-slate-700">
        {employee?.TotalDays ?? attendanceDays.length}
      </td>

    </tr>
  );
};

export default AttendanceEmployeeRow;