import * as XLSX from 'xlsx-js-style';
import getShiftDisplayCode, { getShiftDisplayColors } from './shiftDisplay';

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

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Check if a daily record falls within MasterFromDate & MasterToDate
const isWithinMasterRange = (record) => {
  if (!record || !record.AttendanceDate) return false;
  if (!record.MasterFromDate || !record.MasterToDate) return true;

  const attDate = String(record.AttendanceDate).split('T')[0];
  const mFrom = String(record.MasterFromDate).split('T')[0];
  const mTo = String(record.MasterToDate).split('T')[0];

  return attDate >= mFrom && attDate <= mTo;
};

const getShiftCode = (record) => {
  if (!record) return '';

  if (!isWithinMasterRange(record)) {
    return '';
  }

  return getShiftDisplayCode(record);
};

// Transform flat daily records into grouped employee rows if not already grouped
const groupEmployees = (rawData) => {
  if (!Array.isArray(rawData)) return [];

  // If already grouped (has numeric day keys)
  if (
    rawData.length > 0 &&
    (rawData[0]['1'] !== undefined || rawData[0]['Day1'] !== undefined)
  ) {
    return rawData;
  }

  const employeeMap = new Map();

  rawData.forEach((record) => {
    const empId = record.EmployeeId ?? record.EmployeeCode;
    if (!empId) return;

    if (!employeeMap.has(empId)) {
      employeeMap.set(empId, {
        EmployeeId: record.EmployeeId,
        EmployeeCode: record.EmployeeCode || '',
        EmployeeName: record.EmployeeName || 'Employee',
        DepartmentId: record.DepartmentId,
        DepartmentName: record.DepartmentName || record.Department || 'Department',
        DesignationName: record.DesignationName || record.Designation || '-',
        TotalDutyDays: 0,
      });
    }

    const emp = employeeMap.get(empId);

    if (record.AttendanceDate) {
      const datePart = String(record.AttendanceDate).split('T')[0];
      const parts = datePart.split('-');
      const dayNum =
        parts.length === 3
          ? parseInt(parts[2], 10)
          : new Date(record.AttendanceDate).getDate();

      const shiftCode = getShiftCode(record);

      emp[String(dayNum)] = shiftCode;
      emp[`Day${dayNum}`] = shiftCode;

      if (shiftCode) {
        emp.TotalDutyDays = (emp.TotalDutyDays || 0) + 1;
      }
    }
  });

  return Array.from(employeeMap.values());
};

export const downloadDutyRosterExcel = ({
  employees = [],
  month = 11,
  year = 2026,
  fromDate = '',
  toDate = '',
  shifts = [],
  departmentName = 'All Departments',
  hospitalName = 'SUDHA MEDICAL COLLEGE AND HOSPITAL',
  locationName = 'Main Campus',
}) => {
  if (!employees || employees.length === 0) {
    alert('No duty roster data available to export.');
    return;
  }

  try {
    const effectiveYear = Number(year) || new Date().getFullYear();
    const effectiveMonth = Number(month) || new Date().getMonth() + 1;
    const monthName = MONTH_NAMES[effectiveMonth - 1] || 'November';
    const totalDaysInMonth = new Date(effectiveYear, effectiveMonth, 0).getDate();

    // Group employees if raw
    const employeeRows = groupEmployees(employees);

    // Days array: [{ date: 1, weekday: 'Sun' }, ...]
    const calendarDays = Array.from({ length: totalDaysInMonth }, (_, index) => {
      const date = index + 1;
      const dayIdx = new Date(effectiveYear, effectiveMonth - 1, date).getDay();
      return {
        date,
        weekday: WEEKDAY_NAMES[dayIdx],
        isWeekend: dayIdx === 0, // Sunday
      };
    });

    // Total columns count
    // Columns: [S.No, Employee Name, Employee ID, Department, Designation, ...days, Total Month Days, Duty Days]
    const baseHeaders = ['S.No.', 'Employee Name', 'Employee ID', 'Department', 'Designation'];
    const dayHeaders = calendarDays.map((d) => String(d.date));
    const trailingHeaders = ['Total Month Days', 'Total Duty Days'];
    const fullHeaderRow1 = [...baseHeaders, ...dayHeaders, ...trailingHeaders];

    // Sub-header (Row 6) for weekdays
    const weekdayRow = [
      '',
      '',
      '',
      '',
      '',
      ...calendarDays.map((d) => d.weekday),
      '',
      '',
    ];

    // Data Rows
    const dataRows = employeeRows.map((emp, idx) => {
      let dutyCount = 0;
      const dayCells = calendarDays.map((d) => {
        const val =
          emp[String(d.date)] ??
          emp[`Day${d.date}`] ??
          emp[String(d.date).padStart(2, '0')] ??
          '';
        const record =
          emp.dutyRecords?.[String(d.date)] ??
          emp.dutyRecords?.[`Day${d.date}`] ??
          null;
        const rawValue = String(val).trim();
        const normalized = rawValue
          ? getShiftDisplayCode(record?.ShiftName ? record : rawValue) ||
            rawValue.toUpperCase()
          : '';
        if (normalized && normalized !== 'OFF' && normalized !== 'WH') {
          dutyCount += 1;
        }
        return normalized;
      });

      return [
        idx + 1,
        emp.EmployeeName || 'Employee',
        emp.EmployeeCode || String(emp.EmployeeId || ''),
        emp.DepartmentName || departmentName || '-',
        emp.DesignationName || emp.Designation || '-',
        ...dayCells,
        totalDaysInMonth,
        dutyCount,
      ];
    });

    const shiftLegendRows = [
      ['Shift Timing & Codes Legend:'],
      ['API ShiftName', 'Cell Display'],
      ...shifts.map((shift) => [
        shift.ShiftName || 'Shift',
        getShiftDisplayCode(shift) || shift.ShiftCode || 'S',
      ]),
      ['Weekly Off', 'OFF'],
      ['Holiday', 'WH'],
    ];
    const legendStartRow = 7 + dataRows.length;
    const legendHeaderRow = legendStartRow + 1;

    // Create Worksheet via AOA
    // Row 0: Title banner (Hospital name)
    // Row 1: Subtitle (DUTY ROSTER - Department Wise)
    // Row 2: Metadata (Month, Range, Location)
    // Row 3: Spacer
    // Row 4: Header Row 1 (S.No, Name, Code, Dept, Desig, 1..30, Totals)
    // Row 5: Header Row 2 (Weekdays)
    // Row 6+: Data rows
    const aoa = [
      [hospitalName.toUpperCase()],
      [`EMPLOYEE DUTY ROSTER (Department Wise - ${departmentName})`],
      [
        `Month: ${monthName} - ${effectiveYear}    |    Date Range: ${
          fromDate || 'N/A'
        } to ${toDate || 'N/A'}    |    Location: ${locationName}`,
      ],
      [],
      fullHeaderRow1,
      weekdayRow,
      ...dataRows,
      [],
      ...shiftLegendRows,
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(aoa);

    const totalCols = fullHeaderRow1.length;
    const lastColLetter = XLSX.utils.encode_col(totalCols - 1);

    // Setup Merges
    worksheet['!merges'] = [
      // Row 1: Hospital Name
      { s: { r: 0, c: 0 }, e: { r: 0, c: totalCols - 1 } },
      // Row 2: Subtitle
      { s: { r: 1, c: 0 }, e: { r: 1, c: totalCols - 1 } },
      // Row 3: Metadata
      { s: { r: 2, c: 0 }, e: { r: 2, c: totalCols - 1 } },
      // Base headers merge down over row 4 and row 5
      { s: { r: 4, c: 0 }, e: { r: 5, c: 0 } }, // S.No
      { s: { r: 4, c: 1 }, e: { r: 5, c: 1 } }, // Name
      { s: { r: 4, c: 2 }, e: { r: 5, c: 2 } }, // ID
      { s: { r: 4, c: 3 }, e: { r: 5, c: 3 } }, // Dept
      { s: { r: 4, c: 4 }, e: { r: 5, c: 4 } }, // Desig
      // Trailing headers merge down
      { s: { r: 4, c: totalCols - 2 }, e: { r: 5, c: totalCols - 2 } }, // Total Month Days
      { s: { r: 4, c: totalCols - 1 }, e: { r: 5, c: totalCols - 1 } }, // Total Duty Days
      {
        s: { r: legendStartRow, c: 0 },
        e: { r: legendStartRow, c: totalCols - 1 },
      },
    ];

    // Styles Definition
    const borderThin = {
      top: { style: 'thin', color: { rgb: 'CBD5E1' } },
      bottom: { style: 'thin', color: { rgb: 'CBD5E1' } },
      left: { style: 'thin', color: { rgb: 'CBD5E1' } },
      right: { style: 'thin', color: { rgb: 'CBD5E1' } },
    };

    const borderHeader = {
      top: { style: 'thin', color: { rgb: '022231' } },
      bottom: { style: 'thin', color: { rgb: '022231' } },
      left: { style: 'thin', color: { rgb: '074B6A' } },
      right: { style: 'thin', color: { rgb: '074B6A' } },
    };

    // Apply Style to Title Banner (Row 0)
    const titleCell = XLSX.utils.encode_cell({ r: 0, c: 0 });
    worksheet[titleCell].s = {
      font: { name: 'Calibri', sz: 14, bold: true, color: { rgb: 'FFFFFF' } },
      fill: { patternType: 'solid', fgColor: { rgb: '042E41' } },
      alignment: { horizontal: 'center', vertical: 'center' },
    };

    // Subtitle (Row 1)
    const subtitleCell = XLSX.utils.encode_cell({ r: 1, c: 0 });
    worksheet[subtitleCell].s = {
      font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: '0369A1' } },
      fill: { patternType: 'solid', fgColor: { rgb: 'E0F2FE' } },
      alignment: { horizontal: 'center', vertical: 'center' },
    };

    // Metadata (Row 2)
    const metaCell = XLSX.utils.encode_cell({ r: 2, c: 0 });
    worksheet[metaCell].s = {
      font: { name: 'Calibri', sz: 10, italic: true, color: { rgb: '475569' } },
      fill: { patternType: 'solid', fgColor: { rgb: 'F1F5F9' } },
      alignment: { horizontal: 'center', vertical: 'center' },
    };

    // Headers Styling (Rows 4 & 5)
    for (let c = 0; c < totalCols; c++) {
      const h1Address = XLSX.utils.encode_cell({ r: 4, c });
      if (worksheet[h1Address]) {
        worksheet[h1Address].s = {
          font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: 'FFFFFF' } },
          fill: { patternType: 'solid', fgColor: { rgb: '042E41' } },
          alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
          border: borderHeader,
        };
      }

      const h2Address = XLSX.utils.encode_cell({ r: 5, c });
      if (worksheet[h2Address]) {
        const isSun = c >= 5 && c < 5 + totalDaysInMonth && calendarDays[c - 5]?.isWeekend;
        worksheet[h2Address].s = {
          font: {
            name: 'Calibri',
            sz: 9,
            bold: true,
            color: { rgb: isSun ? 'FCA5A5' : 'E2E8F0' },
          },
          fill: { patternType: 'solid', fgColor: { rgb: '074B6A' } },
          alignment: { horizontal: 'center', vertical: 'center' },
          border: borderHeader,
        };
      }
    }

    // Data Rows Styling (Starts at Row 6)
    dataRows.forEach((row, rowIdx) => {
      const r = rowIdx + 6;
      for (let c = 0; c < totalCols; c++) {
        const cellAddress = XLSX.utils.encode_cell({ r, c });
        if (!worksheet[cellAddress]) continue;

        const val = worksheet[cellAddress].v;
        let cellStyle = {
          font: { name: 'Calibri', sz: 10, color: { rgb: '1E293B' } },
          alignment: { horizontal: 'center', vertical: 'center' },
          border: borderThin,
        };

        // Align text left for Employee Name, Dept, Desig
        if (c === 1 || c === 3 || c === 4) {
          cellStyle.alignment = { horizontal: 'left', vertical: 'center' };
        }

        // Zebra striping for employee data rows
        if (rowIdx % 2 === 1) {
          cellStyle.fill = { patternType: 'solid', fgColor: { rgb: 'F8FAFC' } };
        }

        if (c >= 5 && c < 5 + totalDaysInMonth) {
          const shiftStr = String(val || '').trim().toUpperCase();
          if (shiftStr) {
            const colors = getShiftDisplayColors(shiftStr);
            cellStyle.font = {
              name: 'Calibri',
              sz: 10,
              bold: true,
              color: { rgb: colors.color.slice(1).toUpperCase() },
            };
            cellStyle.fill = {
              patternType: 'solid',
              fgColor: { rgb: colors.backgroundColor.slice(1).toUpperCase() },
            };
          } else if (calendarDays[c - 5]?.isWeekend) {
            // Subtle tint for Sundays if empty
            cellStyle.fill = { patternType: 'solid', fgColor: { rgb: 'F1F5F9' } };
          }
        }

        // Total Duty Days bold highlight
        if (c === totalCols - 1) {
          cellStyle.font = { name: 'Calibri', sz: 10, bold: true, color: { rgb: '042E41' } };
          cellStyle.fill = { patternType: 'solid', fgColor: { rgb: 'E2E8F0' } };
        }

        worksheet[cellAddress].s = cellStyle;
      }
    });

    const legendTitleAddress = XLSX.utils.encode_cell({
      r: legendStartRow,
      c: 0,
    });
    worksheet[legendTitleAddress].s = {
      font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: 'FFFFFF' } },
      fill: { patternType: 'solid', fgColor: { rgb: '042E41' } },
      alignment: { horizontal: 'left', vertical: 'center' },
    };

    for (let c = 0; c < 2; c += 1) {
      const cellAddress = XLSX.utils.encode_cell({
        r: legendHeaderRow,
        c,
      });
      worksheet[cellAddress].s = {
        font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: 'FFFFFF' } },
        fill: { patternType: 'solid', fgColor: { rgb: '074B6A' } },
        alignment: { horizontal: 'left', vertical: 'center' },
        border: borderThin,
      };
    }

    for (let r = legendHeaderRow + 1; r < aoa.length; r += 1) {
      for (let c = 0; c < 2; c += 1) {
        const cellAddress = XLSX.utils.encode_cell({ r, c });
        if (worksheet[cellAddress]) {
          worksheet[cellAddress].s = {
            font: { name: 'Calibri', sz: 10, color: { rgb: '1E293B' } },
            alignment: { horizontal: 'left', vertical: 'center' },
            border: borderThin,
          };
        }
      }

      const codeAddress = XLSX.utils.encode_cell({ r, c: 1 });
      if (worksheet[codeAddress]) {
        const colors = getShiftDisplayColors(worksheet[codeAddress].v);
        worksheet[codeAddress].s = {
          font: {
            name: 'Calibri',
            sz: 10,
            bold: true,
            color: { rgb: colors.color.slice(1).toUpperCase() },
          },
          fill: {
            patternType: 'solid',
            fgColor: { rgb: colors.backgroundColor.slice(1).toUpperCase() },
          },
          alignment: { horizontal: 'center', vertical: 'center' },
          border: borderThin,
        };
      }
    }

    // Column Widths
    const colWidths = [
      { wch: 6 }, // S.No
      { wch: 25 }, // Employee Name
      { wch: 14 }, // Employee ID
      { wch: 20 }, // Department
      { wch: 22 }, // Designation
      // Days of month
      ...calendarDays.map(() => ({ wch: 5.5 })),
      { wch: 16 }, // Total Month Days
      { wch: 16 }, // Total Duty Days
    ];
    worksheet['!cols'] = colWidths;

    // Row Heights
    worksheet['!rows'] = [
      { hpt: 26 }, // Title
      { hpt: 20 }, // Subtitle
      { hpt: 18 }, // Meta
      { hpt: 8 }, // Spacer
      { hpt: 22 }, // Header 1
      { hpt: 18 }, // Header 2
      ...dataRows.map(() => ({ hpt: 22 })),
    ];

    // Frozen panes (freeze S.No, Name, ID, Dept, Desig, and header rows)
    worksheet['!freeze'] = {
      xSplit: 5,
      ySplit: 6,
    };

    // Build and save workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Duty Roster');

    const fileName = `Employee_Duty_Roster_${monthName}_${effectiveYear}.xlsx`;
    XLSX.writeFile(workbook, fileName);

    console.log('Duty roster Excel downloaded successfully:', fileName);
  } catch (error) {
    console.error('Error generating Duty Roster Excel:', error);
    alert('Unable to download Duty Roster Excel sheet. Please try again.');
  }
};

