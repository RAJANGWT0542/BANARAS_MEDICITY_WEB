import AttendanceDepartment from "./AttendanceDepartment";

const AttendanceTable = ({ attendance = [] }) => {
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

  const attendanceDays = Array.from(
    { length: totalDays },
    (_, index) => index + 1
  );

  return (
    <div className="max-h-[calc(100vh-2rem)] w-full overflow-auto">
      <table className="w-full min-w-[2051px] table-fixed border-collapse">
        <colgroup>
          {/* S.No */}
          <col style={{ width: "45px" }} />

          {/* Employee Name */}
          <col style={{ width: "140px" }} />

          {/* Employee ID */}
          <col style={{ width: "90px" }} />

          {/* Designation */}
          <col style={{ width: "120px" }} />

          {/* Date Columns */}
          {attendanceDays.map((day) => (
            <col
              key={day}
              style={{ width: "82px" }}
            />
          ))}

          {/* Present */}
          <col style={{ width: "48px" }} />

          {/* Absent */}
          <col style={{ width: "48px" }} />

          {/* Leave */}
          <col style={{ width: "48px" }} />

          {/* Half Day */}
          <col style={{ width: "52px" }} />

          {/* Week Off */}
          <col style={{ width: "55px" }} />

          {/* Holiday */}
          <col style={{ width: "55px" }} />

          {/* Total Days */}
          <col style={{ width: "55px" }} />

          {/* Payable Days */}
          <col style={{ width: "65px" }} />

          {/* Gross Salary */}
          <col style={{ width: "85px" }} />

          {/* PF */}
          <col style={{ width: "65px" }} />

          {/* ESIC */}
          <col style={{ width: "65px" }} />

          {/* Total Deduction */}
          <col style={{ width: "90px" }} />

          {/* Net Salary */}
          <col style={{ width: "85px" }} />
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
              // className="sticky top-0 z-20 h-[25px] border border-[#9db3c4] bg-[#063b67] px-1 text-center align-middle text-[11px] font-bold text-white"
           
           className="sticky top-[25px] z-20 h-[24px] w-[82px] min-w-[82px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle text-[9px] font-bold text-white"
           >
              Date (1 - {totalDays})
            </th>

            {/* Present */}
            <th
              rowSpan={2}
              className="sticky top-0 z-20 w-[48px] min-w-[48px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] items-center justify-center px-1 text-center text-[9px] font-bold text-white">
                Present
              </div>
            </th>

            {/* Absent */}
            <th
              rowSpan={2}
              className="sticky top-0 z-20 w-[48px] min-w-[48px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] items-center justify-center px-1 text-center text-[9px] font-bold text-white">
                Absent
              </div>
            </th>

            {/* Leave */}
            <th
              rowSpan={2}
              className="sticky top-0 z-20 w-[48px] min-w-[48px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] items-center justify-center px-1 text-center text-[9px] font-bold text-white">
                Leave
              </div>
            </th>

            {/* Half Day */}
            <th
              rowSpan={2}
              className="sticky top-0 z-20 w-[52px] min-w-[52px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] items-center justify-center px-1 text-center text-[9px] font-bold text-white leading-tight">
                Half Day
              </div>
            </th>

            {/* Week Off */}
            <th
              rowSpan={2}
              className="sticky top-0 z-20 w-[55px] min-w-[55px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] flex-col items-center justify-center px-1 text-center text-[9px] font-bold text-white leading-tight">
                <span>Week</span>
                <span>Off</span>
              </div>
            </th>

            {/* Holiday */}
            <th
              rowSpan={2}
              className="sticky top-0 z-20 w-[55px] min-w-[55px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] flex-col items-center justify-center px-1 text-center text-[9px] font-bold text-white leading-tight">
                <span>Holiday</span>
              </div>
            </th>

            {/* Total Days */}
            <th
              rowSpan={2}
              className="sticky top-0 z-20 w-[55px] min-w-[55px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] flex-col items-center justify-center px-1 text-center text-[9px] font-bold text-white leading-tight">
                <span>Total</span>
                <span>Days</span>
              </div>
            </th>

            {/* Payable Days */}
            <th
              rowSpan={2}
              className="sticky top-0 z-20 w-[65px] min-w-[65px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] flex-col items-center justify-center px-1 text-center text-[9px] font-bold text-white leading-tight">
                <span>Payable</span>
                <span>Days</span>
              </div>
            </th>

            {/* Gross Salary */}
            <th
              rowSpan={2}
              className="sticky top-0 z-20 w-[85px] min-w-[85px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] flex-col items-center justify-center px-1 text-center text-[9px] font-bold text-white leading-tight">
                <span>Gross</span>
                <span>Salary</span>
              </div>
            </th>

            {/* PF */}
            <th
              rowSpan={2}
              className="sticky top-0 z-20 w-[65px] min-w-[65px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] items-center justify-center px-1 text-center text-[9px] font-bold text-white">
                PF
              </div>
            </th>

            {/* ESIC */}
            <th
              rowSpan={2}
              className="sticky top-0 z-20 w-[65px] min-w-[65px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] items-center justify-center px-1 text-center text-[9px] font-bold text-white">
                ESIC
              </div>
            </th>

            {/* Total Deduction */}
            <th
              rowSpan={2}
              className="sticky top-0 z-20 w-[90px] min-w-[90px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] flex-col items-center justify-center px-1 text-center text-[9px] font-bold text-white leading-tight">
                <span>Total</span>
                <span>Deduction</span>
              </div>
            </th>

            {/* Net Salary */}
            <th
              rowSpan={2}
              className="sticky top-0 z-20 w-[85px] min-w-[85px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle"
            >
              <div className="relative z-10 flex h-full min-h-[50px] flex-col items-center justify-center px-1 text-center text-[9px] font-bold text-white leading-tight">
                <span>Net</span>
                <span>Salary</span>
              </div>
            </th>
          </tr>

          {/* ================= DATE ROW ================= */}
          <tr className="bg-[#063b67]">
            {attendanceDays.map((day) => (
              <th
                key={day}
                className="sticky top-[25px] z-20 h-[24px] w-[28px] min-w-[28px] border border-[#9db3c4] bg-[#063b67] p-0 text-center align-middle text-[9px] font-bold text-white"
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