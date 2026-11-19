import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import {
  getEmployeeSalaryStructureBranchWise,
} from '../../../Api/hrms';
import Modal from '../../components/Modal';
import ExcelJS from 'exceljs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import {
  Eye,
  Users,
  Filter,
  Loader2,
  X,
  User,
  Calendar,
  DollarSign,
  CreditCard,
  Download,
  FileSpreadsheet,
  FileText,
  ChevronDown,
} from 'lucide-react';
import ViewSalarySlip from './ViewSalarySlip';
import Pagination from '../../components/Pagination';
import sudhaLogo from '../../assets/sudhaLogoTrsp.png';
import sudhaFallbackLogo from '../../assets/sudha.png';

const loadImageAsBase64 = (url) => {
  return new Promise((resolve, reject) => {
    if (!url) return reject(new Error('No URL provided'));
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        resolve({
          dataUrl: canvas.toDataURL('image/png'),
          width: canvas.width,
          height: canvas.height,
        });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = url;
  });
};

const formatPdfAmount = (amount) => {
  const num = Number(amount) || 0;
  return `Rs. ${num.toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })}`;
};

function EmployeeSalaryStructureList() {
  const { user, globalSearch, selectedDepartment, selectedDepartmentIds } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const roleName = user?.RoleName;

  // Department ID(s) from TopNav
  const departmentId =
    selectedDepartmentIds ||
    (selectedDepartment?.DepartmentId != null && selectedDepartment?.DepartmentId !== ''
      ? String(selectedDepartment.DepartmentId)
      : null);

  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [salaryStructures, setSalaryStructures] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployeeData, setSelectedEmployeeData] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isSalarySlipModalOpen, setIsSalarySlipModalOpen] = useState(false);
  const [salarySlipEmployee, setSalarySlipEmployee] = useState(null);
  const [downloadDropdownOpen, setDownloadDropdownOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const downloadDropdownRef = useRef(null);

  // Close download dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        downloadDropdownRef.current &&
        !downloadDropdownRef.current.contains(event.target)
      ) {
        setDownloadDropdownOpen(false);
      }
    };

    if (downloadDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [downloadDropdownOpen]);

  useEffect(() => {
    if (companyId) {
      setCurrentPage(1);
      getEmployeeStructure();
    }
  }, [companyId, branchId, selectedEmployee, departmentId]);

  
const getEmployeeStructure = async () => {
  setLoading(true);
  setError(null);

  try {
    const response = await getEmployeeSalaryStructureBranchWise(
      companyId,
      String(branchId),
      selectedEmployee || null,
      departmentId != null && departmentId !== ''
        ? String(departmentId)
        : null,
    );

    console.log('salary structure:', response);

    if (response?.status && Array.isArray(response?.data)) {
      setSalaryStructures(response.data);
    } else {
      setSalaryStructures([]);
      setError(response?.message || 'Failed to fetch salary structures');
    }
  } catch (error) {
    console.log('salary structure error:', error);
    setSalaryStructures([]);
    setError(error?.response?.data?.message || error?.message || 'An error occurred while fetching data');
  } finally {
    setLoading(false);
  }
};


  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  // const testMonthlySalaryApi = async () => {
  //   try {
  //     const salaryMonth = 9;
  //     const salaryYear = 2026;
  //     const employeeId = 16;

  // const response = await getEmployeeSalaryMonthWiseApi(
  //   selectedMonth,
  //   selectedYear,
  //   // salarySlipEmployee
  //    employeeId
  // );

  // console.log("SALARY API RESPONSE:", response);

  // if (response?.status === 1 && response?.data?.length > 0) {
  //   const salary = response.data[0];

  //   console.log("SALARY DATA FOR PDF:", salary);

  //   generateSalarySlipPDF(salary);
  // } else {
  //   alert(response?.message || "Salary data not found.");
  // }

  //     console.log("MONTHLY SALARY API RESPONSE:", response);

  //   } catch (error) {
  //     console.error("MONTHLY SALARY API ERROR:", error);
  //     console.error("ERROR RESPONSE:", error?.response?.data);
  //     console.error("HTTP STATUS:", error?.response?.status);
  //   }
  // };

  // Filter employees
  const filteredEmployees = salaryStructures.filter((employee) => {
    const searchLower = (globalSearch || '').trim().toLowerCase();
    const matchesSearch =
      !searchLower ||
      employee.EmployeeName?.toLowerCase().includes(searchLower) ||
      employee.EmployeeCode?.toLowerCase().includes(searchLower) ||
      employee.Email?.toLowerCase().includes(searchLower) ||
      employee.DepartmentName?.toLowerCase().includes(searchLower) ||
      employee.DesignationName?.toLowerCase().includes(searchLower);

    const matchesStatus = filterStatus === 'all' || employee.EmploymentStatus === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / itemsPerPage));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const indexOfLastItem = safeCurrentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredEmployees.slice(indexOfFirstItem, indexOfLastItem);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handlePageSizeChange = (newSize) => {
    setItemsPerPage(newSize);
    setCurrentPage(1);
  };

  // Calculate Totals for Gross Salary, Net Salary, Deduction across all filtered employees
  const { totalGrossSalary, totalNetSalary, totalDeduction } = useMemo(() => {
    return filteredEmployees.reduce(
      (acc, employee) => {
        acc.totalGrossSalary += Number(employee.GrossSalary) || 0;
        acc.totalNetSalary += Number(employee.NetSalary) || 0;
        acc.totalDeduction += Number(employee.TotalDeduction) || 0;
        return acc;
      },
      { totalGrossSalary: 0, totalNetSalary: 0, totalDeduction: 0 }
    );
  }, [filteredEmployees]);

  // Export to Excel (.xlsx)
  const handleExportExcel = async () => {
    if (!filteredEmployees.length) return;
    setIsExporting(true);
    try {
      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'SUDHA HRMS';
      workbook.created = new Date();

      const worksheet = workbook.addWorksheet('Salary Structures');

      // Title
      worksheet.mergeCells('A1:T1');
      const titleCell = worksheet.getCell('A1');
      titleCell.value = 'Employee Salary Structure Report';
      titleCell.font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
      titleCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF042E41' },
      };
      titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
      worksheet.getRow(1).height = 30;

      // Subtitle / metadata
      worksheet.mergeCells('A2:T2');
      const subCell = worksheet.getCell('A2');
      subCell.value = `Generated on: ${new Date().toLocaleDateString('en-IN')} | Total Employees: ${filteredEmployees.length} | Status Filter: ${filterStatus === 'all' ? 'All' : filterStatus}`;
      subCell.font = { name: 'Arial', size: 9.5, italic: true, color: { argb: 'FF475569' } };
      subCell.alignment = { horizontal: 'center', vertical: 'middle' };
      worksheet.getRow(2).height = 20;

      // Blank row 3
      worksheet.getRow(3).height = 8;

      // Headers (Row 4)
      const headers = [
        '#',
        'Employee Code',
        'Employee Name',
        'Department',
        'Designation',
        'Status',
        'Gross Salary',
        'Basic Salary',
        'HRA',
        'Conveyance',
        'Medical',
        'Special Allowance',
        'Other Allowance',
        'Total Deduction',
        'PF Employee',
        'ESIC Employee',
        'Professional Tax',
        'TDS',
        'Other Deduction',
        'Net Salary',
      ];
      worksheet.getRow(4).values = headers;
      worksheet.getRow(4).height = 24;

      worksheet.getRow(4).eachCell((cell) => {
        cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF042E41' },
        };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          bottom: { style: 'medium', color: { argb: 'FF042E41' } },
          left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        };
      });

      // Data Rows
      filteredEmployees.forEach((emp, index) => {
        const rowData = [
          index + 1,
          emp.EmployeeCode || '—',
          emp.EmployeeName || '—',
          emp.DepartmentName || '—',
          emp.DesignationName || '—',
          emp.EmploymentStatus || '—',
          Number(emp.GrossSalary) || 0,
          Number(emp.BasicSalary) || 0,
          Number(emp.HRA) || 0,
          Number(emp.ConveyanceAllowance) || 0,
          Number(emp.MedicalAllowance) || 0,
          Number(emp.SpecialAllowance) || 0,
          Number(emp.OtherAllowance) || 0,
          Number(emp.TotalDeduction) || 0,
          Number(emp.PFEmployee) || 0,
          Number(emp.ESICEmployee) || 0,
          Number(emp.ProfessionalTax) || 0,
          Number(emp.TDS) || 0,
          Number(emp.OtherDeduction) || 0,
          Number(emp.NetSalary) || 0,
        ];

        const row = worksheet.addRow(rowData);
        row.height = 20;

        row.eachCell((cell, colNumber) => {
          cell.font = { name: 'Arial', size: 9 };
          if (colNumber >= 7 && colNumber <= 20) {
            cell.numFmt = '₹#,##0';
            cell.alignment = { horizontal: 'right', vertical: 'middle' };
          } else if (colNumber === 1 || colNumber === 2 || colNumber === 6) {
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
          } else {
            cell.alignment = { horizontal: 'left', vertical: 'middle' };
          }

          if (index % 2 === 1) {
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFF8FAFC' },
            };
          }

          cell.border = {
            top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          };
        });
      });

      // Total Row
      const totalRowData = [
        '',
        '',
        `Total (${filteredEmployees.length} Employees)`,
        '',
        '',
        '',
        totalGrossSalary,
        filteredEmployees.reduce((sum, e) => sum + (Number(e.BasicSalary) || 0), 0),
        filteredEmployees.reduce((sum, e) => sum + (Number(e.HRA) || 0), 0),
        filteredEmployees.reduce((sum, e) => sum + (Number(e.ConveyanceAllowance) || 0), 0),
        filteredEmployees.reduce((sum, e) => sum + (Number(e.MedicalAllowance) || 0), 0),
        filteredEmployees.reduce((sum, e) => sum + (Number(e.SpecialAllowance) || 0), 0),
        filteredEmployees.reduce((sum, e) => sum + (Number(e.OtherAllowance) || 0), 0),
        totalDeduction,
        filteredEmployees.reduce((sum, e) => sum + (Number(e.PFEmployee) || 0), 0),
        filteredEmployees.reduce((sum, e) => sum + (Number(e.ESICEmployee) || 0), 0),
        filteredEmployees.reduce((sum, e) => sum + (Number(e.ProfessionalTax) || 0), 0),
        filteredEmployees.reduce((sum, e) => sum + (Number(e.TDS) || 0), 0),
        filteredEmployees.reduce((sum, e) => sum + (Number(e.OtherDeduction) || 0), 0),
        totalNetSalary,
      ];

      const totalRow = worksheet.addRow(totalRowData);
      totalRow.height = 24;
      totalRow.eachCell((cell, colNumber) => {
        cell.font = { name: 'Arial', size: 9.5, bold: true, color: { argb: 'FF0F172A' } };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFE2E8F0' },
        };
        if (colNumber >= 7 && colNumber <= 20) {
          cell.numFmt = '₹#,##0';
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        } else if (colNumber === 3) {
          cell.alignment = { horizontal: 'left', vertical: 'middle' };
        } else {
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
        }
        cell.border = {
          top: { style: 'thin', color: { argb: 'FF94A3B8' } },
          bottom: { style: 'double', color: { argb: 'FF042E41' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        };
      });

      // Auto-fit column widths
      worksheet.columns.forEach((column) => {
        let maxLength = 10;
        column.eachCell?.({ includeEmpty: true }, (cell) => {
          const val = cell.value ? String(cell.value) : '';
          if (val.length > maxLength && val.length < 50) {
            maxLength = val.length;
          }
        });
        column.width = Math.max(maxLength + 4, 12);
      });
      worksheet.getColumn(1).width = 6;
      worksheet.getColumn(2).width = 16;
      worksheet.getColumn(3).width = 28;

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Employee_Salary_Structures_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting Excel:', err);
    } finally {
      setIsExporting(false);
    }
  };

  // Export to PDF (.pdf)
  const handleExportPDF = async () => {
    if (!filteredEmployees.length) return;
    setIsExporting(true);
    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      // Header Banner (height: 24mm)
      doc.setFillColor(4, 46, 65);
      doc.rect(0, 0, 297, 24, 'F');

      // Title & Subtitle on Left
      doc.setFontSize(14);
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.text('Employee Salary Structure Report', 14, 10);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(203, 213, 225);
      doc.text(
        `Generated: ${new Date().toLocaleDateString('en-IN')} | Total Employees: ${filteredEmployees.length} | Status: ${filterStatus === 'all' ? 'All' : filterStatus}`,
        14,
        17
      );

      // Logo in header on Top-Right inside white card
      try {
        let logoData = null;
        try {
          logoData = await loadImageAsBase64(sudhaLogo);
        } catch {
          logoData = await loadImageAsBase64(sudhaFallbackLogo);
        }

        if (logoData?.dataUrl) {
          const logoBoxW = 44;
          const logoBoxH = 18;
          const logoBoxX = 297 - 14 - logoBoxW;
          const logoBoxY = 3;

          // Crisp white background card for the logo
          doc.setFillColor(255, 255, 255);
          doc.roundedRect(logoBoxX, logoBoxY, logoBoxW, logoBoxH, 2, 2, 'F');

          const pad = 1.5;
          const maxW = logoBoxW - pad * 2;
          const maxH = logoBoxH - pad * 2;
          const ratio = (logoData.width || 1) / (logoData.height || 1);

          let drawW = maxW;
          let drawH = maxW / ratio;
          if (drawH > maxH) {
            drawH = maxH;
            drawW = maxH * ratio;
          }

          const drawX = logoBoxX + (logoBoxW - drawW) / 2;
          const drawY = logoBoxY + (logoBoxH - drawH) / 2;

          doc.addImage(logoData.dataUrl, 'PNG', drawX, drawY, drawW, drawH);
        }
      } catch (logoErr) {
        console.warn('Could not embed logo in PDF:', logoErr);
      }

      // Summary Cards (y = 28 to 40)
      const summaryCards = [
        { label: 'Total Employees', value: String(filteredEmployees.length), color: [241, 245, 249] },
        { label: 'Total Gross Salary', value: formatPdfAmount(totalGrossSalary), color: [239, 246, 255] },
        { label: 'Total Deductions', value: formatPdfAmount(totalDeduction), color: [254, 242, 242] },
        { label: 'Total Net Salary', value: formatPdfAmount(totalNetSalary), color: [240, 253, 244] },
      ];

      const cardWidth = 63;
      const cardHeight = 12;
      const startX = 14;
      const startY = 28;

      summaryCards.forEach((card, idx) => {
        const x = startX + idx * (cardWidth + 7.5);
        doc.setFillColor(card.color[0], card.color[1], card.color[2]);
        doc.roundedRect(x, startY, cardWidth, cardHeight, 1.5, 1.5, 'F');
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(x, startY, cardWidth, cardHeight, 1.5, 1.5, 'S');

        doc.setFontSize(7);
        doc.setTextColor(100, 116, 139);
        doc.setFont('helvetica', 'normal');
        doc.text(card.label, x + 3.5, startY + 4.5);

        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.text(card.value, x + 3.5, startY + 9.5);
      });

      // Table columns and rows
      const tableHeaders = [
        ['#', 'Emp Code', 'Employee Name', 'Department', 'Designation', 'Status', 'Gross Salary', 'Total Deduction', 'Net Salary'],
      ];

      const tableData = filteredEmployees.map((emp, index) => [
        index + 1,
        emp.EmployeeCode || '—',
        emp.EmployeeName || '—',
        emp.DepartmentName || '—',
        emp.DesignationName || '—',
        emp.EmploymentStatus || '—',
        formatPdfAmount(emp.GrossSalary),
        formatPdfAmount(emp.TotalDeduction),
        formatPdfAmount(emp.NetSalary),
      ]);

      const tableFooter = [
        [
          'Total',
          '',
          `${filteredEmployees.length} Employees`,
          '',
          '',
          '',
          formatPdfAmount(totalGrossSalary),
          formatPdfAmount(totalDeduction),
          formatPdfAmount(totalNetSalary),
        ],
      ];

      autoTable(doc, {
        startY: 44,
        head: tableHeaders,
        body: tableData,
        foot: tableFooter,
        theme: 'grid',
        styles: {
          fontSize: 7.5,
          cellPadding: { top: 2, bottom: 2, left: 1.5, right: 1.5 },
          overflow: 'linebreak',
          font: 'helvetica',
        },
        headStyles: {
          fillColor: [4, 46, 65],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          halign: 'left',
        },
        footStyles: {
          fillColor: [241, 245, 249],
          textColor: [4, 46, 65],
          fontStyle: 'bold',
          fontSize: 7.5,
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252],
        },
        columnStyles: {
          0: { halign: 'center', cellWidth: 10 },
          1: { halign: 'center', cellWidth: 20 },
          2: { halign: 'left', cellWidth: 44 },
          3: { halign: 'left', cellWidth: 38 },
          4: { halign: 'left', cellWidth: 38 },
          5: { halign: 'center', cellWidth: 18 },
          6: { halign: 'right', cellWidth: 33 },
          7: { halign: 'right', cellWidth: 33 },
          8: { halign: 'right', cellWidth: 35 },
        },
        didParseCell: (data) => {
          if (data.section === 'head') {
            if ([0, 1, 5].includes(data.column.index)) {
              data.cell.styles.halign = 'center';
            } else if (data.column.index >= 6) {
              data.cell.styles.halign = 'right';
            }
          }
          if (data.section === 'foot' && data.column.index >= 6) {
            data.cell.styles.halign = 'right';
          }
          if (data.section === 'body' && data.column.index === 5) {
            const status = String(data.cell.raw || '').toLowerCase();
            if (status === 'active') {
              data.cell.styles.textColor = [22, 101, 52];
              data.cell.styles.fontStyle = 'bold';
            } else if (status === 'inactive') {
              data.cell.styles.textColor = [185, 28, 28];
              data.cell.styles.fontStyle = 'bold';
            } else if (status === 'on leave') {
              data.cell.styles.textColor = [161, 98, 7];
              data.cell.styles.fontStyle = 'bold';
            }
          }
        },
        margin: { left: 14, right: 14, bottom: 12 },
      });

      // Page numbers at the bottom of all pages
      const totalPages = doc.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text(`Page ${i} of ${totalPages}`, 283, 204, { align: 'right' });
      }

      doc.save(`Employee_Salary_Structures_${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (err) {
      console.error('Error exporting PDF:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Inactive':
        return 'bg-red-100 text-red-800';
      case 'On Leave':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusDotColor = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-green-500';
      case 'Inactive':
        return 'bg-red-500';
      case 'On Leave':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const handleRowClick = (employee) => {
    setSelectedEmployeeData(employee);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedEmployeeData(null);
  };

  const getImageSrc = (employee) => {
    if (!employee.ProfileImageBase64) return null;
    if (employee.ProfileImageBase64.startsWith('data:image')) {
      return employee.ProfileImageBase64;
    }
    let imageType = 'jpeg';
    if (employee.ProfileImageBase64.startsWith('/9j/')) {
      imageType = 'jpeg';
    } else if (employee.ProfileImageBase64.startsWith('iVBORw0KGgo')) {
      imageType = 'png';
    }
    return `data:image/${imageType};base64,${employee.ProfileImageBase64}`;
  };

  // Employee Detail Modal
  const EmployeeDetailModal = () => {
    if (!selectedEmployeeData) return null;
    const employee = selectedEmployeeData;
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div
          className="fixed inset-0 bg-black/50 bg-opacity-50 transition-opacity"
          onClick={closeModal}
        ></div>

        <div className="flex items-center justify-center min-h-screen p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[97vh] overflow-y-auto">
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors z-10"
            >
              <X size={24} className="text-gray-500" />
            </button>

            <div className="p-8">
              {/* Header Section */}
              <div className="flex items-center gap-6 mb-6 pb-6 border-b border-gray-200">
                <div className="flex-shrink-0">
                  {employee.ProfileImageBase64 ? (
                    <img
                      src={getImageSrc(employee)}
                      alt={employee.EmployeeName}
                      className="w-24 h-24 rounded-full object-cover border-4 border-gray-200"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center border-4 border-blue-200">
                      <span className="text-blue-600 font-bold text-3xl">
                        {employee.EmployeeName?.charAt(0)?.toUpperCase() || '?'}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900">{employee.EmployeeName}</h2>
                  <p className="text-gray-500">{employee.EmployeeCode}</p>
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(employee.EmploymentStatus)}`}
                    >
                      {employee.EmploymentStatus}
                    </span>
                    <span className="text-sm text-gray-500">
                      <Calendar size={14} className="inline mr-1" />
                      Joined: {new Date(employee.JoiningDate).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Personal Information */}
              <div className="mb-6">
                <h3 className="text-md font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <User size={20} className="text-blue-600" />
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 rounded-lg p-4">
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="text-sm font-medium">{employee.Email || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    <p className="text-sm font-medium">{employee.Phone || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Department</p>
                    <p className="text-sm font-medium">{employee.DepartmentName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Designation</p>
                    <p className="text-sm font-medium">{employee.DesignationName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Employee Type</p>
                    <p className="text-sm font-medium">{employee.EmployeeType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Branch</p>
                    <p className="text-sm font-medium">{employee.BranchName || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Salary Details */}
              <div className="mb-6">
                <h3 className="text-md font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <DollarSign size={20} className="text-green-600" />
                  Salary Breakdown
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <p className="text-xs text-gray-500">Gross Salary</p>
                    <p className="text-md font-bold text-blue-600">
                      {formatCurrency(employee.GrossSalary)}
                    </p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <p className="text-xs text-gray-500">Net Salary</p>
                    <p className="text-md font-bold text-green-600">
                      {formatCurrency(employee.NetSalary)}
                    </p>
                  </div>
                  <div className="bg-red-50 rounded-lg p-4">
                    <p className="text-xs text-gray-500">Total Deduction</p>
                    <p className="text-md font-bold text-red-600">
                      {formatCurrency(employee.TotalDeduction)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 rounded-lg p-4">
                  {Number(employee.BasicSalary) > 0 && (
                    <div>
                      <p className="text-xs text-gray-500">Basic Salary</p>
                      <p className="text-sm font-medium">{formatCurrency(employee.BasicSalary)}</p>
                    </div>
                  )}
                  {Number(employee.HRA) > 0 && (
                    <div>
                      <p className="text-xs text-gray-500">HRA</p>
                      <p className="text-sm font-medium">{formatCurrency(employee.HRA)}</p>
                    </div>
                  )}
                  {Number(employee.ConveyanceAllowance) > 0 && (
                    <div>
                      <p className="text-xs text-gray-500">Conveyance</p>
                      <p className="text-sm font-medium">
                        {formatCurrency(employee.ConveyanceAllowance)}
                      </p>
                    </div>
                  )}
                  {Number(employee.MedicalAllowance) > 0 && (
                    <div>
                      <p className="text-xs text-gray-500">Medical</p>
                      <p className="text-sm font-medium">
                        {formatCurrency(employee.MedicalAllowance)}
                      </p>
                    </div>
                  )}
                  {Number(employee.SpecialAllowance) > 0 && (
                    <div>
                      <p className="text-xs text-gray-500">Special</p>
                      <p className="text-sm font-medium">
                        {formatCurrency(employee.SpecialAllowance)}
                      </p>
                    </div>
                  )}
                  {Number(employee.OtherAllowance) > 0 && (
                    <div>
                      <p className="text-xs text-gray-500">Other</p>
                      <p className="text-sm font-medium">
                        {formatCurrency(employee.OtherAllowance)}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Deductions */}
              <div>
                <h3 className="text-md font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <CreditCard size={20} className="text-red-600" />
                  Deductions
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 bg-gray-50 rounded-lg p-4">
                  {Number(employee.PFEmployee) > 0 && (
                    <div>
                      <p className="text-xs text-gray-500">PF</p>
                      <p className="text-sm font-medium">{formatCurrency(employee.PFEmployee)}</p>
                    </div>
                  )}
                  {Number(employee.ESICEmployee) > 0 && (
                    <div>
                      <p className="text-xs text-gray-500">ESIC</p>
                      <p className="text-sm font-medium">{formatCurrency(employee.ESICEmployee)}</p>
                    </div>
                  )}
                  {Number(employee.ProfessionalTax) > 0 && (
                    <div>
                      <p className="text-xs text-gray-500">Professional Tax</p>
                      <p className="text-sm font-medium">
                        {formatCurrency(employee.ProfessionalTax)}
                      </p>
                    </div>
                  )}
                  {Number(employee.TDS) > 0 && (
                    <div>
                      <p className="text-xs text-gray-500">TDS</p>
                      <p className="text-sm font-medium">{formatCurrency(employee.TDS)}</p>
                    </div>
                  )}
                  {Number(employee.OtherDeduction) > 0 && (
                    <div>
                      <p className="text-xs text-gray-500">Other</p>
                      <p className="text-sm font-medium">
                        {formatCurrency(employee.OtherDeduction)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col overflow-hidden">
      {/* Top Filter and Info - Fixed */}
      <div className="flex-none mb-3">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-md font-bold text-gray-900">Employee Salary Structures</h1>
            <div className="text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg font-medium">
              Total Employees: {filteredEmployees.length}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Filter size={18} className="text-gray-500" />
              <select
                className="border border-gray-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-[#042E41] focus:border-transparent outline-none text-sm"
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>

            {/* Download Button with Dropdown */}
            <div className="relative" ref={downloadDropdownRef}>
              <button
                type="button"
                onClick={() => setDownloadDropdownOpen((prev) => !prev)}
                disabled={isExporting || filteredEmployees.length === 0}
                className="addButton px-3.5 py-2 text-xs font-semibold flex items-center gap-2 rounded-lg cursor-pointer transition shadow-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Download Report"
              >
                {isExporting ? (
                  <Loader2 size={16} className="animate-spin text-white" />
                ) : (
                  <Download size={16} className="text-white" />
                )}
                <span className="text-white font-medium">Download</span>
                <ChevronDown
                  size={14}
                  className={`text-white transition-transform duration-200 ${
                    downloadDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {downloadDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-44 bg-white rounded-lg shadow-xl border border-gray-200 py-1.5 z-50 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setDownloadDropdownOpen(false);
                      handleExportExcel();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-left text-gray-700 hover:bg-green-50 hover:text-green-700 transition-colors font-medium cursor-pointer"
                  >
                    <FileSpreadsheet className="text-green-600" size={16} />
                    <span>Excel (.xlsx)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDownloadDropdownOpen(false);
                      handleExportPDF();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-left text-gray-700 hover:bg-red-50 hover:text-red-700 transition-colors font-medium cursor-pointer"
                  >
                    <FileText className="text-red-600" size={16} />
                    <span>PDF (.pdf)</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="flex-1 flex justify-center items-center">
          <div className="text-center">
            <Loader2 className="animate-spin text-[#042E41] mx-auto mb-4" size={48} />
            <p className="text-gray-600">Loading salary structures...</p>
          </div>
        </div>
      ) : error ? (
        <div className="flex-1 flex justify-center items-center">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center max-w-md">
            <p className="text-red-600">{error}</p>
            <button
              onClick={getEmployeeStructure}
              className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      ) : filteredEmployees.length === 0 ? (
        <div className="flex-1 bg-white rounded-xl shadow-md p-12 text-center flex flex-col justify-center items-center">
          <div className="text-gray-400 mb-4">
            <Users size={48} className="mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No employees found</h3>
          <p className="text-gray-500">
            {globalSearch
              ? 'Try adjusting your search criteria'
              : 'No salary structures available for this branch'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow border border-gray-200 flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* Scrollable Table Area: Only table body scrolls */}
          <div className="overflow-auto flex-1 min-h-0 flex flex-col">
            <table className="min-w-full min-h-full flex-1 divide-y divide-gray-200">
              <thead className="bg-gray-50 sticky top-0 z-10 shadow-[0_1px_0_0_rgba(229,231,235,1)]">
                <tr>
                  <th className="sticky top-0 z-10 bg-gray-50 px-4 py-3 text-left text-xs font-bold textColor uppercase tracking-wider whitespace-nowrap">
                    Employee
                  </th>
                  <th className="sticky top-0 z-10 bg-gray-50 px-4 py-3 text-left text-xs font-bold textColor uppercase tracking-wider whitespace-nowrap">
                    Dep/Des
                  </th>
                  {/* <th className="px-4 py-3 text-left text-xs font-bold text-color uppercase tracking-wider">
                                          Designation
                                      </th> */}
                  <th className="sticky top-0 z-10 bg-gray-50 px-4 py-3 text-left text-xs font-bold textColor uppercase tracking-wider whitespace-nowrap">
                    Status
                  </th>
                  <th className="sticky top-0 z-10 bg-gray-50 px-4 py-3 text-right text-xs font-bold textColor uppercase tracking-wider whitespace-nowrap">
                    Gross Salary
                  </th>
                  <th className="sticky top-0 z-10 bg-gray-50 px-4 py-3 text-right text-xs font-bold textColor uppercase tracking-wider whitespace-nowrap">
                    Net Salary
                  </th>
                  <th className="sticky top-0 z-10 bg-gray-50 px-4 py-3 text-right text-xs font-bold textColor uppercase tracking-wider whitespace-nowrap">
                    Deduction
                  </th>
                  <th className="sticky top-0 z-10 bg-gray-50 px-4 py-3 text-center text-xs font-bold textColor uppercase tracking-wider whitespace-nowrap">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentItems.map((employee) => {
                  const imageSrc = getImageSrc(employee);
                  return (
                    <tr
                      key={employee.EmployeeId}
                      className="hover:bg-gray-50 transition-colors cursor-pointer h-1"
                      // onClick={() => handleRowClick(employee)}
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="h-14 w-14 rounded-full bg-gradient-to-r from-[#042E41] to-[#063a52] flex items-center justify-center text-white font-bold text-sm overflow-hidden flex-shrink-0">
                            {imageSrc ? (
                              <img
                                src={imageSrc}
                                alt={employee.EmployeeName}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  e.target.parentElement.textContent =
                                    employee.EmployeeName?.charAt(0)?.toUpperCase() || '?';
                                  e.target.parentElement.className =
                                    'h-10 w-10 rounded-full bg-gradient-to-r from-[#042E41] to-[#063a52] flex items-center justify-center text-white font-bold text-sm flex-shrink-0';
                                }}
                              />
                            ) : (
                              employee.EmployeeName?.charAt(0)?.toUpperCase() || '?'
                            )}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {employee.EmployeeName}
                            </div>
                            <div className="text-[10px] text-gray-500">
                              {employee.EmployeeCode}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        <div className="flex flex-col">
                          <span className="whitespace-nowrap font-medium text-gray-800">
                            {employee.DepartmentName || '-'}
                          </span>
                          <span className="whitespace-nowrap text-xs text-gray-500">
                            {employee.DesignationName || '-'}
                          </span>
                        </div>
                      </td>
                      {/* <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                                  
                                              </td> */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(employee.EmploymentStatus)}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${getStatusDotColor(employee.EmploymentStatus)}`}
                          ></span>
                          {employee.EmploymentStatus || 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-blue-600 text-right">
                        {formatCurrency(employee.GrossSalary)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-green-600 text-right">
                        {formatCurrency(employee.NetSalary)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-red-600 text-right">
                        {formatCurrency(employee.TotalDeduction)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-center">
                        <div className="inline-flex items-center justify-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRowClick(employee);
                            }}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye size={18} />
                          </button>
                          <button
                            type="button"
                            title="Download Salary Slip"
                            aria-label="Download Salary Slip"
                            onClick={() => {
                              setSelectedEmployeeData(employee);
                              setIsSalarySlipModalOpen(true);
                            }}
                            className="p-2 addButton"
                          >
                            <Download size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {/* Filler row to absorb vertical space when there are few items, pinning tfoot to the bottom */}
                <tr className="h-full">
                  <td colSpan={7} className="p-0 border-0 bg-transparent pointer-events-none"></td>
                </tr>
              </tbody>
              <tfoot className="bg-gray-100 sticky bottom-0 z-10 border-t-2 border-gray-300 shadow-[0_-2px_4px_rgba(0,0,0,0.06)]">
                <tr className="font-bold">
                  <td className="sticky bottom-0 z-10 bg-gray-100 px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-900 whitespace-nowrap">
                    Total
                  </td>
                  <td className="sticky bottom-0 z-10 bg-gray-100 px-4 py-3 text-left text-xs font-semibold text-gray-600 whitespace-nowrap">
                    {filteredEmployees.length} Employees
                  </td>
                  <td className="sticky bottom-0 z-10 bg-gray-100 px-4 py-3 whitespace-nowrap"></td>
                  <td className="sticky bottom-0 z-10 bg-gray-100 px-4 py-3 text-right text-sm font-bold text-blue-700 whitespace-nowrap">
                    {formatCurrency(totalGrossSalary)}
                  </td>
                  <td className="sticky bottom-0 z-10 bg-gray-100 px-4 py-3 text-right text-sm font-bold text-green-700 whitespace-nowrap">
                    {formatCurrency(totalNetSalary)}
                  </td>
                  <td className="sticky bottom-0 z-10 bg-gray-100 px-4 py-3 text-right text-sm font-bold text-red-700 whitespace-nowrap">
                    {formatCurrency(totalDeduction)}
                  </td>
                  <td className="sticky bottom-0 z-10 bg-gray-100 px-4 py-3 text-center whitespace-nowrap"></td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Fixed Pagination at bottom of the card - always visible on screen */}
          <div className="flex-shrink-0">
            <Pagination
              currentPage={safeCurrentPage}
              totalPages={totalPages}
              totalItems={filteredEmployees.length}
              itemsPerPage={itemsPerPage}
              onPageChange={paginate}
              onPageSizeChange={handlePageSizeChange}
              pageSizeOptions={[10, 25, 50, 100, 250]}
              itemLabel="employees"
            />
          </div>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && <EmployeeDetailModal />}

      {/* Employee Details Modal */}
      <Modal
        isOpen={isSalarySlipModalOpen}
        title="Employee Details"
        maxWidth="max-w-4xl"
        onClose={() => {
          setIsSalarySlipModalOpen(false);
        }}
      >
        <ViewSalarySlip selectedEmployee={selectedEmployeeData} onClose={()=>setIsSalarySlipModalOpen(false)} />


      </Modal>
    </div>
  );
}

export default EmployeeSalaryStructureList;
