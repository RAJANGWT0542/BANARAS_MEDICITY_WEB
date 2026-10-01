import * as XLSX from "xlsx";

export const downloadAttendanceExcel = ({
  attendance = [],
  attendanceMonth = 9,
  attendanceYear = 2026,
}) => {
  if (!attendance.length) {
    alert("Attendance data is not available.");
    return;
  }

  try {
    const headers = [
      "S.No.",
      "Employee Name",
      "Employee ID",
      "Designation",

      ...Array.from({ length: 31 }, (_, index) => String(index + 1)),

      "Present",
      "Absent",
      "Leave",
      "Half Day",
      "Week Off",
      "Holiday",
      "Total Days",
      "Payable Days",

      "Gross Salary",
      "PF",
      "ESIC",
      "Total Deduction",
      "Net Salary",
    ];

    const rows = attendance.map((employee, index) => {
      const attendanceDays = Array.from({ length: 31 }, (_, dayIndex) => {
        const dayNumber = String(dayIndex + 1).padStart(2, "0");

        return employee[`Day${dayNumber}`] ?? "";
      });

      return [
        index + 1,

        employee.EmployeeName ?? "",

        employee.EmployeeCode ?? employee.EmployeeId ?? "",

        employee.DesignationName ?? employee.Designation ?? "",

        ...attendanceDays,

        employee.PresentDays ?? 0,

        employee.AbsentDays ?? 0,

        employee.LeaveDays ?? 0,

        employee.HalfDays ?? 0,

        employee.WeekOffDays ?? 0,

        employee.HolidayDays ?? 0,

        employee.TotalDays ?? 0,

        employee.PayableDays ?? 0,

        employee.GrossSalary ?? 0,

        employee.PFEmployee ?? 0,

        employee.ESICEmployee ?? 0,

        employee.TotalDeduction ?? 0,

        employee.NetSalary ?? 0,
      ];
    });

    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);

    worksheet["!cols"] = [
      { wch: 8 },

      { wch: 28 },

      { wch: 16 },

      { wch: 24 },

      ...Array.from({ length: 31 }, () => ({ wch: 6 })),

      { wch: 10 },
      { wch: 10 },
      { wch: 10 },
      { wch: 10 },
      { wch: 10 },
      { wch: 10 },
      { wch: 12 },
      { wch: 14 },

      { wch: 16 },
      { wch: 14 },
      { wch: 14 },
      { wch: 18 },
      { wch: 16 },
    ];

    worksheet["!freeze"] = {
      xSplit: 4,
      ySplit: 1,
    };

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance");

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

    const monthName =
      MONTH_NAMES[(Number(attendanceMonth) || 9) - 1] || "September";

    XLSX.writeFile(
      workbook,
      `Employee-Attendance-Salary-${monthName}-${attendanceYear}.xlsx`,
    );

    console.log("Excel downloaded successfully with attendance + salary data.");
  } catch (error) {
    console.error("Error downloading Excel sheet:", error);

    alert("Unable to download Excel sheet. Please try again.");
  }
};