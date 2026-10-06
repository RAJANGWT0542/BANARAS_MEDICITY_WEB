import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {formatDate} from '../../utils/dateUtils'

// ✅ Import your logo from assets — adjust path to match your project
import logo from "../../assets/logotrsp.png";

const formatMoney = (value) => {
  const amount = Number(value);

  return (Number.isFinite(amount) ? amount : 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};


const getEmployeeName = (salary) => {
  return (
    salary?.EmployeeName ||
    [salary?.FirstName, salary?.MiddleName, salary?.LastName]
      .filter((name) => name?.trim())
      .join(" ") ||
    "-"
  )
    .replace(/\s+/g, " ")
    .trim();
};

const getAmount = (salary, key) => {
  const value = Number(salary?.[key]);

  return Number.isFinite(value) ? value : 0;
};

/**
 * Loads an image URL (imported asset) and returns a base64 data URL.
 * Works in Vite, CRA, and Webpack builds.
 */
const loadImageAsBase64 = (url) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        resolve({
          dataUrl: canvas.toDataURL("image/png"),
          width: canvas.width,
          height: canvas.height,
        });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error("Failed to load logo image"));
    img.src = url;
  });

const earningsFields = [
  { label: "Basic Salary", key: "BasicSalary" },
  { label: "House Rent Allowance (HRA)", key: "HRA" },
  { label: "Dearness Allowance (DA)", key: "DA" },
  { label: "Transport Allowance (TA)", key: "TA" },
  { label: "Conveyance Allowance", key: "ConveyanceAllowance" },
  { label: "Medical Allowance", key: "MedicalAllowance" },
  { label: "Special Allowance", key: "SpecialAllowance" },
  { label: "Other Allowance", key: "OtherAllowance" },
];

const deductionsFields = [
  { label: "Employee PF", key: "PFEmployee" },
  { label: "Employee ESIC", key: "ESICEmployee" },
  { label: "Professional Tax (PT)", key: "ProfessionalTax" },
  { label: "Income Tax (TDS)", key: "TDS" },
  { label: "Other Deduction", key: "OtherDeduction" },
];

const SalarySlip = ({ salary }) => {
  const [downloading, setDownloading] = useState(false);

  const downloadSalarySlip = async () => {
    if (!salary?.EmployeeId) {
      alert("Please select an employee with salary details.");
      return;
    }

    if (downloading) return;

    setDownloading(true);

    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 12;
      const contentWidth = pageWidth - margin * 2;

      const employeeName = getEmployeeName(salary);
      const employeeCode = String(
        salary.EmployeeCode || salary.EmployeeId,
      ).replace(/[^a-zA-Z0-9_-]/g, "");

      const grossSalary = getAmount(salary, "GrossSalary");
      const totalDeduction = getAmount(salary, "TotalDeduction");
      const netSalary = getAmount(salary, "NetSalary");

      // ===== Company header box =====
      doc.setDrawColor(130, 130, 130);
      doc.setLineWidth(0.3);

      doc.rect(margin, 10, contentWidth, 30);

      // Blue branding rectangle (left side)
      // doc.setFillColor(30, 64, 175);
      // doc.rect(margin, 10, 42, 30, "F");

      // ✅ Logo inside the blue rectangle (replaces the GW / GRAVITY text)
      try {
        const { dataUrl, width, height } = await loadImageAsBase64(logo);

        // Fit the logo inside the 42 x 30 blue box with small padding
        const boxPadding = 3;
        const boxW = 42 - boxPadding * 2;
        const boxH = 30 - boxPadding * 2;

        const ratio = width / height;
        let drawW = boxW;
        let drawH = boxW / ratio;

        if (drawH > boxH) {
          drawH = boxH;
          drawW = boxH * ratio;
        }
        const drawX = margin + (42 - drawW) / 2;
        const drawY = 10 + (30 - drawH) / 2;

        doc.addImage(dataUrl, "PNG", drawX, drawY, drawW, drawH);
      } catch (logoErr) {
        console.warn("Logo could not be embedded:", logoErr);
        // Fallback: draw the text if logo fails
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(23);
        doc.text("GW", margin + 21, 23, { align: "center" });

        doc.setFontSize(12);
        doc.text("GRAVITY", margin + 21, 30, { align: "center" });

        doc.setFont("helvetica", "normal");
        doc.setFontSize(6.5);
        doc.text("WEB TECHNOLOGIES", margin + 21, 35, {
          align: "center",
        });
      }

      // Company and branch details (right side)
      const headerX = margin + 46;
      const headerWidth = contentWidth - 48;

      doc.setTextColor(20, 35, 65);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);

      const companyLines = doc.splitTextToSize(
        salary.CompanyName || "Dr. R.D. Memorial Hospital",
        headerWidth,
      );

      doc.text(companyLines, headerX + headerWidth / 2, 18, {
        align: "center",
      });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(70, 70, 70);

      const branchLines = doc.splitTextToSize(
        salary.BranchName || "-",
        headerWidth,
      );

      doc.text(branchLines, headerX + headerWidth / 2, 27, {
        align: "center",
      });

      if (salary.BranchCode) {
        doc.text(
          `Branch Code: ${salary.BranchCode}`,
          headerX + headerWidth / 2,
          35,
          { align: "center" },
        );
      }

      // Salary slip title
      doc.setFillColor(235, 242, 252);
      doc.rect(margin, 40, contentWidth, 10, "F");
      doc.rect(margin, 40, contentWidth, 10);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(20, 35, 65);

      doc.text("SALARY SLIP", pageWidth / 2, 46.5, {
        align: "center",
      });

      // Structure details
      autoTable(doc, {
        startY: 50,
        theme: "grid",
        margin: { left: margin, right: margin },
        styles: {
          font: "helvetica",
          fontSize: 8,
          cellPadding: 2.5,
          lineColor: [150, 150, 150],
          lineWidth: 0.2,
          textColor: [35, 35, 35],
        },
        body: [
          [
           
            // {
            //   content: "Effective From",
            //   styles: { fontStyle: "bold", fillColor: [245, 247, 250] },
            // },
            // formatDate(salary.EffectiveFrom),
          ],
        ],
        columnStyles: {
          0: { cellWidth: 30 },
          1: { cellWidth: 63 },
          2: { cellWidth: 38 },
          3: { cellWidth: "auto" },
        },
      });

      // Employee information
      const employeeRows = [
        [
          "Employee Name",
          employeeName,
          "Employee Code",
          salary.EmployeeCode || "-",
        ],
        [
          "Employee ID",
          salary.EmployeeId ?? "-",
          "Employee Type",
          salary.EmployeeType || "-",
        ],
        [
          "Designation",
          salary.DesignationName || "-",
          "Department",
          salary.DepartmentName || "-",
        ],
        [
          "Employment Status",
          salary.EmploymentStatus || "-",
          "Date of Joining",
          formatDate(salary.JoiningDate),
        ],
        ["Email", salary.Email || "-", "Mobile Number", salary.MobileNo || "-"],
        [
          "Branch",
          salary.BranchName || "-",
          "Effective From",
          formatDate(salary.EffectiveFrom),
        ],
      ];

      autoTable(doc, {
        startY: doc.lastAutoTable.finalY,
        theme: "grid",
        margin: { left: margin, right: margin },
        styles: {
          font: "helvetica",
          fontSize: 7.5,
          cellPadding: 2.5,
          overflow: "linebreak",
          lineColor: [150, 150, 150],
          lineWidth: 0.2,
          textColor: [35, 35, 35],
        },
        body: employeeRows.map((row) => [
          {
            content: row[0],
            styles: { fontStyle: "bold", fillColor: [245, 247, 250] },
          },
          row[1],
          {
            content: row[2],
            styles: { fontStyle: "bold", fillColor: [245, 247, 250] },
          },
          row[3],
        ]),
        columnStyles: {
          0: { cellWidth: 38 },
          1: { cellWidth: 55 },
          2: { cellWidth: 38 },
          3: { cellWidth: "auto" },
        },
      });

      // Earnings and deductions
      const rowCount = Math.max(earningsFields.length, deductionsFields.length);

      const salaryRows = Array.from({ length: rowCount }, (_, index) => {
        const earning = earningsFields[index];
        const deduction = deductionsFields[index];

        return [
          earning?.label || "",
          earning ? formatMoney(getAmount(salary, earning.key)) : "",
          deduction?.label || "",
          deduction ? formatMoney(getAmount(salary, deduction.key)) : "",
        ];
      });

      salaryRows.push([
        "Gross Salary",
        formatMoney(grossSalary),
        "Total Deduction",
        formatMoney(totalDeduction),
      ]);

      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 4,
        theme: "grid",
        margin: { left: margin, right: margin },
        head: [
          [
            {
              content: "EARNINGS",
              colSpan: 2,
              styles: {
                halign: "center",
                fillColor: [4, 46, 65],
                textColor: [255, 255, 255],
                fontStyle: "bold",
              },
            },
            {
              content: "DEDUCTIONS",
              colSpan: 2,
              styles: {
                halign: "center",
                fillColor: [4, 46, 65],
                textColor: [255, 255, 255],
                fontStyle: "bold",
              },
            },
          ],
          ["Component", "Amount (Rs.)", "Component", "Amount (Rs.)"],
        ],
        body: salaryRows,
        styles: {
          font: "helvetica",
          fontSize: 7.5,
          cellPadding: 2.7,
          lineColor: [150, 150, 150],
          lineWidth: 0.2,
          textColor: [35, 35, 35],
          overflow: "linebreak",
        },
        headStyles: {
          fillColor: [235, 242, 252],
          textColor: [20, 35, 65],
          fontStyle: "bold",
        },
        columnStyles: {
          0: { cellWidth: 63 },
          1: { cellWidth: 32, halign: "right" },
          2: { cellWidth: 63 },
          3: { cellWidth: "auto", halign: "right" },
        },
        didParseCell: (data) => {
          if (
            data.section === "body" &&
            data.row.index === salaryRows.length - 1
          ) {
            data.cell.styles.fontStyle = "bold";
            data.cell.styles.fillColor = [235, 242, 252];
          }
        },
      });

      // Net salary
      let finalY = doc.lastAutoTable.finalY + 5;

      if (finalY + 17 > doc.internal.pageSize.getHeight() - 15) {
        doc.addPage();
        finalY = 20;
      }

      doc.setFillColor(4, 46, 65);
      doc.rect(margin, finalY, contentWidth, 15, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text("NET SALARY / TAKE-HOME PAY", margin + 4, finalY + 9);

      doc.setFontSize(12);
      doc.text(
        `Rs. ${formatMoney(netSalary)}`,
        pageWidth - margin - 4,
        finalY + 9,
        { align: "right" },
      );

      // Footer note
      finalY += 22;

      if (finalY + 12 > doc.internal.pageSize.getHeight() - 10) {
        doc.addPage();
        finalY = 20;
      }

      doc.setDrawColor(150, 150, 150);
      doc.setFillColor(245, 247, 250);
      doc.rect(margin, finalY, contentWidth, 10, "FD");

      doc.setTextColor(70, 70, 70);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);

      doc.text(
        "Note: This is a computer-generated salary slip and does not require a signature.",
        pageWidth / 2,
        finalY + 6,
        { align: "center" },
      );

      // Download selected employee's PDF
      doc.save(`${employeeCode}_Salary_Slip.pdf`);
    } catch (error) {
      console.error("Salary slip PDF generation failed:", error);
      alert(
        `Unable to generate salary slip: ${
          error?.message || "Please check the browser console."
        }`,
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="w-full sm:w-auto flex justify-start sm:justify-end">
      <button
        type="button"
        onClick={downloadSalarySlip}
        disabled={!salary?.EmployeeId || downloading}
        title="Download Salary Slip"
        className="inline-flex items-center justify-center gap-2 addButton px-3 sm:px-4 py-2.5 text-sm rounded-lg transition"
      >
        {downloading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
        ) : (
          <Download className="h-4 w-4 shrink-0" />
        )}

        <span className="hidden sm:inline">
          {downloading ? "Generating PDF..." : "Download Salary Slip"}
        </span>
      </button>
    </div>
  );
};

export default SalarySlip;