// import * as XLSX from 'xlsx-js-style';

// export const downloadAttendanceExcel = ({
//   attendance = [],
//   attendanceMonth = 9,
//   attendanceYear = 2026,
// }) => {
//   if (!attendance.length) {
//     alert('Attendance data is not available.');
//     return;
//   }

//   try {
//     const headers = [
//       'S.No.',
//       'Employee Name',
//       'Employee ID',
//       'Designation',

//       ...Array.from({ length: 31 }, (_, index) => String(index + 1)),

//       'Present',
//       'Absent',
//       'Leave',
//       'Half Day',
//       'Week Off',
//       'Holiday',
//       'Total Days',
//       'Payable Days',

//       'Gross Salary',
//       'PF',
//       'ESIC',
//       'Total Deduction',
//       'Net Salary',
//     ];

//     const rows = attendance.map((employee, index) => {
      
//       const attendanceDays = Array.from({ length: 31 }, (_, dayIndex) => {
//         const dayNumber = String(dayIndex + 1).padStart(2, '0');

//         return employee[`Day${dayNumber}`] ?? '';
//       });

//       return [
//         index + 1,
//         employee.EmployeeName ?? '',
//         employee.EmployeeCode ?? employee.EmployeeId ?? '',
//         employee.DesignationName ?? employee.Designation ??'',
//         ...attendanceDays,
//         employee.PresentDays ?? 0,
//         employee.AbsentDays ?? 0,
//         employee.LeaveDays ?? 0,
//         employee.HalfDays ?? 0,
//         employee.WeekOffDays ?? 0,
//         employee.HolidayDays ?? 0,
//         employee.TotalDays ?? 0,
//         employee.PayableDays ?? 0,
//         employee.GrossSalary ?? 0,
//         employee.PFEmployee ?? 0,
//         employee.ESICEmployee ?? 0,
//         employee.TotalDeduction ?? 0,
//         employee.NetSalary ?? 0,
//       ];
//     });

//     const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);

//     const borderStyle = {
//       top: {
//         style: 'thin',
//         color: { rgb: 'D0D7DE' },
//       },
//       bottom: {
//         style: 'thin',
//         color: { rgb: 'D0D7DE' },
//       },
//       left: {
//         style: 'thin',
//         color: { rgb: 'D0D7DE' },
//       },
//       right: {
//         style: 'thin',
//         color: { rgb: 'D0D7DE' },
//       },
//     };

//     for (let col = 0; col < headers.length; col++) {
//       const cellAddress = XLSX.utils.encode_cell({
//         r: 0,
//         c: col,
//       });

//       if (worksheet[cellAddress]) {
//         worksheet[cellAddress].s = {
//           font: {
//             bold: true,
//             color: {
//               rgb: 'FFFFFF',
//             },
//           },

//           fill: {
//             patternType: 'solid',
//             fgColor: {
//               rgb: '073B63',
//             },
//           },

//           alignment: {
//             horizontal: 'center',
//             vertical: 'center',
//           },

//           border: borderStyle,
//         };
//       }
//     }

//     const getAttendanceStyle = (value) => {
//       const status = String(value || '')
//         .trim()
//         .toUpperCase();

//       if (status === 'P') {
//         return {
//           font: {
//             bold: true,
//             color: {
//               rgb: '008000',
//             },
//           },
//           fill: {
//             patternType: 'solid',
//             fgColor: {
//               rgb: 'E8F5E9',
//             },
//           },
//         };
//       }

//       if (status === 'A') {
//         return {
//           font: {
//             bold: true,
//             color: {
//               rgb: 'FF0000',
//             },
//           },
//           fill: {
//             patternType: 'solid',
//             fgColor: {
//               rgb: 'FFEBEE',
//             },
//           },
//         };
//       }

//       if (status === 'L') {
//         return {
//           font: {
//             bold: true,
//             color: {
//               rgb: 'D97706',
//             },
//           },
//           fill: {
//             patternType: 'solid',
//             fgColor: {
//               rgb: 'FFF7D6',
//             },
//           },
//         };
//       }

//       if (status === 'WO') {
//         return {
//           font: {
//             bold: true,
//             color: {
//               rgb: '64748B',
//             },
//           },
//           fill: {
//             patternType: 'solid',
//             fgColor: {
//               rgb: 'E2E8F0',
//             },
//           },
//         };
//       }

//       if (status === 'WFH') {
//         return {
//           font: {
//             bold: true,
//             color: {
//               rgb: '7C3AED',
//             },
//           },
//           fill: {
//             patternType: 'solid',
//             fgColor: {
//               rgb: 'F3E8FF',
//             },
//           },
//         };
//       }

//       if (status === 'H' || status === 'HD') {
//         return {
//           font: {
//             bold: true,
//             color: {
//               rgb: 'EA580C',
//             },
//           },
//           fill: {
//             patternType: 'solid',
//             fgColor: {
//               rgb: 'FFEDD5',
//             },
//           },
//         };
//       }

//       if (status === 'H' || status === 'HOL') {
//         return {
//           font: {
//             bold: true,
//             color: {
//               rgb: '2563EB',
//             },
//           },
//           fill: {
//             patternType: 'solid',
//             fgColor: {
//               rgb: 'DBEAFE',
//             },
//           },
//         };
//       }

//       return {
//         font: {
//           color: {
//             rgb: '000000',
//           },
//         },
//       };
//     };

//     attendance.forEach((employee, rowIndex) => {
//       for (let dayIndex = 0; dayIndex < 31; dayIndex++) {
//         const dayNumber = String(dayIndex + 1).padStart(2, '0');

//         const status = employee[`Day${dayNumber}`] ?? '';

//         const cellAddress = XLSX.utils.encode_cell({
//           r: rowIndex + 1,
//           c: dayIndex + 4,
//         });

//         if (!worksheet[cellAddress]) continue;

//         const statusStyle = getAttendanceStyle(status);

//         worksheet[cellAddress].s = {
//           ...statusStyle,

//           alignment: {
//             horizontal: 'center',
//             vertical: 'center',
//           },

//           border: borderStyle,
//         };
//       }
//     });

//     for (let row = 1; row <= rows.length; row++) {
//       for (let col = 0; col < headers.length; col++) {
//         const cellAddress = XLSX.utils.encode_cell({
//           r: row,
//           c: col,
//         });

//         if (!worksheet[cellAddress]) continue;

//         worksheet[cellAddress].s = {
//           ...(worksheet[cellAddress].s || {}),

//           border: borderStyle,

//           alignment: {
//             vertical: 'center',
//             horizontal: col >= 4 && col <= 34 ? 'center' : 'left',
//           },
//         };
//       }
//     }

//     worksheet['!cols'] = [
//       { wch: 8 },
//       { wch: 28 },
//       { wch: 16 },
//       { wch: 24 },

//       ...Array.from({ length: 31 }, () => ({ wch: 6 })),

//       { wch: 10 },
//       { wch: 10 },
//       { wch: 10 },
//       { wch: 10 },
//       { wch: 10 },
//       { wch: 10 },
//       { wch: 12 },
//       { wch: 14 },

//       { wch: 16 },
//       { wch: 14 },
//       { wch: 14 },
//       { wch: 18 },
//       { wch: 16 },
//     ];

//     worksheet['!freeze'] = {
//       xSplit: 4,
//       ySplit: 1,
//     };

//     const workbook = XLSX.utils.book_new();

//     XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance');

//     const MONTH_NAMES = [
//       'January',
//       'February',
//       'March',
//       'April',
//       'May',
//       'June',
//       'July',
//       'August',
//       'September',
//       'October',
//       'November',
//       'December',
//     ];

//     const monthName = MONTH_NAMES[(Number(attendanceMonth) || 9) - 1] || 'September';

//     XLSX.writeFile(workbook, `Employee-Attendance-Salary-${monthName}-${attendanceYear}.xlsx`);

//     console.log('Excel downloaded successfully with attendance + salary data.');
//   } catch (error) {
//     console.error('Error downloading Excel sheet:', error);

//     alert('Unable to download Excel sheet. Please try again.');
//   }
// };





import * as XLSX from 'xlsx-js-style';

export const downloadAttendanceExcel = ({
  attendance: attendance,
  salaryByEmployeeId: salaryByEmployeeId,
  summary: summary,
  attendanceMonth: attendanceMonth,
  attendanceYear: attendanceYear,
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

const monthIndex = Number(attendanceMonth) - 1;
const monthName = MONTH_NAMES[monthIndex] || 'September';

    const subtitle = `Attendance Report - ${monthName} ${attendanceYear}`;

    // Convert API time (HH:mm:ss) into 12-hour format
    const formatTime = (time) => {
      if (!time) return '—';

      const [hours, minutes] = String(time).split(':');
      const hour = Number(hours);
      const formattedHour = hour % 12 || 12;
      const period = hour >= 12 ? 'PM' : 'AM';

      return `${String(formattedHour).padStart(2, '0')}:${minutes} ${period}`;
    };

    // Prepare employee rows with attendance time
    const rows = attendance.map((employee, index) => {
      const attendanceDays = Array.from({ length: 31 }, (_, dayIndex) => {
        const dayNumber = String(dayIndex + 1).padStart(2, '0');
        const status = employee[`Day${dayNumber}`] ?? '';

        const checkInTime = employee[`Day${dayNumber}CheckInTime`];
        const checkOutTime = employee[`Day${dayNumber}CheckOutTime`];

      
if (String(status).trim().toUpperCase() === 'P') {
  const attendanceDetails = ['P'];

  if (checkInTime) {
    attendanceDetails.push(`In: ${formatTime(checkInTime)}`);
  }

  if (checkOutTime) {
    attendanceDetails.push(`Out: ${formatTime(checkOutTime)}`);
  }

  return attendanceDetails.join('\n');
}


        return status;
      });

      return [
        index + 1,
        employee.EmployeeName ?? '',
        employee.EmployeeCode ?? employee.EmployeeId ?? '',
        employee.DesignationName ?? employee.Designation ?? '',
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

    // Add title and subtitle above the attendance table
    const worksheet = XLSX.utils.aoa_to_sheet([
      ['Employee Attendance Sheet'],
      [subtitle],
      [],
      headers,
      ...rows,
    ]);

    // Merge title and subtitle across all columns
    worksheet['!merges'] = [
      {
        s: { r: 0, c: 0 },
        e: { r: 0, c: headers.length - 1 },
      },
      {
        s: { r: 1, c: 0 },
        e: { r: 1, c: headers.length - 1 },
      },
    ];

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

    // Title styling
 worksheet['A1'].s = {
  font: {
    bold: true,
    sz: 16,
    color: { rgb: 'FFFFFF' },
  },
  fill: {
    patternType: 'solid',
    fgColor: { rgb: '073B63' },
  },
  alignment: {
    horizontal: 'center',
    vertical: 'center',
  },
  border: {},
};

    // Subtitle styling
worksheet['A2'].s = {
  font: {
    bold: true,
    sz: 11,
    color: { rgb: '073B63' },
  },
  fill: {
    patternType: 'solid',
    fgColor: { rgb: 'EAF2F8' },
  },
  alignment: {
    horizontal: 'center',
    vertical: 'center',
  },
  border: {},
};
    // Table header styling (row 4)
    for (let col = 0; col < headers.length; col++) {
      const cellAddress = XLSX.utils.encode_cell({
        r: 3,
        c: col,
      });

      if (worksheet[cellAddress]) {
        worksheet[cellAddress].s = {
          font: {
            bold: true,
            color: { rgb: 'FFFFFF' },
          },
          fill: {
            patternType: 'solid',
            fgColor: { rgb: '073B63' },
          },
          alignment: {
            horizontal: 'center',
            vertical: 'center',
            wrapText: true,
          },
          border: borderStyle,
        };
      }
    }

    // Existing attendance colors
    const getAttendanceStyle = (value) => {
      const status = String(value || '')
        .trim()
        .toUpperCase();

      if (status === 'P') {
        return {
          font: {
            bold: true,
            color: { rgb: '008000' },
          },
          fill: {
            patternType: 'solid',
            fgColor: { rgb: 'E8F5E9' },
          },
        };
      }

      if (status === 'A') {
        return {
          font: {
            bold: true,
            color: { rgb: 'FF0000' },
          },
          fill: {
            patternType: 'solid',
            fgColor: { rgb: 'FFEBEE' },
          },
        };
      }

      if (status === 'L') {
        return {
          font: {
            bold: true,
            color: { rgb: 'D97706' },
          },
          fill: {
            patternType: 'solid',
            fgColor: { rgb: 'FFF7D6' },
          },
        };
      }

      if (status === 'WO') {
        return {
          font: {
            bold: true,
            color: { rgb: '64748B' },
          },
          fill: {
            patternType: 'solid',
            fgColor: { rgb: 'E2E8F0' },
          },
        };
      }

      if (status === 'WFH') {
        return {
          font: {
            bold: true,
            color: { rgb: '7C3AED' },
          },
          fill: {
            patternType: 'solid',
            fgColor: { rgb: 'F3E8FF' },
          },
        };
      }

      if (status === 'H' || status === 'HD') {
        return {
          font: {
            bold: true,
            color: { rgb: 'EA580C' },
          },
          fill: {
            patternType: 'solid',
            fgColor: { rgb: 'FFEDD5' },
          },
        };
      }

      if (status === 'HOL' || status === 'R') {
        return {
          font: {
            bold: true,
            color: { rgb: '2563EB' },
          },
          fill: {
            patternType: 'solid',
            fgColor: { rgb: 'DBEAFE' },
          },
        };
      }

      return {
        font: {
          color: { rgb: '000000' },
        },
      };
    };

    // Attendance styling (data starts at row 5)
    attendance.forEach((employee, rowIndex) => {
      for (let dayIndex = 0; dayIndex < 31; dayIndex++) {
        const dayNumber = String(dayIndex + 1).padStart(2, '0');
        const status = employee[`Day${dayNumber}`] ?? '';

        const cellAddress = XLSX.utils.encode_cell({
          r: rowIndex + 4,
          c: dayIndex + 4,
        });

        if (!worksheet[cellAddress]) continue;

        worksheet[cellAddress].s = {
          ...getAttendanceStyle(status),
          alignment: {
            horizontal: 'center',
            vertical: 'center',
            wrapText: true,
          },
          border: borderStyle,
        };
      }
    });

    // Apply borders and alignment to all data cells
    for (let row = 4; row < rows.length + 4; row++) {
      for (let col = 0; col < headers.length; col++) {
        const cellAddress = XLSX.utils.encode_cell({
          r: row,
          c: col,
        });

        if (!worksheet[cellAddress]) continue;

        const existingStyle = worksheet[cellAddress].s || {};

        worksheet[cellAddress].s = {
          ...existingStyle,
          border: borderStyle,
          alignment: {
            ...(existingStyle.alignment || {}),
            vertical: 'center',
            horizontal: col >= 4 && col <= 34 ? 'center' : 'left',
            ...(col >= 4 && col <= 34 ? { wrapText: true } : {}),
          },
        };
      }
    }

    // Preserve existing column widths
    worksheet['!cols'] = [
      { wch: 8 },
      { wch: 28 },
      { wch: 16 },
      { wch: 24 },

      ...Array.from({ length: 31 }, () => ({ wch: 17 })),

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

    // Fixed row heights
    worksheet['!rows'] = [
      { hpt: 30 },
      { hpt: 22 },
      { hpt: 8 },
      { hpt: 24 },
      ...rows.map(() => ({ hpt: 42 })),
    ];

    // Preserve frozen columns and keep title/header rows visible
    worksheet['!freeze'] = {
      xSplit: 4,
      ySplit: 4,
    };

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance');

    XLSX.writeFile(
      workbook,
      `Employee-Attendance-Salary-${monthName}-${attendanceYear}.xlsx`
    );

    console.log('Excel downloaded successfully with attendance + salary data.');
  } catch (error) {
    console.error('Error downloading Excel sheet:', error);
    alert('Unable to download Excel sheet. Please try again.');
  }
};
