import React, { useState, useMemo } from 'react';
import ExcelJS from 'exceljs';
import {
  FileSpreadsheet,
  X,
  Search,
  Plus,
  Trash2,
  AlertCircle,
  Loader2,
  CheckCircle2,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { toast } from 'react-toastify';
import * as XLSX from 'xlsx';
import { uploadEmployeeSalaryExcelApi } from '../../../../Api/hrms';
import { useAuth } from '../../../../hook/AuthContext';
import { calculateDefaultWorkingDays } from './salarySlipExcel';

/**
 * Normalizes any date value (Excel numeric serial number, Date object, DD-MM-YYYY, YYYY/MM/DD, etc.)
 * into canonical "YYYY-MM-DD" string format.
 */
export const formatToYYYYMMDD = (val) => {
  if (val === null || val === undefined || val === '') return '';

  if (val instanceof Date) {
    if (isNaN(val.getTime())) return '';
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  const strVal = String(val).trim();
  if (!strVal) return '';

  // 1. Check Excel numeric serial number (e.g. 46327 or '46327' or float 46327.5)
  if (
    /^\d{4,6}(\.\d+)?$/.test(strVal) ||
    (!isNaN(Number(strVal)) && Number(strVal) > 1000 && Number(strVal) < 100000)
  ) {
    const num = Number(strVal);
    try {
      if (XLSX?.SSF?.parse_date_code) {
        const dateObj = XLSX.SSF.parse_date_code(num);
        if (dateObj && dateObj.y && dateObj.m && dateObj.d) {
          const y = dateObj.y;
          const m = String(dateObj.m).padStart(2, '0');
          const d = String(dateObj.d).padStart(2, '0');
          return `${y}-${m}-${d}`;
        }
      }
      const date = new Date(Math.round((num - 25569) * 86400 * 1000));
      const utcYear = date.getUTCFullYear();
      const utcMonth = String(date.getUTCMonth() + 1).padStart(2, '0');
      const utcDay = String(date.getUTCDate()).padStart(2, '0');
      if (utcYear >= 1990 && utcYear <= 2100) {
        return `${utcYear}-${utcMonth}-${utcDay}`;
      }
    } catch {}
  }

  // 2. Already YYYY-MM-DD or YYYY/MM/DD or YYYY.MM.DD
  const ymdMatch = strVal.match(/^(\d{4})[-/. ](\d{1,2})[-/. ](\d{1,2})/);
  if (ymdMatch) {
    const y = ymdMatch[1];
    const m = String(ymdMatch[2]).padStart(2, '0');
    const d = String(ymdMatch[3]).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  // 3. DD-MM-YYYY or DD/MM/YYYY or DD.MM.YYYY (common when typed in Excel like '01-11-2026' or '30-11-2026')
  const dmyMatch = strVal.match(/^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4})/);
  if (dmyMatch) {
    const d = String(dmyMatch[1]).padStart(2, '0');
    const m = String(dmyMatch[2]).padStart(2, '0');
    const y = dmyMatch[3];
    return `${y}-${m}-${d}`;
  }

  // 4. Fallback: Parse with Date constructor (handles e.g. "01 Nov 2026", ISO strings, etc.)
  const parsed = new Date(strVal);
  if (!isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  return strVal;
};

export const CANONICAL_KEYS = [
  'EmployeeId',
  'EmployeeName',
  'EmployeeCode',
  'SalaryMonth',
  'SalaryYear',
  'SalaryPeriodStart',
  'SalaryPeriodEnd',
  'WorkingDays',
  'PresentDays',
  'PaidLeaveDays',
  'UnpaidLeaveDays',
  'AbsentDays',
  'PayableDays',
  'BasicSalary',
  'HRA',
  'TA',
  'DA',
  'ConveyanceAllowance',
  'MedicalAllowance',
  'SpecialAllowance',
  'OtherAllowance',
  'GrossSalary',
  'PFEmployee',
  'ESICEmployee',
  'ProfessionalTax',
  'TDS',
  'OtherDeduction',
  'TotalDeduction',
  'NetSalary',
  'PaymentStatus',
  'PaymentDate',
];

/**
 * Builds an Excel Blob from the preview rows matching the exact format
 */
export const convertRowsToSalaryExcelBlob = async (rows) => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Sudha HRMS';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet('EmployeeSalary', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  const columns = [
    { header: 'EmployeeId', key: 'EmployeeId', width: 14 },
    { header: 'EmployeeName', key: 'EmployeeName', width: 28 },
    { header: 'EmployeeCode', key: 'EmployeeCode', width: 16 },
    { header: 'SalaryMonth', key: 'SalaryMonth', width: 14 },
    { header: 'SalaryYear', key: 'SalaryYear', width: 14 },
    { header: 'SalaryPeriodStart', key: 'SalaryPeriodStart', width: 18 },
    { header: 'SalaryPeriodEnd', key: 'SalaryPeriodEnd', width: 18 },
    { header: 'WorkingDays', key: 'WorkingDays', width: 14 },
    { header: 'PresentDays', key: 'PresentDays', width: 14 },
    { header: 'PaidLeaveDays', key: 'PaidLeaveDays', width: 15 },
    { header: 'UnpaidLeaveDays', key: 'UnpaidLeaveDays', width: 16 },
    { header: 'AbsentDays', key: 'AbsentDays', width: 14 },
    { header: 'PayableDays', key: 'PayableDays', width: 14 },
    { header: 'BasicSalary', key: 'BasicSalary', width: 16 },
    { header: 'HRA', key: 'HRA', width: 14 },
    { header: 'TA', key: 'TA', width: 14 },
    { header: 'DA', key: 'DA', width: 14 },
    { header: 'ConveyanceAllowance', key: 'ConveyanceAllowance', width: 22 },
    { header: 'MedicalAllowance', key: 'MedicalAllowance', width: 18 },
    { header: 'SpecialAllowance', key: 'SpecialAllowance', width: 18 },
    { header: 'OtherAllowance', key: 'OtherAllowance', width: 16 },
    { header: 'GrossSalary', key: 'GrossSalary', width: 16 },
    { header: 'PFEmployee', key: 'PFEmployee', width: 15 },
    { header: 'ESICEmployee', key: 'ESICEmployee', width: 15 },
    { header: 'ProfessionalTax', key: 'ProfessionalTax', width: 18 },
    { header: 'TDS', key: 'TDS', width: 14 },
    { header: 'OtherDeduction', key: 'OtherDeduction', width: 16 },
    { header: 'TotalDeduction', key: 'TotalDeduction', width: 16 },
    { header: 'NetSalary', key: 'NetSalary', width: 16 },
    { header: 'PaymentStatus', key: 'PaymentStatus', width: 16 },
    { header: 'PaymentDate', key: 'PaymentDate', width: 16 },
  ];

  worksheet.columns = columns;

  // Header row styled with #042E41
  const headerRow = worksheet.getRow(1);
  headerRow.height = 30;
  headerRow.font = {
    bold: true,
    color: { argb: 'FFFFFFFF' },
    size: 11,
  };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF042E41' },
  };
  headerRow.alignment = {
    vertical: 'middle',
    horizontal: 'center',
  };
  headerRow.eachCell((cell) => {
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    };
  });

  // Add Data Rows
  rows.forEach((r) => {
    const rowObj = { ...r };
    rowObj.SalaryPeriodStart = formatToYYYYMMDD(rowObj.SalaryPeriodStart);
    rowObj.SalaryPeriodEnd = formatToYYYYMMDD(rowObj.SalaryPeriodEnd);
    if (rowObj.PaymentDate) {
      rowObj.PaymentDate = formatToYYYYMMDD(rowObj.PaymentDate);
    }

    const row = worksheet.addRow(rowObj);
    row.height = 24;

    row.eachCell((cell, colNumber) => {
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      };

      // Set yyyy-mm-dd format for date columns so Excel preserves exact YYYY-MM-DD
      if ([6, 7, 31].includes(colNumber)) {
        cell.numFmt = 'yyyy-mm-dd';
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      } else if ([1, 3, 4, 5, 30].includes(colNumber)) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      } else if (colNumber === 2) {
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      } else {
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
      }
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
};

/**
 * Normalizes raw object keys to canonical keys and ensures dates are in YYYY-MM-DD format
 */
export const normalizeExcelRow = (rawRow) => {
  const normalized = {};
  const lowerMap = {};
  Object.keys(rawRow).forEach((k) => {
    const cleanKey = k.toLowerCase().replace(/[\s_\-()]/g, '');
    lowerMap[cleanKey] = rawRow[k];
  });

  const aliases = {
    salaryperiodstart: ['periodstart', 'fromdate', 'startdate', 'periodfrom'],
    salaryperiodend: ['periodend', 'todate', 'enddate', 'periodto'],
    paymentdate: ['paydate', 'paymentdate', 'paiddate', 'disburseddate'],
  };

  CANONICAL_KEYS.forEach((key) => {
    const cleanCanonical = key.toLowerCase().replace(/[\s_\-()]/g, '');
    let val = lowerMap[cleanCanonical];

    // Check aliases if direct canonical name was not found
    if (val === undefined && aliases[cleanCanonical]) {
      for (const alias of aliases[cleanCanonical]) {
        if (lowerMap[alias] !== undefined) {
          val = lowerMap[alias];
          break;
        }
      }
    }

    if (val === undefined) {
      val = rawRow[key];
    }

    // Auto-normalize date fields to YYYY-MM-DD format
    if (['SalaryPeriodStart', 'SalaryPeriodEnd', 'PaymentDate'].includes(key)) {
      val = formatToYYYYMMDD(val);
    }

    normalized[key] = val !== undefined && val !== null ? val : '';
  });

  // If SalaryPeriodStart is a valid YYYY-MM-DD, auto-sync SalaryMonth and SalaryYear
  if (normalized.SalaryPeriodStart) {
    const parts = String(normalized.SalaryPeriodStart).split('-');
    if (parts.length === 3) {
      const y = Number(parts[0]);
      const m = Number(parts[1]);
      if (!isNaN(y) && !isNaN(m)) {
        normalized.SalaryYear = y;
        normalized.SalaryMonth = m;
      }
    }
  }

  return normalized;
};

/**
 * SalaryExcelPreviewModal Component
 * Width: 95%, Height: 95vh, overflow-y-auto
 * Allows manual editing of any cell/row, auto-calculates totals, and submits to API.
 */
const SalaryExcelPreviewModal = ({
  isOpen,
  onClose,
  initialRows = [],
  fileName = 'salary_upload.xlsx',
  onUploadSuccess,
  onFileReselect,
}) => {
  const { user } = useAuth();
  const [rows, setRows] = useState(initialRows);
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Sync initial rows when modal opens or initialRows change
  React.useEffect(() => {
    if (initialRows && initialRows.length > 0) {
      setRows(initialRows);
    }
  }, [initialRows]);

  const num = (v) => {
    const n = Number(v);
    return isNaN(n) ? 0 : n;
  };

  const earningsFields = [
    'BasicSalary',
    'HRA',
    'TA',
    'DA',
    'ConveyanceAllowance',
    'MedicalAllowance',
    'SpecialAllowance',
    'OtherAllowance',
  ];

  const deductionsFields = [
    'PFEmployee',
    'ESICEmployee',
    'ProfessionalTax',
    'TDS',
    'OtherDeduction',
  ];

  // Handle cell edit with auto-recalculation
  const handleCellChange = (rowIndex, field, rawValue) => {
    setRows((prev) => {
      const updated = [...prev];
      const row = { ...updated[rowIndex], [field]: rawValue };

      if (earningsFields.includes(field)) {
        const sumEarnings = earningsFields.reduce(
          (sum, k) => sum + num(k === field ? rawValue : row[k]),
          0
        );
        row.GrossSalary = sumEarnings;
        const currentDed = num(row.TotalDeduction);
        row.NetSalary = Math.max(0, sumEarnings - currentDed);
      } else if (deductionsFields.includes(field)) {
        const sumDeductions = deductionsFields.reduce(
          (sum, k) => sum + num(k === field ? rawValue : row[k]),
          0
        );
        row.TotalDeduction = sumDeductions;
        const currentGross = num(row.GrossSalary);
        row.NetSalary = Math.max(0, currentGross - sumDeductions);
      } else if (
        [
          'WorkingDays',
          'PresentDays',
          'PaidLeaveDays',
          'UnpaidLeaveDays',
          'AbsentDays',
        ].includes(field)
      ) {
        const pDays = num(
          field === 'PresentDays' ? rawValue : row.PresentDays
        );
        const plDays = num(
          field === 'PaidLeaveDays' ? rawValue : row.PaidLeaveDays
        );
        row.PayableDays = pDays + plDays;
      }

      // Auto-sync Month and Year when SalaryPeriodStart is changed
      if (field === 'SalaryPeriodStart') {
        const formatted = formatToYYYYMMDD(rawValue);
        if (formatted && formatted.includes('-')) {
          const parts = formatted.split('-');
          if (parts.length === 3) {
            row.SalaryYear = Number(parts[0]) || row.SalaryYear;
            row.SalaryMonth = Number(parts[1]) || row.SalaryMonth;
          }
        }
      }

      updated[rowIndex] = row;
      return updated;
    });
  };

  // On blur of date input, normalize format to YYYY-MM-DD
  const handleDateBlur = (rowIndex, field, rawValue) => {
    const formatted = formatToYYYYMMDD(rawValue);
    if (formatted && formatted !== rawValue) {
      handleCellChange(rowIndex, field, formatted);
    }
  };

  // Add new empty row
  const handleAddRow = () => {
    const firstRow = rows[0] || {};
    const newRow = {
      EmployeeId: '',
      EmployeeName: '',
      EmployeeCode: '',
      SalaryMonth: firstRow.SalaryMonth || 10,
      SalaryYear: firstRow.SalaryYear || 2026,
      SalaryPeriodStart: firstRow.SalaryPeriodStart || '2026-10-01',
      SalaryPeriodEnd: firstRow.SalaryPeriodEnd || '2026-10-31',
      WorkingDays: firstRow.WorkingDays || 27,
      PresentDays: firstRow.WorkingDays || 27,
      PaidLeaveDays: 0,
      UnpaidLeaveDays: 0,
      AbsentDays: 0,
      PayableDays: firstRow.WorkingDays || 27,
      BasicSalary: 0,
      HRA: 0,
      TA: 0,
      DA: 0,
      ConveyanceAllowance: 0,
      MedicalAllowance: 0,
      SpecialAllowance: 0,
      OtherAllowance: 0,
      GrossSalary: 0,
      PFEmployee: 0,
      ESICEmployee: 0,
      ProfessionalTax: 0,
      TDS: 0,
      OtherDeduction: 0,
      TotalDeduction: 0,
      NetSalary: 0,
      PaymentStatus: 'Pending',
      PaymentDate: '',
    };
    setRows((prev) => [...prev, newRow]);
    toast.info('New row added at the bottom. Fill in the details.');
  };

  // Remove row
  const handleDeleteRow = (index) => {
    setRows((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Filter rows based on search
  const filteredRows = useMemo(() => {
    if (!searchQuery.trim()) return rows;
    const q = searchQuery.toLowerCase().trim();
    return rows.filter((r) => {
      return (
        String(r.EmployeeId || '').toLowerCase().includes(q) ||
        String(r.EmployeeName || '').toLowerCase().includes(q) ||
        String(r.EmployeeCode || '').toLowerCase().includes(q)
      );
    });
  }, [rows, searchQuery]);

  // Overall batch statistics
  const summary = useMemo(() => {
    let grossTotal = 0;
    let deductionTotal = 0;
    let netTotal = 0;
    rows.forEach((r) => {
      grossTotal += num(r.GrossSalary);
      deductionTotal += num(r.TotalDeduction);
      netTotal += num(r.NetSalary);
    });
    return {
      count: rows.length,
      grossTotal,
      deductionTotal,
      netTotal,
    };
  }, [rows]);

  // Upload to API
  const handleUploadSubmit = async () => {
    if (!rows || rows.length === 0) {
      toast.error('Cannot upload empty Excel. Please add at least one employee row.');
      return;
    }

    // Basic client validation: check EmployeeId
    const missingEmpId = rows.findIndex(
      (r) => !String(r.EmployeeId).trim()
    );
    if (missingEmpId !== -1) {
      setErrorMessage(
        `Row #${missingEmpId + 1} is missing EmployeeId. Please provide a valid EmployeeId.`
      );
      toast.warning(`Row #${missingEmpId + 1} is missing EmployeeId`);
      return;
    }

    setIsUploading(true);
    setErrorMessage(null);

    try {
      // 1. Sanitize all rows to ensure strict YYYY-MM-DD dates and synced month/year before upload
      const sanitizedRows = rows.map((r) => {
        const start = formatToYYYYMMDD(r.SalaryPeriodStart);
        const end = formatToYYYYMMDD(r.SalaryPeriodEnd);
        let month = r.SalaryMonth;
        let year = r.SalaryYear;
        if (start && start.includes('-')) {
          const parts = start.split('-');
          if (parts.length === 3) {
            year = Number(parts[0]) || year;
            month = Number(parts[1]) || month;
          }
        }
        return {
          ...r,
          SalaryPeriodStart: start,
          SalaryPeriodEnd: end,
          PaymentDate: r.PaymentDate ? formatToYYYYMMDD(r.PaymentDate) : '',
          SalaryMonth: month,
          SalaryYear: year,
        };
      });

      // Update state with sanitized rows
      setRows(sanitizedRows);

      // 2. Generate updated Excel blob from current edited rows
      const blob = await convertRowsToSalaryExcelBlob(sanitizedRows);

      // 3. Build FormData matching curl specification
      const formData = new FormData();
      formData.append('File', blob, fileName || 'upload_salary.xlsx');
      formData.append(
        'CreatedBy',
        String(user?.EmployeeId || user?.UserId || 1)
      );
      formData.append('ModifiedBy', '0');

      // 3. Call API
      const res = await uploadEmployeeSalaryExcelApi(formData);

      const isSuccess =
        res?.status === 1 ||
        res?.status === true ||
        res?.success === true ||
        (res?.status !== 0 && !res?.isError);

      if (isSuccess) {
        toast.success(
          res?.message ||
            `Salary Excel uploaded successfully for ${rows.length} employee(s)!`
        );
        if (typeof onUploadSuccess === 'function') {
          onUploadSuccess(res);
        }
        onClose();
      } else {
        throw new Error(
          res?.message || 'Server returned an error while processing the Excel.'
        );
      }
    } catch (err) {
      console.error('Upload Salary Excel Error:', err);
      const apiMsg =
        err?.response?.data?.message ||
        err?.response?.data?.Message ||
        err?.response?.data?.error ||
        err?.message ||
        'Unable to upload salary excel. Please check the values and try again.';

      setErrorMessage(apiMsg);
      toast.error(apiMsg);
      // Keep modal open so the user can edit and retry!
    } finally {
      setIsUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-2 sm:p-4"
      onClick={() => !isUploading && onClose()}
    >
      <div
        className="relative w-[95%] max-w-[95vw] h-[95vh] max-h-[95vh] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-gray-200 bg-slate-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#042e41]/10 text-[#042e41]">
              <FileSpreadsheet size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-[#042e41]">
                  Salary Excel Preview & Editor
                </h3>
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#042e41]/10 text-[#042e41] border border-[#042e41]/20">
                  {summary.count} Employee{summary.count !== 1 ? 's' : ''}
                </span>
              </div>
              <p className="text-xs text-gray-500 truncate max-w-md sm:max-w-xl">
                File: <strong className="text-gray-700">{fileName}</strong> — You
                can modify any cell below before uploading to fix errors.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onFileReselect && (
              <button
                type="button"
                onClick={onFileReselect}
                disabled={isUploading}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#042e41] bg-white border border-[#042e41]/30 rounded-lg hover:bg-[#042e41]/5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw size={13} />
                <span>Re-select File</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleAddRow}
              disabled={isUploading}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#042e41] rounded-lg hover:bg-[#042e41]/90 cursor-pointer disabled:opacity-50"
            >
              <Plus size={14} />
              <span>Add Row</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isUploading}
              className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Error Alert Box (if error occurred during upload or validation) */}
        {errorMessage && (
          <div className="mx-4 mt-3 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-red-800 text-xs shrink-0 animate-fadeIn">
            <AlertCircle size={18} className="text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <strong className="font-semibold block mb-0.5">
                Upload Error encountered:
              </strong>
              <span>{errorMessage}</span>
              <p className="mt-1 text-red-600 font-medium">
                Tip: You can edit the problematic values directly in the table below and click &quot;Upload & Save&quot; again.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-red-400 hover:text-red-700 p-0.5"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Search & Statistics Bar */}
        <div className="px-4 py-2.5 bg-white border-b border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="relative w-full sm:w-80">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, employee name, or code..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#042e41] focus:border-[#042e41]"
            />
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-gray-500">Gross Total:</span>
              <span className="font-semibold text-gray-900 font-mono">
                ₹{summary.grossTotal.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-gray-500">Deductions:</span>
              <span className="font-semibold text-red-600 font-mono">
                ₹{summary.deductionTotal.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-gray-500">Net Total:</span>
              <span className="font-bold text-[#042e41] font-mono">
                ₹{summary.netTotal.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* Main Scrollable Table Area: overflow-y-auto, overflow-x-auto */}
        <div className="flex-1 overflow-y-auto overflow-x-auto p-4 bg-gray-50">
          <div className="inline-block min-w-full align-middle">
            <div className="overflow-hidden border border-gray-200 shadow-sm rounded-xl bg-white">
              <table className="min-w-full border-collapse divide-y divide-gray-200 text-xs">
                {/* Table Header with #042E41 */}
                <thead className="bg-[#042e41] text-white sticky top-0 z-10 shadow-sm">
                  <tr>
                    <th className="py-2.5 px-2 text-center font-semibold uppercase tracking-wider w-10 border-r border-[#042e41]/30">
                      #
                    </th>
                    <th className="py-2.5 px-2 text-center font-semibold tracking-wider min-w-[90px] border-r border-[#042e41]/30">
                      Emp ID*
                    </th>
                    <th className="py-2.5 px-2 text-left font-semibold tracking-wider min-w-[160px] border-r border-[#042e41]/30">
                      Employee Name
                    </th>
                    <th className="py-2.5 px-2 text-left font-semibold tracking-wider min-w-[100px] border-r border-[#042e41]/30">
                      Emp Code
                    </th>
                    <th className="py-2.5 px-2 text-center font-semibold tracking-wider min-w-[70px] border-r border-[#042e41]/30">
                      Month
                    </th>
                    <th className="py-2.5 px-2 text-center font-semibold tracking-wider min-w-[75px] border-r border-[#042e41]/30">
                      Year
                    </th>
                    <th className="py-2.5 px-2 text-center font-semibold tracking-wider min-w-[110px] border-r border-[#042e41]/30">
                      Period Start
                    </th>
                    <th className="py-2.5 px-2 text-center font-semibold tracking-wider min-w-[110px] border-r border-[#042e41]/30">
                      Period End
                    </th>
                    <th className="py-2.5 px-2 text-center font-semibold tracking-wider min-w-[70px] border-r border-[#042e41]/30">
                      Working
                    </th>
                    <th className="py-2.5 px-2 text-center font-semibold tracking-wider min-w-[70px] border-r border-[#042e41]/30">
                      Present
                    </th>
                    <th className="py-2.5 px-2 text-center font-semibold tracking-wider min-w-[70px] border-r border-[#042e41]/30">
                      Paid Lv
                    </th>
                    <th className="py-2.5 px-2 text-center font-semibold tracking-wider min-w-[70px] border-r border-[#042e41]/30">
                      Unpaid
                    </th>
                    <th className="py-2.5 px-2 text-center font-semibold tracking-wider min-w-[70px] border-r border-[#042e41]/30">
                      Absent
                    </th>
                    <th className="py-2.5 px-2 text-center font-semibold tracking-wider min-w-[70px] bg-[#042e41]/90 border-r border-[#042e41]/30">
                      Payable
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[95px] border-r border-[#042e41]/30">
                      Basic Salary
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[80px] border-r border-[#042e41]/30">
                      HRA
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[75px] border-r border-[#042e41]/30">
                      TA
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[75px] border-r border-[#042e41]/30">
                      DA
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[90px] border-r border-[#042e41]/30">
                      Conveyance
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[85px] border-r border-[#042e41]/30">
                      Medical
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[85px] border-r border-[#042e41]/30">
                      Special
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[80px] border-r border-[#042e41]/30">
                      Other Allw
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[100px] bg-[#022130] border-r border-[#042e41]/30">
                      Gross Salary
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[80px] border-r border-[#042e41]/30">
                      PF (Emp)
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[80px] border-r border-[#042e41]/30">
                      ESIC
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[80px] border-r border-[#042e41]/30">
                      Prof Tax
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[75px] border-r border-[#042e41]/30">
                      TDS
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[85px] border-r border-[#042e41]/30">
                      Other Ded
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[100px] bg-[#022130] border-r border-[#042e41]/30">
                      Total Ded
                    </th>
                    <th className="py-2.5 px-2 text-right font-semibold tracking-wider min-w-[105px] bg-[#011722] border-r border-[#042e41]/30">
                      Net Salary
                    </th>
                    <th className="py-2.5 px-2 text-center font-semibold tracking-wider min-w-[100px] border-r border-[#042e41]/30">
                      Status
                    </th>
                    <th className="py-2.5 px-2 text-center font-semibold tracking-wider min-w-[100px] border-r border-[#042e41]/30">
                      Pay Date
                    </th>
                    <th className="py-2.5 px-2 text-center font-semibold tracking-wider w-12">
                      Action
                    </th>
                  </tr>
                </thead>

                {/* Table Body with Inline Editable Inputs */}
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={33}
                        className="py-12 text-center text-gray-500"
                      >
                        No employee records found matching &quot;{searchQuery}&quot;
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row, index) => {
                      // Find real index in parent rows array
                      const realIndex = rows.indexOf(row);

                      return (
                        <tr
                          key={realIndex}
                          className="hover:bg-blue-50/40 transition-colors"
                        >
                          {/* Row Number */}
                          <td className="py-1.5 px-2 text-center text-gray-400 font-mono text-[11px] border-r border-gray-100">
                            {realIndex + 1}
                          </td>

                          {/* EmployeeId */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="text"
                              value={row.EmployeeId}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'EmployeeId',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1.5 text-center font-semibold text-[#042e41] border border-gray-200 rounded focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41] outline-none"
                            />
                          </td>

                          {/* EmployeeName */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="text"
                              value={row.EmployeeName}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'EmployeeName',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1.5 font-medium text-gray-800 border border-gray-200 rounded focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41] outline-none"
                            />
                          </td>

                          {/* EmployeeCode */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="text"
                              value={row.EmployeeCode}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'EmployeeCode',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1.5 font-mono text-gray-700 border border-gray-200 rounded focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41] outline-none"
                            />
                          </td>

                          {/* SalaryMonth */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.SalaryMonth}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'SalaryMonth',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-center font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* SalaryYear */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.SalaryYear}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'SalaryYear',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-center font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* SalaryPeriodStart */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="text"
                              value={row.SalaryPeriodStart}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'SalaryPeriodStart',
                                  e.target.value
                                )
                              }
                              onBlur={(e) =>
                                handleDateBlur(
                                  realIndex,
                                  'SalaryPeriodStart',
                                  e.target.value
                                )
                              }
                              placeholder="YYYY-MM-DD"
                              className="w-full h-7 px-1 text-center font-mono text-[11px] border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* SalaryPeriodEnd */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="text"
                              value={row.SalaryPeriodEnd}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'SalaryPeriodEnd',
                                  e.target.value
                                )
                              }
                              onBlur={(e) =>
                                handleDateBlur(
                                  realIndex,
                                  'SalaryPeriodEnd',
                                  e.target.value
                                )
                              }
                              placeholder="YYYY-MM-DD"
                              className="w-full h-7 px-1 text-center font-mono text-[11px] border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* WorkingDays */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.WorkingDays}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'WorkingDays',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-center font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* PresentDays */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.PresentDays}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'PresentDays',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-center font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* PaidLeaveDays */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.PaidLeaveDays}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'PaidLeaveDays',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-center font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* UnpaidLeaveDays */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.UnpaidLeaveDays}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'UnpaidLeaveDays',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-center font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* AbsentDays */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.AbsentDays}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'AbsentDays',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-center font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* PayableDays */}
                          <td className="p-1 border-r border-gray-100 bg-[#042e41]/5">
                            <input
                              type="number"
                              value={row.PayableDays}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'PayableDays',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-center font-bold font-mono text-[#042e41] border border-gray-300 rounded focus:border-[#042e41] outline-none bg-white"
                            />
                          </td>

                          {/* BasicSalary */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.BasicSalary}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'BasicSalary',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* HRA */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.HRA}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'HRA',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* TA */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.TA}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'TA',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* DA */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.DA}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'DA',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* ConveyanceAllowance */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.ConveyanceAllowance}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'ConveyanceAllowance',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* MedicalAllowance */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.MedicalAllowance}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'MedicalAllowance',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* SpecialAllowance */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.SpecialAllowance}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'SpecialAllowance',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* OtherAllowance */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.OtherAllowance}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'OtherAllowance',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* GrossSalary (highlighted, auto or editable) */}
                          <td className="p-1 border-r border-gray-100 bg-[#042e41]/5">
                            <input
                              type="number"
                              value={row.GrossSalary}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'GrossSalary',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-bold font-mono text-[#042e41] border border-gray-300 rounded focus:border-[#042e41] outline-none bg-white"
                            />
                          </td>

                          {/* PFEmployee */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.PFEmployee}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'PFEmployee',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* ESICEmployee */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.ESICEmployee}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'ESICEmployee',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* ProfessionalTax */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.ProfessionalTax}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'ProfessionalTax',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* TDS */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.TDS}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'TDS',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* OtherDeduction */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="number"
                              value={row.OtherDeduction}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'OtherDeduction',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-mono border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* TotalDeduction (highlighted) */}
                          <td className="p-1 border-r border-gray-100 bg-red-50/50">
                            <input
                              type="number"
                              value={row.TotalDeduction}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'TotalDeduction',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-bold font-mono text-red-700 border border-red-200 rounded focus:border-red-500 outline-none bg-white"
                            />
                          </td>

                          {/* NetSalary (highlighted) */}
                          <td className="p-1 border-r border-gray-100 bg-emerald-50/50">
                            <input
                              type="number"
                              value={row.NetSalary}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'NetSalary',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-right font-bold font-mono text-emerald-700 border border-emerald-300 rounded focus:border-emerald-500 outline-none bg-white"
                            />
                          </td>

                          {/* PaymentStatus */}
                          <td className="p-1 border-r border-gray-100">
                            <select
                              value={row.PaymentStatus || 'Pending'}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'PaymentStatus',
                                  e.target.value
                                )
                              }
                              className="w-full h-7 px-1 text-center font-medium text-xs border border-gray-200 rounded focus:border-[#042e41] outline-none bg-white"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Paid">Paid</option>
                              <option value="Failed">Failed</option>
                            </select>
                          </td>

                          {/* PaymentDate */}
                          <td className="p-1 border-r border-gray-100">
                            <input
                              type="text"
                              value={row.PaymentDate}
                              onChange={(e) =>
                                handleCellChange(
                                  realIndex,
                                  'PaymentDate',
                                  e.target.value
                                )
                              }
                              onBlur={(e) =>
                                handleDateBlur(
                                  realIndex,
                                  'PaymentDate',
                                  e.target.value
                                )
                              }
                              placeholder="YYYY-MM-DD"
                              className="w-full h-7 px-1 text-center font-mono text-[11px] border border-gray-200 rounded focus:border-[#042e41] outline-none"
                            />
                          </td>

                          {/* Delete Action */}
                          <td className="p-1 text-center">
                            <button
                              type="button"
                              onClick={() => handleDeleteRow(realIndex)}
                              title="Delete row"
                              className="p-1 text-gray-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Modal Bottom Footer */}
        <div className="p-4 border-t border-gray-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <CheckCircle2 size={15} className="text-emerald-600" />
            <span>
              All columns will be verified and uploaded to server via API.
            </span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isUploading}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUploadSubmit}
              disabled={isUploading || rows.length === 0}
              className="px-5 py-2 text-sm font-medium text-white bg-[#042e41] rounded-lg hover:bg-[#042e41]/90 shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50 transition-all"
            >
              {isUploading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Uploading to Server...</span>
                </>
              ) : (
                <>
                  <Upload size={15} />
                  <span>Upload &amp; Save ({rows.length} rows)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalaryExcelPreviewModal;

