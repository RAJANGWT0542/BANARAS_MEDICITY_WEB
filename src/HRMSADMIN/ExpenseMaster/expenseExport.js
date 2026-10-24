
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import ExcelJS from "exceljs";
import gravityLogo from "../../assets/login.jpg";

// Convert logo to Base64
const getLogoBase64 = async () => {
  const response = await fetch(gravityLogo);
  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onloadend = () => {
      const result = reader.result;
      resolve(String(result).split(",")[1]);
    };

    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

// Format claim date
const formatClaimDate = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Prepare expense table data
const getExpenseExportData = (expenses = []) =>
  expenses.map((item, index) => ({
    "#": index + 1,
    "Claim No.": item.claimNo ?? item.ClaimNo ?? "",
    "Claim Date": formatClaimDate(
      item.claimDate ?? item.ExpenseDate ?? item.ClaimDate ?? ""
    ),
    "Employee Name": item.employeeName ?? item.EmployeeName ?? "",
    Department: item.department ?? item.Department ?? "",
    Category: item.category ?? item.ExpenseCategory ?? "",
    Purpose: item.purpose ?? item.Purpose ?? "",
    Amount: Number(item.amount ?? item.Amount ?? 0),
    Status: item.status ?? item.Status ?? "",
  }));

// Prepare summary values
const getSummaryRows = (summary = {}) => [
  ["Total Claims", Number(summary.totalClaims ?? 0)],
  ["Total Claim Amount", Number(summary.totalAmount ?? 0)],
  ["Approved Amount", Number(summary.approvedAmount ?? 0)],
  ["Pending Amount", Number(summary.pendingAmount ?? 0)],
  ["Rejected Amount", Number(summary.rejectedAmount ?? 0)],
];

const formatCurrency = (value) =>
  `₹${Number(value ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

// Export expenses to Excel
export const exportExpensesToExcel = async (
  expenses = [],
  summary = {}
) => {
  const data = getExpenseExportData(expenses);

  if (!data.length) {
    console.warn("No expense records available to export.");
    return;
  }

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Expense Report");

  // Existing column widths
  worksheet.columns = [
    { key: "#", width: 6 },
    { key: "Claim No.", width: 24 },
    { key: "Claim Date", width: 16 },
    { key: "Employee Name", width: 24 },
    { key: "Department", width: 25 },
    { key: "Category", width: 22 },
    { key: "Purpose", width: 35 },
    { key: "Amount", width: 15 },
    { key: "Status", width: 16 },
  ];

  // Gravity logo
  const logoBase64 = await getLogoBase64();

  const imageId = workbook.addImage({
    base64: logoBase64,
    extension: "jpeg",
  });

  worksheet.addImage(imageId, {
    tl: { col: 3, row: 0 },
    ext: { width: 220, height: 85 },
  });

  worksheet.getRow(1).height = 68;

  // Report title
  worksheet.mergeCells("A2:I2");

  const titleCell = worksheet.getCell("A2");
  titleCell.value = "Employee Expense Report";
  titleCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF042E41" },
  };
  titleCell.font = {
    bold: true,
    color: { argb: "FFFFFFFF" },
    size: 16,
  };
  titleCell.alignment = {
    horizontal: "center",
    vertical: "middle",
  };

  worksheet.getRow(2).height = 32;
  worksheet.getRow(3).height = 8;

  // Summary heading
  worksheet.mergeCells("A4:I4");

  const summaryHeading = worksheet.getCell("A4");
  summaryHeading.value = "Expense Summary";
  summaryHeading.font = {
    bold: true,
    size: 13,
    color: { argb: "FF042E41" },
  };
  summaryHeading.alignment = {
    vertical: "middle",
  };
  worksheet.getRow(4).height = 24;

  // Summary values
  const summaryRows = getSummaryRows(summary);

  summaryRows.forEach(([label, value], index) => {
    const row = worksheet.getRow(5 + index);
    worksheet.mergeCells(`A${row.number}:C${row.number}`);
    worksheet.mergeCells(`D${row.number}:E${row.number}`);

    row.getCell(1).value = label;
    row.getCell(4).value = value;

    row.getCell(1).font = {
      bold: true,
      color: { argb: "FF042E41" },
    };

    row.getCell(4).font = {
      bold: true,
      color: { argb: "FF1F2937" },
    };

    row.getCell(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFE6EEF2" },
    };

    row.getCell(4).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFF1F5F9" },
    };

    row.getCell(1).alignment = {
      vertical: "middle",
    };

    row.getCell(4).alignment = {
      vertical: "middle",
      horizontal: "right",
    };

    row.getCell(4).numFmt =
      index === 0 ? "#,##0" : '"₹"#,##0.00';

    row.height = 22;
  });

  // Space before expense table
  worksheet.getRow(10).height = 10;

  // Table headers on row 11
  const headers = Object.keys(data[0]);
  const headerRow = worksheet.getRow(11);

  headers.forEach((header, index) => {
    const cell = headerRow.getCell(index + 1);
    cell.value = header;
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF042E41" },
    };
    cell.font = {
      bold: true,
      color: { argb: "FFFFFFFF" },
      size: 11,
    };
    cell.alignment = {
      horizontal: "center",
      vertical: "middle",
      wrapText: true,
    };
    cell.border = {
      bottom: {
        style: "medium",
        color: { argb: "FF042E41" },
      },
    };
  });

  headerRow.height = 26;

  // Expense rows start on row 12
  data.forEach((item, index) => {
    const row = worksheet.getRow(index + 12);

    Object.values(item).forEach((value, colIndex) => {
      const cell = row.getCell(colIndex + 1);
      cell.value = value;

      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: {
          argb: index % 2 === 0 ? "FFF1F5F9" : "FFFFFFFF",
        },
      };

      cell.font = {
        color: { argb: "FF1F2937" },
        size: 10,
      };

      cell.alignment = {
        vertical: "middle",
        horizontal: colIndex === 7 ? "right" : "left",
        wrapText: true,
      };

      cell.border = {
        bottom: {
          style: "thin",
          color: { argb: "FFE2E8F0" },
        },
      };
    });

    // Amount
    row.getCell(8).numFmt = '"₹"#,##0.00';

    // Status colors
    const statusCell = row.getCell(9);
    const status = String(item.Status ?? "").toLowerCase();

    let bgColor = "FFE5E7EB";
    let textColor = "FF374151";

    if (status === "approved") {
      bgColor = "FFDCFCE7";
      textColor = "FF166534";
    } else if (status === "pending") {
      bgColor = "FFFEF3C7";
      textColor = "FF92400E";
    } else if (status === "rejected") {
      bgColor = "FFFEE2E2";
      textColor = "FF991B1B";
    }

    statusCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: bgColor },
    };

    statusCell.font = {
      bold: true,
      color: { argb: textColor },
      size: 10,
    };

    statusCell.alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    row.height = 24;
  });

  // Filters on expense table only
  worksheet.autoFilter = {
    from: { row: 11, column: 1 },
    to: { row: data.length + 11, column: 9 },
  };

  // Freeze the expense table header
  worksheet.views = [
    {
      state: "frozen",
      ySplit: 11,
      showGridLines: false,
    },
  ];

  const buffer = await workbook.xlsx.writeBuffer();

  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "Expense_Report.xlsx";
  link.click();

  URL.revokeObjectURL(url);
};

// Export expenses to PDF
export const exportExpensesToPDF = async (
  expenses = [],
  summary = {}
) => {
  const data = getExpenseExportData(expenses);

  if (!data.length) {
    console.warn("No expense records available to export.");
    return;
  }

  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  // Gravity logo
  const logoBase64 = await getLogoBase64();
  doc.addImage(logoBase64, "JPEG", 14, 5, 45, 18);

  // Report title
  doc.setFontSize(16);
  doc.setTextColor(4, 46, 65);
  doc.text("Employee Expense Report", 148, 18, {
    align: "center",
  });

  // Summary heading
  doc.setFontSize(11);
  doc.setTextColor(4, 46, 65);
  doc.text("Expense Summary", 14, 30);

  // Five summary values in a two-row layout
  const summaryRows = getSummaryRows(summary);
  const positions = [
    [14, 38],
    [68, 38],
    [122, 38],
    [176, 38],
    [230, 38],
  ];

  summaryRows.forEach(([label, value], index) => {
    const [x, y] = positions[index];

    doc.setFillColor(230, 238, 242);
    doc.roundedRect(x, y - 5, 49, 17, 2, 2, "F");

    doc.setFontSize(7);
    doc.setTextColor(4, 46, 65);
    doc.text(label, x + 2, y);

    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");

    const displayValue =
      index === 0
        ? Number(value).toLocaleString("en-IN")
        : formatCurrency(value);

    doc.text(displayValue, x + 2, y + 7);
    doc.setFont("helvetica", "normal");
  });

  // Expense details table
  autoTable(doc, {
    startY: 57,
    head: [Object.keys(data[0])],
    body: data.map((item) => Object.values(item)),
    styles: {
      fontSize: 8,
      cellPadding: 2,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: [4, 46, 65],
    },
    alternateRowStyles: {
      fillColor: [241, 245, 249],
    },
    columnStyles: {
      7: { halign: "right" },
      8: { halign: "center" },
    },
    didParseCell: (hookData) => {
      if (
        hookData.section !== "body" ||
        hookData.column.index !== 8
      ) {
        return;
      }

      const status = String(hookData.cell.raw ?? "").toLowerCase();

      if (status === "approved") {
        hookData.cell.styles.fillColor = [220, 252, 231];
        hookData.cell.styles.textColor = [22, 101, 52];
      } else if (status === "pending") {
        hookData.cell.styles.fillColor = [254, 243, 199];
        hookData.cell.styles.textColor = [146, 64, 14];
      } else if (status === "rejected") {
        hookData.cell.styles.fillColor = [254, 226, 226];
        hookData.cell.styles.textColor = [153, 27, 27];
      }
    },
    margin: { left: 10, right: 10 },
  });

  doc.save("Expense_Report.pdf");
};
