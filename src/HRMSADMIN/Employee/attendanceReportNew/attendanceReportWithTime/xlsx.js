


import * as XLSX from 'xlsx-js-style';

export const downloadAttendanceExcel = ({
  attendance,
  attendanceMonth,
  attendanceYear,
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

    // Convert API time (HH:mm:ss or ISO timestamp) into 12-hour format
    const formatTime = (time) => {
      if (!time) return '';

      let timeStr = String(time).trim();
      if (
        !timeStr ||
        timeStr === 'null' ||
        timeStr === 'undefined' ||
        timeStr === '—' ||
        timeStr === '-' ||
        timeStr === '00:00:00'
      ) {
        return '';
      }

      if (timeStr.includes('T')) {
        timeStr = timeStr.split('T')[1];
      }

      const parts = timeStr.split(':');
      if (parts.length < 2) return timeStr;

      const hour = Number(parts[0]);
      if (isNaN(hour)) return timeStr;

      const minutes = String(parts[1]).padStart(2, '0');
      const period = hour >= 12 ? 'PM' : 'AM';
      const formattedHour = hour % 12 || 12;

      return `${String(formattedHour).padStart(2, '0')}:${minutes} ${period}`;
    };

    // Prepare employee rows with attendance time
    const rows = attendance.map((employee, index) => {
      const attendanceDays = Array.from({ length: 31 }, (_, dayIndex) => {
        const dayNumber = String(dayIndex + 1).padStart(2, '0');
        const status = employee[`Day${dayNumber}`] ?? '';

        const checkInTime = employee[`Day${dayNumber}CheckInTime`];
        const checkOutTime = employee[`Day${dayNumber}CheckOutTime`];

        const inFormatted = formatTime(checkInTime);
        const outFormatted = formatTime(checkOutTime);

        const st = String(status ?? '').trim().toUpperCase();

        if (inFormatted || outFormatted) {
          const attendanceDetails = [st || 'P'];

          if (inFormatted) {
            attendanceDetails.push(`In: ${inFormatted}`);
          }

          if (outFormatted) {
            attendanceDetails.push(`Out: ${outFormatted}`);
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
            name: 'Calibri',
            bold: true,
            sz: 8.5,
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
            name: 'Calibri',
            bold: true,
            sz: 9,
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
            name: 'Calibri',
            bold: true,
            sz: 9,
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
            name: 'Calibri',
            bold: true,
            sz: 9,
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
            name: 'Calibri',
            bold: true,
            sz: 8.5,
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
            name: 'Calibri',
            bold: true,
            sz: 8.5,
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
            name: 'Calibri',
            bold: true,
            sz: 9,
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
          name: 'Calibri',
          sz: 9,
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
          font: existingStyle.font || { name: 'Calibri', sz: 9.5 },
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

    // Column widths
    worksheet['!cols'] = [
      { wch: 8 },
      { wch: 28 },
      { wch: 16 },
      { wch: 24 },

      ...Array.from({ length: 31 }, () => ({ wch: 19 })),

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

    // Row heights (58pt ensures all 3 lines: Status, In Time, and Out Time are fully visible without clipping)
    worksheet['!rows'] = [
      { hpt: 30 },
      { hpt: 22 },
      { hpt: 8 },
      { hpt: 26 },
      ...rows.map(() => ({ hpt: 58 })),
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
