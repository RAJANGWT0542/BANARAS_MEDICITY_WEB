import AttendanceDepartment from "./AttendanceDepartment";

const AttendanceTable = ({ attendance = [] }) => {
  // =====================================================
  // GET TOTAL DAYS FROM API
  // =====================================================
  const getTotalDays = () => {
    if (!attendance.length) {
      return 0;
    }

    const firstEmployee = attendance[0];

    let totalDays = 0;

    for (let day = 1; day <= 31; day++) {
      const dayKey = `Day${String(day).padStart(2, "0")}`;

      const value = firstEmployee?.[dayKey];

      if (value !== null && value !== undefined) {
        totalDays = day;
      }
    }

    return totalDays;
  };

  const totalDays = getTotalDays();

  // =====================================================
  // GENERATE DATE COLUMNS
  // =====================================================
  const attendanceDays = Array.from(
    { length: totalDays },
    (_, index) => index + 1
  );

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[1300px] table-fixed border-collapse">

        {/* =====================================================
            TABLE HEADER
        ====================================================== */}
        <thead>

          {/* ================= FIRST HEADER ROW ================= */}
          <tr className="bg-[#063b67] text-white">

            {/* S.No. */}
            <th
              rowSpan={2}
              className="w-[40px] min-w-[40px] border border-[#9db3c4] bg-[#063b67] px-1 py-1 text-center align-middle text-[9px] font-bold"
            >
              S.No.
            </th>

            {/* Employee Name */}
            <th
              rowSpan={2}
              className="w-[125px] min-w-[125px] border border-[#9db3c4] bg-[#063b67] px-1 py-1 text-center align-middle text-[9px] font-bold"
            >
              Employee Name
            </th>

            {/* Employee ID */}
            <th
              rowSpan={2}
              className="w-[95px] min-w-[95px] border border-[#9db3c4] bg-[#063b67] px-1 py-1 text-center align-middle text-[9px] font-bold"
            >
              Employee ID
            </th>

            {/* Designation */}
            <th
              rowSpan={2}
              className="w-[112px] min-w-[112px] border border-[#9db3c4] bg-[#063b67] px-1 py-1 text-center align-middle text-[9px] font-bold"
            >
              Designation
            </th>

            {/* Date */}
            <th
              colSpan={attendanceDays.length}
              className="h-[25px] border border-[#9db3c4] bg-[#063b67] px-1 text-center align-middle text-[10px] font-bold"
            >
              Date (1 - {totalDays})
            </th>

            {/* Present */}
            <th
              rowSpan={2}
              className="w-[45px] min-w-[45px] border border-[#9db3c4] bg-[#063b67] px-1 text-center align-middle text-[8px] font-bold"
            >
              Present
            </th>

            {/* Absent */}
            <th
              rowSpan={2}
              className="w-[45px] min-w-[45px] border border-[#9db3c4] bg-[#063b67] px-1 text-center align-middle text-[8px] font-bold"
            >
              Absent
            </th>

            {/* Leave */}
            <th
              rowSpan={2}
              className="w-[42px] min-w-[42px] border border-[#9db3c4] bg-[#063b67] px-1 text-center align-middle text-[8px] font-bold"
            >
              Leave
            </th>

            {/* Half Day */}
            <th
              rowSpan={2}
              className="w-[52px] min-w-[52px] border border-[#9db3c4] bg-[#063b67] px-1 text-center align-middle text-[8px] font-bold"
            >
              Half Day
            </th>

            {/* Total Days */}
            <th
              rowSpan={2}
              className="sticky right-0 z-30 w-[52px] min-w-[52px] border border-[#9db3c4] bg-[#063b67] px-1 text-center align-middle text-[8px] font-bold"
            >
              <span className="block leading-[10px]">
                Total
              </span>

              <span className="block leading-[10px]">
                Days
              </span>
            </th>
          </tr>

          {/* ================= DATE ROW ================= */}
          <tr className="bg-[#063b67]">
            {attendanceDays.map((day) => (
              <th
                key={day}
                className="h-[25px] w-[25px] min-w-[25px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle text-[8px] font-bold text-white"
              >
                {day}
              </th>
            ))}
          </tr>
        </thead>

        {/* =====================================================
            TABLE BODY
        ====================================================== */}
        <tbody>
          <AttendanceDepartment
            attendance={attendance}
            attendanceDays={attendanceDays}
          />
        </tbody>

      </table>
    </div>
  );
};

export default AttendanceTable;