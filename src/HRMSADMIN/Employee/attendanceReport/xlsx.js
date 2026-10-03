import * as XLSX from 'xlsx-js-style';

export const downloadAttendanceExcel = ({
  attendance = [],
  attendanceMonth = 9,
  attendanceYear = 2026,
}) => {
  if (!attendance.length) {
    alert('Attendance data is not available.');
    return;
  }

  try {
    const headers = [
      'S.No.',
      'Employee Name',
      'Employee ID',
      'Designation',

      ...Array.from({ length: 31 }, (_, index) => String(index + 1)),

      'Present',
      'Absent',
      'Leave',
      'Half Day',
      'Week Off',
      'Holiday',
      'Total Days',
      'Payable Days',

      'Gross Salary',
      'PF',
      'ESIC',
      'Total Deduction',
      'Net Salary',
    ];

    const rows = attendance.map((employee, index) => {
      const attendanceDays = Array.from({ length: 31 }, (_, dayIndex) => {
        const dayNumber = String(dayIndex + 1).padStart(2, '0');

        return employee[`Day${dayNumber}`] ?? '';
      });

      return [
        index + 1,
        employee.EmployeeName ?? '',
        employee.EmployeeCode ?? employee.EmployeeId ?? '',
        employee.DesignationName ?? employee.Designation ??'',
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

    const borderStyle = {
      top: {
        style: 'thin',
        color: { rgb: 'D0D7DE' },
      },
      bottom: {
        style: 'thin',
        color: { rgb: 'D0D7DE' },
      },
      left: {
        style: 'thin',
        color: { rgb: 'D0D7DE' },
      },
      right: {
        style: 'thin',
        color: { rgb: 'D0D7DE' },
      },
    };

    for (let col = 0; col < headers.length; col++) {
      const cellAddress = XLSX.utils.encode_cell({
        r: 0,
        c: col,
      });

      if (worksheet[cellAddress]) {
        worksheet[cellAddress].s = {
          font: {
            bold: true,
            color: {
              rgb: 'FFFFFF',
            },
          },

          fill: {
            patternType: 'solid',
            fgColor: {
              rgb: '073B63',
            },
          },

          alignment: {
            horizontal: 'center',
            vertical: 'center',
          },

          border: borderStyle,
        };
      }
    }

    const getAttendanceStyle = (value) => {
      const status = String(value || '')
        .trim()
        .toUpperCase();

      if (status === 'P') {
        return {
          font: {
            bold: true,
            color: {
              rgb: '008000',
            },
          },
          fill: {
            patternType: 'solid',
            fgColor: {
              rgb: 'E8F5E9',
            },
          },
        };
      }

      if (status === 'A') {
        return {
          font: {
            bold: true,
            color: {
              rgb: 'FF0000',
            },
          },
          fill: {
            patternType: 'solid',
            fgColor: {
              rgb: 'FFEBEE',
            },
          },
        };
      }

      if (status === 'L') {
        return {
          font: {
            bold: true,
            color: {
              rgb: 'D97706',
            },
          },
          fill: {
            patternType: 'solid',
            fgColor: {
              rgb: 'FFF7D6',
            },
          },
        };
      }

      if (status === 'WO') {
        return {
          font: {
            bold: true,
            color: {
              rgb: '64748B',
            },
          },
          fill: {
            patternType: 'solid',
            fgColor: {
              rgb: 'E2E8F0',
            },
          },
        };
      }

      if (status === 'WFH') {
        return {
          font: {
            bold: true,
            color: {
              rgb: '7C3AED',
            },
          },
          fill: {
            patternType: 'solid',
            fgColor: {
              rgb: 'F3E8FF',
            },
          },
        };
      }

      if (status === 'H' || status === 'HD') {
        return {
          font: {
            bold: true,
            color: {
              rgb: 'EA580C',
            },
          },
          fill: {
            patternType: 'solid',
            fgColor: {
              rgb: 'FFEDD5',
            },
          },
        };
      }

      if (status === 'H' || status === 'HOL') {
        return {
          font: {
            bold: true,
            color: {
              rgb: '2563EB',
            },
          },
          fill: {
            patternType: 'solid',
            fgColor: {
              rgb: 'DBEAFE',
            },
          },
        };
      }

      return {
        font: {
          color: {
            rgb: '000000',
          },
        },
      };
    };

    attendance.forEach((employee, rowIndex) => {
      for (let dayIndex = 0; dayIndex < 31; dayIndex++) {
        const dayNumber = String(dayIndex + 1).padStart(2, '0');

        const status = employee[`Day${dayNumber}`] ?? '';

        const cellAddress = XLSX.utils.encode_cell({
          r: rowIndex + 1,
          c: dayIndex + 4,
        });

        if (!worksheet[cellAddress]) continue;

        const statusStyle = getAttendanceStyle(status);

        worksheet[cellAddress].s = {
          ...statusStyle,

          alignment: {
            horizontal: 'center',
            vertical: 'center',
          },

          border: borderStyle,
        };
      }
    });

    for (let row = 1; row <= rows.length; row++) {
      for (let col = 0; col < headers.length; col++) {
        const cellAddress = XLSX.utils.encode_cell({
          r: row,
          c: col,
        });

        if (!worksheet[cellAddress]) continue;

        worksheet[cellAddress].s = {
          ...(worksheet[cellAddress].s || {}),

          border: borderStyle,

          alignment: {
            vertical: 'center',
            horizontal: col >= 4 && col <= 34 ? 'center' : 'left',
          },
        };
      }
    }

    worksheet['!cols'] = [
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

    worksheet['!freeze'] = {
      xSplit: 4,
      ySplit: 1,
    };

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance');

    const MONTH_NAMES = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];

    const monthName = MONTH_NAMES[(Number(attendanceMonth) || 9) - 1] || 'September';

    XLSX.writeFile(workbook, `Employee-Attendance-Salary-${monthName}-${attendanceYear}.xlsx`);

    console.log('Excel downloaded successfully with attendance + salary data.');
  } catch (error) {
    console.error('Error downloading Excel sheet:', error);

    alert('Unable to download Excel sheet. Please try again.');
  }
};
