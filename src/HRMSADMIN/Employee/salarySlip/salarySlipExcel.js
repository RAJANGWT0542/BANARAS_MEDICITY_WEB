import ExcelJS from 'exceljs';
import * as XLSX from 'xlsx';
import {
  allemployeesForAllocateLeaveApi,
  getAllEmployeeListApi,
  getEmployeeSalaryStructureBranchWise,
} from '../../../../Api/hrms';

/**
 * Normalizes any date input (Excel serial number, Date, DD-MM-YYYY, etc.) to canonical YYYY-MM-DD.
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

  // 3. DD-MM-YYYY or DD/MM/YYYY or DD.MM.YYYY
  const dmyMatch = strVal.match(/^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4})/);
  if (dmyMatch) {
    const d = String(dmyMatch[1]).padStart(2, '0');
    const m = String(dmyMatch[2]).padStart(2, '0');
    const y = dmyMatch[3];
    return `${y}-${m}-${d}`;
  }

  // 4. ISO Date fallback
  const parsed = new Date(strVal);
  if (!isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  return strVal;
};

/**
 * Calculates default working days between two dates, excluding Sundays.
 * Defaults to 27 if calculation fails.
 */
export const calculateDefaultWorkingDays = (startDateStr, endDateStr) => {
  try {
    if (!startDateStr || !endDateStr) return 27;
    const start = new Date(startDateStr);
    const end = new Date(endDateStr);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 27;

    let count = 0;
    const cur = new Date(start);
    while (cur <= end) {
      if (cur.getDay() !== 0) {
        // Not Sunday
        count++;
      }
      cur.setDate(cur.getDate() + 1);
    }
    return count > 0 ? count : 27;
  } catch {
    return 27;
  }
};

/**
 * Filters out "All Roles" and "Super Admin" so they are not sent in roleName API payloads
 */
const sanitizeRoleName = (role) => {
  if (!role) return null;
  const lower = String(role).trim().toLowerCase();
  if (
    lower === '' ||
    lower === 'all' ||
    lower === 'all roles' ||
    lower === 'super admin'
  ) {
    return null;
  }
  return role;
};

/**
 * Generates and downloads the Employee Salary Slip Excel file
 *
 * @param {object} params
 * @param {number|string} params.companyId
 * @param {number|string} params.branchIds
 * @param {string|number|null} params.departmentIds - Comma-separated or single ID (or null for all)
 * @param {string|null} params.roleName - Role name filter
 * @param {string|null} params.fromDate - Period start date (YYYY-MM-DD)
 * @param {string|null} params.toDate - Period end date (YYYY-MM-DD)
 * @param {number|string|null} params.employeeId - Optional employee filter
 * @param {Array} params.salaryList - Existing salary slip list from the active page (if any)
 */
export const exportSalarySlipExcel = async ({
  companyId,
  branchIds,
  departmentIds = null,
  roleName = null,
  fromDate = null,
  toDate = null,
  employeeId = null,
  salaryList = [],
}) => {
  if (!companyId || !branchIds) {
    throw new Error('Company and Branch are required to export employee salary data.');
  }

  const effectiveRole = sanitizeRoleName(roleName);
  const targetDept = departmentIds ? String(departmentIds) : null;

  // 1. Fetch employees (department-wise or all for branch)
  let employeeMasterList = [];
  try {
    const empRes = await allemployeesForAllocateLeaveApi({
      branchIds,
      departmentIds: targetDept,
      roleName: effectiveRole,
      pageNumber: 1,
      pageSize: 500,
    });
    const rawList =
      empRes?.data ?? empRes?.Data ?? (Array.isArray(empRes) ? empRes : []);
    employeeMasterList = Array.isArray(rawList) ? rawList : [];
  } catch (err) {
    console.warn(
      'allemployeesForAllocateLeaveApi error in export, attempting getAllEmployeeListApi fallback:',
      err
    );
  }

  // Fallback to getAllEmployeeListApi if empty
  if (employeeMasterList.length === 0) {
    try {
      const fallbackRes = await getAllEmployeeListApi({
        companyId: Number(companyId),
        branchIds: String(branchIds),
        departmentIds: targetDept,
        roleName: effectiveRole,
      });
      const rawFallback =
        fallbackRes?.data ??
        fallbackRes?.Data ??
        (Array.isArray(fallbackRes) ? fallbackRes : []);
      employeeMasterList = Array.isArray(rawFallback) ? rawFallback : [];
    } catch (fallbackErr) {
      console.warn('getAllEmployeeListApi error in export:', fallbackErr);
    }
  }

  // 2. Fetch salary structures from getEmployeeSalaryStructureBranchWise API
  let salaryStructures = [];
  try {
    const structRes = await getEmployeeSalaryStructureBranchWise(
      Number(companyId),
      String(branchIds),
      employeeId || null,
      targetDept,
      effectiveRole
    );
    const rawStruct =
      Array.isArray(structRes)
        ? structRes
        : Array.isArray(structRes?.data)
        ? structRes.data
        : Array.isArray(structRes?.data?.data)
        ? structRes.data.data
        : Array.isArray(structRes?.Data)
        ? structRes.Data
        : [];
    salaryStructures = rawStruct;
  } catch (structErr) {
    console.warn(
      'getEmployeeSalaryStructureBranchWise error during export:',
      structErr
    );
  }

  // 3. Build lookup maps
  const salaryStructureMap = new Map();
  salaryStructures.forEach((item) => {
    const id = Number(item.EmployeeId ?? item.employeeId);
    if (id) {
      salaryStructureMap.set(id, item);
    }
  });

  const salarySlipMap = new Map();
  (salaryList || []).forEach((slip) => {
    const id = Number(slip.EmployeeId);
    if (id) {
      salarySlipMap.set(id, slip);
    }
  });

  // 4. Consolidate full employee list
  const masterEmpMap = new Map();

  // A) From employee master
  employeeMasterList.forEach((emp) => {
    const id = Number(
      emp.EmployeeId ?? emp.employeeId ?? emp.UserId ?? emp.userId
    );
    if (id) {
      masterEmpMap.set(id, {
        EmployeeId: id,
        EmployeeName:
          emp.EmployeeName ||
          emp.employeeName ||
          `${emp.FirstName || ''} ${emp.LastName || ''}`.trim() ||
          `Employee ${id}`,
        EmployeeCode: emp.EmployeeCode || emp.employeeCode || '',
        DepartmentName: emp.DepartmentName || emp.departmentName || '',
      });
    }
  });

  // B) From salary structures (if any employee was missing from employeeMasterList)
  salaryStructures.forEach((struct) => {
    const id = Number(struct.EmployeeId ?? struct.employeeId);
    if (id && !masterEmpMap.has(id)) {
      masterEmpMap.set(id, {
        EmployeeId: id,
        EmployeeName:
          struct.EmployeeName || struct.employeeName || `Employee ${id}`,
        EmployeeCode: struct.EmployeeCode || struct.employeeCode || '',
        DepartmentName: struct.DepartmentName || struct.departmentName || '',
      });
    }
  });

  // C) From existing salary slip list (if any employee was in slip list)
  (salaryList || []).forEach((slip) => {
    const id = Number(slip.EmployeeId);
    if (id && !masterEmpMap.has(id)) {
      masterEmpMap.set(id, {
        EmployeeId: id,
        EmployeeName: slip.EmployeeName || `Employee ${id}`,
        EmployeeCode: slip.EmployeeCode || '',
        DepartmentName: slip.DepartmentName || '',
      });
    }
  });

  const allEmployees = Array.from(masterEmpMap.values());
  if (allEmployees.length === 0) {
    throw new Error(
      'No employee data found for the selected branch/department filter.'
    );
  }

  // 5. Derive Date & Period Values
  const defaultDates = (() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const end = new Date(year, month + 1, 0);
    const pad = (n) => String(n).padStart(2, '0');
    return {
      FromDate: `${year}-${pad(month + 1)}-01`,
      ToDate: `${year}-${pad(month + 1)}-${pad(end.getDate())}`,
      Month: month + 1,
      Year: year,
    };
  })();

  const periodStart = fromDate
    ? String(fromDate).slice(0, 10)
    : defaultDates.FromDate;
  const periodEnd = toDate
    ? String(toDate).slice(0, 10)
    : defaultDates.ToDate;
  const startDateObj = new Date(periodStart);
  const salaryMonth = !isNaN(startDateObj.getMonth())
    ? startDateObj.getMonth() + 1
    : defaultDates.Month;
  const salaryYear = !isNaN(startDateObj.getFullYear())
    ? startDateObj.getFullYear()
    : defaultDates.Year;

  const defaultWorkingDays = calculateDefaultWorkingDays(
    periodStart,
    periodEnd
  );

  // 6. Build Row Data
  const rows = allEmployees.map((emp) => {
    const id = emp.EmployeeId;
    const struct = salaryStructureMap.get(id);
    const slip = salarySlipMap.get(id);

    // Earnings / Allowances (Structure primary, fallback to existing slip)
    const basic = Number(struct?.BasicSalary ?? slip?.BasicSalary ?? 0);
    const hra = Number(struct?.HRA ?? slip?.HRA ?? 0);
    const ta = Number(struct?.TA ?? slip?.TA ?? 0);
    const da = Number(struct?.DA ?? slip?.DA ?? 0);
    const conveyance = Number(
      struct?.ConveyanceAllowance ?? slip?.ConveyanceAllowance ?? 0
    );
    const medical = Number(
      struct?.MedicalAllowance ?? slip?.MedicalAllowance ?? 0
    );
    const special = Number(
      struct?.SpecialAllowance ?? slip?.SpecialAllowance ?? 0
    );
    const other = Number(
      struct?.OtherAllowance ?? slip?.OtherAllowance ?? 0
    );

    const gross = Number(
      struct?.GrossSalary ??
        slip?.GrossSalary ??
        basic + hra + ta + da + conveyance + medical + special + other
    );

    // Deductions
    const pf = Number(struct?.PFEmployee ?? slip?.PFEmployee ?? 0);
    const esic = Number(struct?.ESICEmployee ?? slip?.ESICEmployee ?? 0);
    const pt = Number(
      struct?.ProfessionalTax ?? slip?.ProfessionalTax ?? 0
    );
    const tds = Number(struct?.TDS ?? slip?.TDS ?? 0);
    const otherDed = Number(
      struct?.OtherDeduction ?? slip?.OtherDeduction ?? 0
    );

    const totalDed = Number(
      struct?.TotalDeduction ??
        slip?.TotalDeduction ??
        pf + esic + pt + tds + otherDed
    );

    const net = Number(
      struct?.NetSalary ?? slip?.NetSalary ?? gross - totalDed
    );

    // Attendance & Days
    const wDays =
      slip?.WorkingDays != null
        ? Number(slip.WorkingDays)
        : defaultWorkingDays;
    const pDays =
      slip?.PresentDays != null
        ? Number(slip.PresentDays)
        : slip?.PayableDays != null
        ? Number(slip.PayableDays)
        : defaultWorkingDays;
    const plDays =
      slip?.PaidLeaveDays != null ? Number(slip.PaidLeaveDays) : 0;
    const uplDays =
      slip?.UnpaidLeaveDays != null ? Number(slip.UnpaidLeaveDays) : 0;
    const aDays =
      slip?.AbsentDays != null ? Number(slip.AbsentDays) : 0;
    const payDays =
      slip?.PayableDays != null
        ? Number(slip.PayableDays)
        : Math.max(0, pDays + plDays);

    return {
      EmployeeId: id,
      EmployeeName: emp.EmployeeName,
      EmployeeCode: emp.EmployeeCode,
      SalaryMonth: salaryMonth,
      SalaryYear: salaryYear,
      SalaryPeriodStart: formatToYYYYMMDD(periodStart),
      SalaryPeriodEnd: formatToYYYYMMDD(periodEnd),
      WorkingDays: wDays,
      PresentDays: pDays,
      PaidLeaveDays: plDays,
      UnpaidLeaveDays: uplDays,
      AbsentDays: aDays,
      PayableDays: payDays,
      BasicSalary: basic,
      HRA: hra,
      TA: ta,
      DA: da,
      ConveyanceAllowance: conveyance,
      MedicalAllowance: medical,
      SpecialAllowance: special,
      OtherAllowance: other,
      GrossSalary: gross,
      PFEmployee: pf,
      ESICEmployee: esic,
      ProfessionalTax: pt,
      TDS: tds,
      OtherDeduction: otherDed,
      TotalDeduction: totalDed,
      NetSalary: net,
      PaymentStatus: slip?.PaymentStatus || 'Pending',
      PaymentDate: slip?.PaymentDate
        ? formatToYYYYMMDD(slip.PaymentDate)
        : '',
    };
  });

  // 7. Create Excel with ExcelJS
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

  // Style Header Row (#042E41)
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
  rows.forEach((rowData) => {
    const row = worksheet.addRow(rowData);
    row.height = 24;

    row.eachCell((cell, colNumber) => {
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      };

      // Alignment & formatting: yyyy-mm-dd date format so Excel displays and preserves YYYY-MM-DD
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

  // Enable AutoFilter across all headers
  worksheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: rows.length + 1, column: columns.length },
  };

  // 8. Download Excel Buffer
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  const filename = `Employee_Salary_Slip_${salaryMonth}_${salaryYear}.xlsx`;
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    window.URL.revokeObjectURL(url);
  }, 1000);

  return {
    success: true,
    filename,
    count: rows.length,
    month: salaryMonth,
    year: salaryYear,
  };
};

export { uploadEmployeeSalaryExcelApi, uploadSalaryExcelApi } from '../../../../Api/hrms';
export default exportSalarySlipExcel;

