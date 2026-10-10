
import * as XLSX from "xlsx-js-style";

export const downloadAdvancePaymentExcel = (advanceRequests = []) => {
  if (!advanceRequests.length) {
    alert("No advance payment data available to export.");
    return;
  }

  try {
    const headers = [
      "S No.",
      "Employee",
      "Department",
      "Request Date",
      "Amount (₹)",
      "Paid (₹)",
      "Recovered (₹)",
      "Outstanding (₹)",
      "Installments",
      "Next Installment (₹)",
      "Installment Status",
      "Installment Date",
      "Request Status",
    ];

    const rows = advanceRequests.map((item, index) => [
      index + 1,
      item.EmployeeName || "---",
      item.DepartmentName || "---",
      item.RequestDate ? new Date(item.RequestDate) : "",
      Number(item.RequestedAmount || 0),
      Number(item.TotalPaidAmount || 0),
      Number(item.TotalRecoveredAmount || 0),
      Number(item.OutstandingAmount || 0),
      item.NumberOfInstallments ?? "---",
      Number(item.NextInstallmentAmount || 0),
      item.NextInstallmentStatus || "---",
      item.NextInstallmentDate
        ? new Date(item.NextInstallmentDate)
        : "",
      item.RequestStatus || "Pending",
    ]);

    const worksheet = XLSX.utils.aoa_to_sheet([
      ["ADVANCE PAYMENT LIST"],
      [`Total Requests: ${advanceRequests.length}`],
      [],
      headers,
      ...rows,
    ]);

    // Title styling
    worksheet["A1"].s = {
      font: { bold: true, color: { rgb: "FFFFFF" }, sz: 16 },
      fill: { fgColor: { rgb: "042E41" } },
      alignment: { horizontal: "center", vertical: "center" },
    };

    worksheet["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 12 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 12 } },
    ];

    // Column headers are on Excel row 4
    headers.forEach((_, col) => {
      const cell = XLSX.utils.encode_cell({ r: 3, c: col });

      worksheet[cell].s = {
        font: {
          bold: true,
          color: { rgb: "FFFFFF" },
          sz: 10,
        },
        fill: { fgColor: { rgb: "042E41" } },
        alignment: {
          horizontal: "center",
          vertical: "center",
          wrapText: true,
        },
        border: {
          top: { style: "thin", color: { rgb: "CBD5E1" } },
          bottom: { style: "thin", color: { rgb: "CBD5E1" } },
          left: { style: "thin", color: { rgb: "CBD5E1" } },
          right: { style: "thin", color: { rgb: "CBD5E1" } },
        },
      };
    });

    // Data formatting and color coding
    advanceRequests.forEach((item, index) => {
      const row = index + 4;

      for (let col = 0; col < headers.length; col++) {
        const cell = XLSX.utils.encode_cell({ r: row, c: col });

        if (!worksheet[cell]) continue;

        worksheet[cell].s = {
          font: { color: { rgb: "1E293B" }, sz: 10 },
          fill: {
            fgColor: {
              rgb: index % 2 === 0 ? "FFFFFF" : "F1F5F9",
            },
          },
          alignment: {
            vertical: "center",
            horizontal: col >= 4 && col <= 9 ? "right" : "left",
          },
          border: {
            bottom: { style: "thin", color: { rgb: "E2E8F0" } },
          },
        };
      }

      // Currency columns
      [4, 5, 6, 7, 9].forEach((col) => {
        const cell = XLSX.utils.encode_cell({ r: row, c: col });

        if (worksheet[cell]) {
          worksheet[cell].z = '#,##0.00';
          worksheet[cell].s.alignment.horizontal = "right";
        }
      });

      // Request date and installment date
      [3, 11].forEach((col) => {
        const cell = XLSX.utils.encode_cell({ r: row, c: col });

        if (worksheet[cell] && worksheet[cell].v instanceof Date) {
          worksheet[cell].z = "dd-mm-yyyy";
        }
      });

      // Paid amount: green
      const paidCell = XLSX.utils.encode_cell({ r: row, c: 5 });
      worksheet[paidCell].s.font = {
        bold: true,
        color: { rgb: "15803D" },
      };

      // Outstanding amount: red when positive
      const outstandingCell = XLSX.utils.encode_cell({
        r: row,
        c: 7,
      });

      if (Number(item.OutstandingAmount || 0) > 0) {
        worksheet[outstandingCell].s = {
          ...worksheet[outstandingCell].s,
          font: { bold: true, color: { rgb: "DC2626" } },
          fill: { fgColor: { rgb: "FEE2E2" } },
        };
      }

      // Installment status
      const installmentCell = XLSX.utils.encode_cell({
        r: row,
        c: 10,
      });

      const installmentStatus = item.NextInstallmentStatus;

      if (worksheet[installmentCell]) {
        const color =
          installmentStatus === "Paid"
            ? "DCFCE7"
            : installmentStatus === "Pending"
              ? "FFEDD5"
              : "E2E8F0";

        const textColor =
          installmentStatus === "Paid"
            ? "15803D"
            : installmentStatus === "Pending"
              ? "C2410C"
              : "475569";

        worksheet[installmentCell].s = {
          ...worksheet[installmentCell].s,
          font: { bold: true, color: { rgb: textColor } },
          fill: { fgColor: { rgb: color } },
          alignment: { horizontal: "center", vertical: "center" },
        };
      }

      // Request status
      const statusCell = XLSX.utils.encode_cell({
        r: row,
        c: 12,
      });

      const status = item.RequestStatus;

      const statusColors = {
        Approved: ["DCFCE7", "15803D"],
        Pending: ["FEF3C7", "92400E"],
        Rejected: ["FEE2E2", "B91C1C"],
         InReview: ["DBEAFE", "1D4ED8"]
      };

      const [background, foreground] = statusColors[status] || [
        "E2E8F0",
        "475569",
      ];

      if (worksheet[statusCell]) {
        worksheet[statusCell].s = {
          ...worksheet[statusCell].s,
          font: { bold: true, color: { rgb: foreground } },
          fill: { fgColor: { rgb: background } },
          alignment: { horizontal: "center", vertical: "center" },
        };
      }
    });

    worksheet["!cols"] = [
      { wch: 8 },
      { wch: 25 },
      { wch: 28 },
      { wch: 16 },
      { wch: 16 },
      { wch: 16 },
      { wch: 18 },
      { wch: 18 },
      { wch: 15 },
      { wch: 22 },
      { wch: 22 },
      { wch: 18 },
      { wch: 18 },
    ];

    worksheet["!rows"] = [
      { hpt: 30 },
      { hpt: 22 },
      { hpt: 8 },
      { hpt: 32 },
      ...advanceRequests.map(() => ({ hpt: 23 })),
    ];

    worksheet["!autofilter"] = {
      ref: `A4:M${advanceRequests.length + 4}`,
    };

    // Freeze title and header rows, plus the first three columns
    worksheet["!freeze"] = {
      xSplit: 3,
      ySplit: 4,
      topLeftCell: "D5",
      activePane: "bottomRight",
      state: "frozen",
    };

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Advance Payments"
    );

    XLSX.writeFile(
      workbook,
      `Advance_Payment_List_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  } catch (error) {
    console.error("Advance payment Excel export failed:", error);
    alert("Unable to export advance payment data.");
  }
};
