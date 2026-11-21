import { useMemo, useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getSalaryListApi } from '../../../../Api/hrms';
import { useAuth } from '../../../../hook/AuthContext';
import { formatDate } from '../../../utils/dateUtils';
import { FaDownload, FaUpload } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { Loader2, X, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import DepartmentSelect from '../../../utils/DepartmentSelect';
import { exportSalarySlipExcel } from './salarySlipExcel';
import SalaryExcelPreviewModal, { normalizeExcelRow } from './SalaryExcelPreviewModal';

const monthName = (m) => new Date(2000, m - 1, 1).toLocaleString('en-IN', { month: 'long' });

const money = (v) =>
  v == null
    ? '—'
    : new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
      }).format(v);

const num = (v) => (v == null ? '—' : Number(v));

// 1. Destructure ALL the props passed from the parent
function EmployeeSalarySlip({
  fromDate,
  toDate,
  companyId,
  branchIds,
  roleName,
  firstName,
  departmentIds,
  employeeId,
}) {
  const { user, globalSearch, refreshKey, selectedBranchIds, selectedDepartmentIds } = useAuth();

  // Fallbacks (optional): use context if props are undefined
  const _companyId = companyId || user?.CompanyId || user?.companyId;
  const _branchIds =
    branchIds ||
    selectedBranchIds ||
    (user?.BranchId != null ? String(user.BranchId) : null) ||
    (user?.branchId != null ? String(user.branchId) : null) ||
    '';
  const _departmentIds = departmentIds || selectedDepartmentIds || null;
  const _firstName = firstName || '';

  const isSuperAdmin =
    user?.RoleName?.toLowerCase() === 'super admin' || roleName?.toLowerCase() === 'super admin';

  // Do not send RoleName in payload if 'All Roles' or 'Super Admin'
  const effectiveRoleName = useMemo(() => {
    if (!roleName) return null;
    const lower = String(roleName).trim().toLowerCase();
    if (lower === '' || lower === 'all roles' || lower === 'all' || lower === 'super admin') {
      return null;
    }
    return roleName;
  }, [roleName]);

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Reset to page 1 whenever global search changes
  useEffect(() => {
    setPageNumber(1);
  }, [globalSearch]);

  // 2. Update the params to use the passed props & globalSearch from TopNav
  const params = useMemo(
    () => ({
      FromDate: fromDate,
      ToDate: toDate,
      CompanyId: _companyId,
      BranchIds: String(_branchIds ?? ''),
      DepartmentIds: _departmentIds || null,
      EmployeeId: employeeId,
      FirstName: (globalSearch && globalSearch.trim()) || _firstName || null,
      RoleName: effectiveRoleName,
      PageNumber: pageNumber,
      PageSize: pageSize,
    }),
    [
      fromDate,
      toDate,
      _companyId,
      _branchIds,
      _departmentIds,
      employeeId,
      globalSearch,
      _firstName,
      effectiveRoleName,
      pageNumber,
      pageSize,
    ]
  );

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['employee-salary-list', params, refreshKey],
    // 3. Prevent query if required params are missing
    queryFn: () => getSalaryListApi(params),
    enabled: !!_companyId && !!_branchIds && !!fromDate && !!toDate,
    staleTime: 1000 * 60,
    keepPreviousData: true,
  });

  // Re-fetch whenever refreshApp is called
  useEffect(() => {
    if (refetch) refetch();
  }, [refreshKey, refetch]);

  const salaryList = data?.data?.salaryList ?? [];
  const pagination = data?.data?.pagination ?? {};
  const totalRecords = pagination?.TotalRecords ?? salaryList.length;
  const totalPages = pagination?.TotalPages ?? 1;

  const [isExporting, setIsExporting] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [modalDepartmentIds, setModalDepartmentIds] = useState('');

  const executeExport = async (targetDeptIds) => {
    setIsExporting(true);
    try {
      const result = await exportSalarySlipExcel({
        companyId: _companyId,
        branchIds: _branchIds,
        departmentIds: targetDeptIds,
        roleName: effectiveRoleName,
        fromDate,
        toDate,
        employeeId,
        salaryList,
      });

      toast.success(
        `Successfully exported ${result.count} employee salary record${
          result.count !== 1 ? 's' : ''
        } to ${result.filename}!`
      );
      setIsExportModalOpen(false);
    } catch (err) {
      console.error('Export error:', err);
      toast.error(err.message || 'Failed to export employee salary data.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportButtonClick = () => {
    // If not super admin and no department selected in main filter, open modal to select department first
    if (!isSuperAdmin && !_departmentIds) {
      setModalDepartmentIds('');
      setIsExportModalOpen(true);
      return;
    }

    // Otherwise, export with current department filter (or all for Super Admin)
    executeExport(_departmentIds || null);
  };

  const handleModalExportSubmit = () => {
    if (!isSuperAdmin && !modalDepartmentIds) {
      toast.warning('Please select at least one department first.');
      return;
    }
    executeExport(modalDepartmentIds || null);
  };

  // Import Excel States & Ref
  const fileInputRef = useRef(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importPreviewRows, setImportPreviewRows] = useState([]);
  const [importFileName, setImportFileName] = useState('');
  const [isParsingExcel, setIsParsingExcel] = useState(false);

  const handleImportFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsingExcel(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        throw new Error('The selected Excel file has no worksheets.');
      }

      const worksheet = workbook.Sheets[firstSheetName];
      const rawRows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

      if (!rawRows || rawRows.length === 0) {
        throw new Error('The selected Excel file contains no data rows.');
      }

      const normalized = rawRows.map((r) => normalizeExcelRow(r));
      setImportPreviewRows(normalized);
      setImportFileName(file.name);
      setIsImportModalOpen(true);
      toast.info(`Loaded ${normalized.length} rows from "${file.name}" for preview.`);
    } catch (parseErr) {
      console.error('Error parsing Excel:', parseErr);
      toast.error(parseErr.message || 'Failed to read the selected Excel file.');
    } finally {
      setIsParsingExcel(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (isLoading) return <SkeletonView />;
  if (isError) {
    return (
      <div className="p-4 rounded-lg bg-red-50 text-red-700 border border-red-200">
        Error: {error?.message || 'Failed to load salary records.'}
        <button onClick={() => refetch()} className="ml-3 underline font-medium">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="w-full mt-2">
      {/* <EmployeeSalaryFilter/> */}
      {/* Header */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h2 className="text-md sm:text-md font-semibold textColor">Employee Salary Slip</h2>
          <p className="text-xs text-gray-500">
            {totalRecords} record{totalRecords !== 1 ? 's' : ''} found
          </p>
        </div>
        <div className="flex flex-row justify-start items-center gap-2">
          <button
            type="button"
            onClick={handleExportButtonClick}
            disabled={isExporting}
            className="py-2 px-4 addButton flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isExporting ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <FaDownload size={14} />
            )}
            <span>{isExporting ? 'Exporting...' : 'Export'}</span>
          </button>
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => {
                setModalDepartmentIds(_departmentIds || '');
                setIsExportModalOpen(true);
              }}
              disabled={isExporting}
              title="Select department(s) to export"
              className="h-[38px] px-2.5 flex items-center justify-center rounded-lg border border-gray-300 bg-white hover:bg-[#042e41]/5 hover:border-[#042e41] text-[#042e41] transition-colors cursor-pointer"
            >
              <FileSpreadsheet size={16} />
            </button>
          )}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isParsingExcel}
            className="py-2 px-4 addButton flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isParsingExcel ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <FaUpload size={14} />
            )}
            <span>{isParsingExcel ? 'Reading...' : 'Import'}</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportFileChange}
            accept=".xlsx, .xls"
            className="hidden"
          />
        </div>
      </div>

      {salaryList.length === 0 ? (
        <div className="text-center py-16 text-gray-500 border border-dashed rounded-xl">
          No salary records found for the selected period.
        </div>
      ) : (
        <>
          {/* ============ MOBILE / CARD VIEW (< md) ============ */}
          <div className="grid gap-3 md:hidden">
            {salaryList.map((row) => (
              <div
                key={row.SalaryId}
                className="rounded-xl border border-gray-200 bg-white shadow-sm p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-gray-800">{row.EmployeeName}</p>
                    <p className="text-xs text-gray-500">
                      {row.EmployeeCode} · {monthName(row.SalaryMonth)} {row.SalaryYear}
                    </p>
                    <p className="text-[11px] text-gray-400">
                      {row.RoleName || 'No Role'} · {row.EmploymentStatus}
                    </p>
                  </div>
                  <StatusBadge status={row.PaymentStatus} />
                </div>

                {/* Allowances */}
                <Section title="Allowances">
                  <Row label="Basic Salary" value={money(row.BasicSalary)} />
                  <Row label="HRA" value={money(row.HRA)} />
                  <Row label="DA" value={money(row.DA)} />
                  <Row label="TA" value={money(row.TA)} />
                  <Row label="Conveyance" value={money(row.ConveyanceAllowance)} />
                  <Row label="Medical" value={money(row.MedicalAllowance)} />
                  <Row label="Special" value={money(row.SpecialAllowance)} />
                  <Row label="Other" value={money(row.OtherAllowance)} />
                  <Row label="Gross Salary" value={money(row.GrossSalary)} highlight />
                </Section>

                {/* Deductions */}
                <Section title="Deductions">
                  <Row label="PF (Employee)" value={money(row.PFEmployee)} />
                  <Row label="ESIC (Employee)" value={money(row.ESICEmployee)} />
                  <Row label="Professional Tax" value={money(row.ProfessionalTax)} />
                  <Row label="TDS" value={money(row.TDS)} />
                  <Row label="Other Deduction" value={money(row.OtherDeduction)} />
                  <Row label="Total Deduction" value={money(row.TotalDeduction)} highlight />
                </Section>

                {/* Days */}
                <Section title="Attendance">
                  <Row label="Working Days" value={num(row.WorkingDays)} />
                  <Row label="Present" value={num(row.PresentDays)} />
                  <Row label="Paid Leave" value={num(row.PaidLeaveDays)} />
                  <Row label="Unpaid Leave" value={num(row.UnpaidLeaveDays)} />
                  <Row label="Absent" value={num(row.AbsentDays)} />
                  <Row label="Payable Days" value={num(row.PayableDays)} highlight />
                </Section>

                {/* Net */}
                <div className="mt-3 p-3 rounded-lg bg-emerald-50 flex items-center justify-between">
                  <span className="text-sm font-medium text-emerald-800">Net Salary</span>
                  <span className="text-lg font-bold text-emerald-700">{money(row.NetSalary)}</span>
                </div>

                {/* Employment / Meta */}
                <Section title="Employee Info">
                  <Row label="Employee ID" value={row.EmployeeId} />
                  <Row label="User ID" value={row.UserId} />
                  <Row label="Company ID" value={row.CompanyId} />
                  <Row label="Branch ID" value={row.BranchId} />
                  <Row label="Department ID" value={row.DepartmentId} />
                  <Row label="Designation ID" value={row.DesignationId} />
                  <Row label="Role" value={row.RoleName || '—'} />
                  <Row label="Joining Date" value={formatDate(row.JoiningDate)} />
                  <Row label="Status" value={row.EmploymentStatus} />
                  <Row label="Active" value={row.IsActive ? 'Yes' : 'No'} />
                </Section>

                {/* Dates */}
                <div className="mt-3 pt-3 border-t text-xs text-gray-500 space-y-1">
                  <div className="flex justify-between">
                    <span>Period Start</span>
                    <span>{formatDate(row.SalaryPeriodStart)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Period End</span>
                    <span>{formatDate(row.SalaryPeriodEnd)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Generated</span>
                    <span>{formatDate(row.GeneratedDate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Payment Date</span>
                    <span>{formatDate(row.PaymentDate)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ============ DESKTOP TABLE VIEW (>= md) ============ */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 uppercase text-[11px] tracking-wider">
                <tr>
                  {[
                    'Emp ID',
                    'Name',
                    'Code',
                    'Month',
                    'Role',
                    'Basic',
                    'HRA',
                    'DA',
                    'TA',
                    'Convey.',
                    'Medical',
                    'Special',
                    'Other',
                    'Gross',
                    'PF',
                    'ESIC',
                    'Prof. Tax',
                    'TDS',
                    'Other Ded.',
                    'Total Ded.',
                    'Net Salary',
                    'Work',
                    'Present',
                    'Paid Lv',
                    'Unpaid Lv',
                    'Absent',
                    'Payable',
                    'Status',
                    'Pay Date',
                    'Joined',
                    'Emp Status',
                  ].map((h) => (
                    <th key={h} className="px-3 py-3 text-left font-semibold whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {salaryList.map((row) => (
                  <tr key={row.SalaryId} className="hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-3 text-gray-700">{row.EmployeeId}</td>
                    <td className="px-3 py-3 font-medium text-gray-800 whitespace-nowrap">
                      {row.EmployeeName}
                    </td>
                    <td className="px-3 py-3 text-gray-600">{row.EmployeeCode}</td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">
                      {monthName(row.SalaryMonth)} {row.SalaryYear}
                    </td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">
                      {row.RoleName || '—'}
                    </td>
                    <td className="px-3 py-3 text-gray-700 text-right">{money(row.BasicSalary)}</td>
                    <td className="px-3 py-3 text-gray-700 text-right">{money(row.HRA)}</td>
                    <td className="px-3 py-3 text-gray-700 text-right">{money(row.DA)}</td>
                    <td className="px-3 py-3 text-gray-700 text-right">{money(row.TA)}</td>
                    <td className="px-3 py-3 text-gray-700 text-right">
                      {money(row.ConveyanceAllowance)}
                    </td>
                    <td className="px-3 py-3 text-gray-700 text-right">
                      {money(row.MedicalAllowance)}
                    </td>
                    <td className="px-3 py-3 text-gray-700 text-right">
                      {money(row.SpecialAllowance)}
                    </td>
                    <td className="px-3 py-3 text-gray-700 text-right">
                      {money(row.OtherAllowance)}
                    </td>
                    <td className="px-3 py-3 text-gray-700 text-right font-semibold">
                      {money(row.GrossSalary)}
                    </td>
                    <td className="px-3 py-3 text-gray-700 text-right">{money(row.PFEmployee)}</td>
                    <td className="px-3 py-3 text-gray-700 text-right">
                      {money(row.ESICEmployee)}
                    </td>
                    <td className="px-3 py-3 text-gray-700 text-right">
                      {money(row.ProfessionalTax)}
                    </td>
                    <td className="px-3 py-3 text-gray-700 text-right">{money(row.TDS)}</td>
                    <td className="px-3 py-3 text-gray-700 text-right">
                      {money(row.OtherDeduction)}
                    </td>
                    <td className="px-3 py-3 text-gray-700 text-right font-semibold">
                      {money(row.TotalDeduction)}
                    </td>
                    <td className="px-3 py-3 font-semibold text-emerald-700 text-right whitespace-nowrap">
                      {money(row.NetSalary)}
                    </td>
                    <td className="px-3 py-3 text-gray-700 text-right">{num(row.WorkingDays)}</td>
                    <td className="px-3 py-3 text-gray-700 text-right">{num(row.PresentDays)}</td>
                    <td className="px-3 py-3 text-gray-700 text-right">{num(row.PaidLeaveDays)}</td>
                    <td className="px-3 py-3 text-gray-700 text-right">
                      {num(row.UnpaidLeaveDays)}
                    </td>
                    <td className="px-3 py-3 text-gray-700 text-right">{num(row.AbsentDays)}</td>
                    <td className="px-3 py-3 text-gray-700 text-right">{num(row.PayableDays)}</td>
                    <td className="px-3 py-3">
                      <StatusBadge status={row.PaymentStatus} />
                    </td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">
                      {formatDate(row.PaymentDate)}
                    </td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">
                      {formatDate(row.JoiningDate)}
                    </td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">
                      {row.EmploymentStatus}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ============ PAGINATION ============ */}
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPageNumber(1);
                }}
                className="border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {[5, 10, 25, 50].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                disabled={pageNumber <= 1}
                className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white
                           hover:bg-gray-50 disabled:opacity-50"
              >
                Prev
              </button>
              <span className="text-gray-700">
                Page <strong>{pageNumber}</strong> of <strong>{totalPages}</strong>
              </span>
              <button
                onClick={() => setPageNumber((p) => Math.min(totalPages, p + 1))}
                disabled={pageNumber >= totalPages}
                className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white
                           hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {/* Standalone Export Department Picker Modal Dialog */}
      {isExportModalOpen && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          onClick={() => !isExporting && setIsExportModalOpen(false)}
        >
          <div
            className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-gray-100 bg-slate-50 rounded-t-2xl">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#042e41]/10 text-[#042e41]">
                  <FileSpreadsheet size={20} />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#042e41]">
                    Export Salary Slip Excel
                  </h3>
                  <p className="text-xs text-gray-500">
                    Select department(s) to download employees with dynamic salary structure
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isExporting && setIsExportModalOpen(false)}
                disabled={isExporting}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 bg-white">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">
                  Department(s) <span className="text-red-500">*</span>
                </label>
                <DepartmentSelect
                  isMulti={true}
                  branchId={_branchIds}
                  companyId={_companyId}
                  value={modalDepartmentIds}
                  onChange={(ids) => setModalDepartmentIds(ids)}
                  placeholder="Select department(s) to export..."
                  menuPortalZIndex={9999999}
                />
                <p className="text-xs text-gray-400 mt-0.5">
                  Employees belonging to selected department(s) will be included in the Excel sheet.
                </p>
              </div>

              {(fromDate || toDate) && (
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-100 text-xs text-gray-600 flex items-center justify-between">
                  <span className="font-medium text-[#042e41]">Salary Period:</span>
                  <span className="font-mono text-gray-700">
                    {fromDate || '—'} to {toDate || '—'}
                  </span>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-100 flex items-center justify-end gap-2 bg-gray-50">
              <button
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                disabled={isExporting}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleModalExportSubmit}
                disabled={isExporting}
                className="px-4 py-2 text-sm font-medium text-white bg-[#042e41] rounded-lg hover:bg-[#042e41]/90 transition-colors shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isExporting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Exporting...</span>
                  </>
                ) : (
                  <>
                    <FaDownload size={13} />
                    <span>Download Excel</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Standalone Import Excel Preview & Edit Modal (95% width, 95vh height, overflow-y-auto) */}
      <SalaryExcelPreviewModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        initialRows={importPreviewRows}
        fileName={importFileName}
        onUploadSuccess={() => {
          refetch();
        }}
        onFileReselect={() => {
          fileInputRef.current?.click();
        }}
      />
    </div>
  );
}

/* ---------- small helpers ---------- */

function Section({ title, children }) {
  return (
    <div className="mt-3">
      <p className="text-[11px] uppercase tracking-wide text-gray-400 font-semibold mb-1">
        {title}
      </p>
      <div className="grid grid-cols-2 gap-y-1 text-sm">{children}</div>
    </div>
  );
}

function Row({ label, value, highlight }) {
  return (
    <>
      <span className="text-gray-500">{label}</span>
      <span
        className={
          highlight ? 'text-right font-semibold text-emerald-700' : 'text-right text-gray-800'
        }
      >
        {value}
      </span>
    </>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Paid: 'bg-emerald-100 text-emerald-700',
    Pending: 'bg-amber-100 text-amber-700',
    Failed: 'bg-red-100 text-red-700',
  };
  const cls = styles[status] || 'bg-gray-100 text-gray-700';
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${cls}`}
    >
      {status || '—'}
    </span>
  );
}

function SkeletonView() {
  return (
    <div className="w-full px-3 sm:px-4 lg:px-6 py-4 animate-pulse">
      <div className="h-7 w-56 bg-gray-200 rounded mb-4" />
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-20 md:h-12 bg-gray-100 rounded-lg" />
        ))}
      </div>
    </div>
  );
}

export default EmployeeSalarySlip;
