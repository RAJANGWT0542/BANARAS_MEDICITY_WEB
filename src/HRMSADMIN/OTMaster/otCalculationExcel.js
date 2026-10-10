import * as XLSX from "xlsx-js-style";
import { formatDate, formatTime } from "../../utils/dateUtils";

export const downloadOTCalculationExcel = (employees = []) => {
  if (!employees.length) {
    alert("No OT records available to export.");
    return;
  }

  // Excel headings
  const headers = [
    "S.No",
    "Employee Name",
    "Employee Code",
    "Department",
    "Date",
    "Day",
    "In Time",
    "Out Time",
    "OT Hours",
    "OT Rate",
    "OT Amount (INR)",
    "Status",
  ];

  // API data ko Excel rows mein convert karo
  const rows = employees.map((emp, index) => [
    index + 1,
    emp.EmployeeName || "---",
    emp.EmployeeCode || "---",
    emp.DepartmentName || "---",
    formatDate(emp.AttendanceDate),
    emp.DayName || "---",
    formatTime(emp.InTime),
    formatTime(emp.OutTime),
    Number(emp.OTHours || 0),
    Number(emp.OTRate || 0),
    Number(emp.OTAmount || 0),
    emp.OTApproved || "Pending",
  ]);

  // Excel title and total records
  const title = "EMPLOYEE OT CALCULATION";
  const totalRecords = `Total Records: ${employees.length}`;

  const worksheet = XLSX.utils.aoa_to_sheet([
    [title],
    [totalRecords],
    [],
    headers,
    ...rows,
  ]);

  // Column widths
  worksheet["!cols"] = [
    { wch: 8 },
    { wch: 30 },
    { wch: 17 },
    { wch: 30 },
    { wch: 15 },
    { wch: 14 },
    { wch: 15 },
    { wch: 15 },
    { wch: 12 },
    { wch: 12 },
    { wch: 18 },
    { wch: 16 },
  ];

  // Row heights
  worksheet["!rows"] = [
    { hpt: 28 },
    { hpt: 20 },
    { hpt: 8 },
    { hpt: 26 },
  ];

  // Merge title across all columns
  worksheet["!merges"] = [
    {
      s: { r: 0, c: 0 },
      e: { r: 0, c: headers.length - 1 },
    },
  ];

  // Title styling
  worksheet["A1"].s = {
    fill: {
      patternType: "solid",
      fgColor: { rgb: "042E41" },
    },
    font: {
      name: "Arial",
      bold: true,
      color: { rgb: "FFFFFF" },
      sz: 14,
    },
    alignment: {
      horizontal: "center",
      vertical: "center",
    },
  };

  // Total records styling
  worksheet["A2"].s = {
    font: {
      name: "Arial",
      color: { rgb: "042E41" },
      sz: 10,
    },
    alignment: {
      horizontal: "left",
      vertical: "center",
    },
  };

  // Freeze header row
  worksheet["!freeze"] = {
    xSplit: 0,
    ySplit: 4,
  };

  // Excel filter
  worksheet["!autofilter"] = {
    ref: `A4:L${rows.length + 4}`,
  };

  // Header styling
  headers.forEach((_, colIndex) => {
    const cell = XLSX.utils.encode_cell({
      r: 3,
      c: colIndex,
    });

    worksheet[cell].s = {
      fill: {
        patternType: "solid",
        fgColor: { rgb: "042E41" },
      },
      font: {
        name: "Arial",
        bold: true,
        color: { rgb: "FFFFFF" },
        sz: 11,
      },
      alignment: {
        horizontal: "center",
        vertical: "center",
      },
      border: {
        bottom: {
          style: "medium",
          color: { rgb: "042E41" },
        },
      },
    };
  });

  // Body styling
  rows.forEach((row, rowIndex) => {
    const excelRow = rowIndex + 4;

    worksheet["!rows"].push({ hpt: 22 });

    const status = String(row[11] || "").toLowerCase();

    let statusColor = "F1F5F9";
    let statusTextColor = "334155";

    if (status === "approved") {
      statusColor = "D1FAE5";
      statusTextColor = "047857";
    } else if (status === "pending") {
      statusColor = "FEF3C7";
      statusTextColor = "92400E";
    }

    row.forEach((value, colIndex) => {
      const cell = XLSX.utils.encode_cell({
        r: excelRow,
        c: colIndex,
      });

      const isStatus = colIndex === 11;
      const isNumeric = [8, 9, 10].includes(colIndex);

      worksheet[cell].s = {
        fill: {
          patternType: "solid",
          fgColor: {
            rgb: isStatus
              ? statusColor
              : excelRow % 2 === 0
                ? "F8FAFC"
                : "FFFFFF",
          },
        },
        font: {
          name: "Arial",
          sz: 10,
          bold: isStatus || colIndex === 8 || colIndex === 10,
          color: {
            rgb: isStatus ? statusTextColor : "334155",
          },
        },
        alignment: {
          horizontal: isStatus || colIndex === 0
            ? "center"
            : isNumeric
              ? "right"
              : "left",
          vertical: "center",
        },
        border: {
          bottom: {
            style: "thin",
            color: { rgb: "E2E8F0" },
          },
        },
      };

      // Numeric formatting
      if (colIndex === 8 && typeof value === "number") {
        worksheet[cell].z = "0.00";
      }

      if (colIndex === 9 && typeof value === "number") {
        worksheet[cell].z = '0.0"x"';
      }

      if (colIndex === 10 && typeof value === "number") {
        worksheet[cell].z = "#,##0.00";
      }
    });
  });

  // Workbook create karo
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "OT Calculation"
  );

  // Download Excel file
  const today = new Date().toISOString().slice(0, 10);

  XLSX.writeFile(
    workbook,
    `Employee_OT_Calculation_${today}.xlsx`
  );
};
