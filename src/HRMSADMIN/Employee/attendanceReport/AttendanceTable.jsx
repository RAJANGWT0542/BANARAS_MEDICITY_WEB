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
      <table className="w-full min-w-[1486px] table-fixed border-collapse">
        <colgroup>
          <col style={{ width: '45px' }} />
          <col style={{ width: '140px' }} />
          <col style={{ width: '90px' }} />
          <col style={{ width: '120px' }} />
          {attendanceDays.map((day) => (
            <col key={day} style={{ width: '28px' }} />
          ))}
          <col style={{ width: '48px' }} />
          <col style={{ width: '48px' }} />
          <col style={{ width: '48px' }} />
          <col style={{ width: '52px' }} />
          <col style={{ width: '55px' }} />
        </colgroup>

        {/* =====================================================
            TABLE HEADER
        ====================================================== */}
        <thead>

          {/* ================= FIRST HEADER ROW ================= */}
          <tr className="bg-[#063b67] text-white">

            {/* S.No. */}
            <th
              rowSpan={2}
              className="sticky left-0 top-0 z-30 w-[45px] min-w-[45px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle shadow-[1px_0_0_0_#9db3c4]"
            >
              <div className="relative z-10 flex h-full min-h-[50px] items-center justify-center px-1 text-center text-[10px] font-bold text-white">
                S.No.
              </div>
            </th>

            {/* Employee Name */}
            <th
              rowSpan={2}
              className="sticky left-[45px] top-0 z-30 w-[140px] min-w-[140px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle shadow-[1px_0_0_0_#9db3c4]"
            >
              <div className="relative z-10 flex h-full min-h-[50px] items-center justify-center px-1.5 text-center text-[10px] font-bold text-white">
                Employee Name
              </div>
            </th>

            {/* Employee ID */}
            <th
              rowSpan={2}
              className="sticky left-[185px] top-0 z-30 w-[90px] min-w-[90px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle shadow-[1px_0_0_0_#9db3c4]"
            >
              <div className="relative z-10 flex h-full min-h-[50px] items-center justify-center px-1 text-center text-[10px] font-bold text-white">
                Employee ID
              </div>
            </th>

            {/* Designation */}
            <th
              rowSpan={2}
              className="sticky left-[275px] top-0 z-30 w-[120px] min-w-[120px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle shadow-[1px_0_0_0_#9db3c4]"
            >
              <div className="relative z-10 flex h-full min-h-[50px] items-center justify-center px-1.5 text-center text-[10px] font-bold text-white">
                Designation
              </div>
            </th>

            {/* Date */}
            <th
              colSpan={attendanceDays.length}
              className="h-[25px] border border-[#9db3c4] bg-[#063b67] px-1 text-center align-middle text-[11px] font-bold text-white"
            >
              Date (1 - {totalDays})
            </th>

            {/* Present */}
            <th
              rowSpan={2}
              className="w-[48px] min-w-[48px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] items-center justify-center px-1 text-center text-[9px] font-bold text-white">
                Present
              </div>
            </th>

            {/* Absent */}
            <th
              rowSpan={2}
              className="w-[48px] min-w-[48px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] items-center justify-center px-1 text-center text-[9px] font-bold text-white">
                Absent
              </div>
            </th>

            {/* Leave */}
            <th
              rowSpan={2}
              className="w-[48px] min-w-[48px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] items-center justify-center px-1 text-center text-[9px] font-bold text-white">
                Leave
              </div>
            </th>

            {/* Half Day */}
            <th
              rowSpan={2}
              className="w-[52px] min-w-[52px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] items-center justify-center px-1 text-center text-[9px] font-bold text-white leading-tight">
                Half Day
              </div>
            </th>

            {/* Total Days */}
            <th
              rowSpan={2}
              className="w-[55px] min-w-[55px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] flex-col items-center justify-center px-1 text-center text-[9px] font-bold text-white leading-tight">
                <span>Total</span>
                <span>Days</span>
              </div>
            </th>
          </tr>

          {/* ================= DATE ROW ================= */}
          <tr className="bg-[#063b67]">
            {attendanceDays.map((day) => (
              <th
                key={day}
                className="h-[24px] w-[28px] min-w-[28px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle text-[9px] font-bold text-white"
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