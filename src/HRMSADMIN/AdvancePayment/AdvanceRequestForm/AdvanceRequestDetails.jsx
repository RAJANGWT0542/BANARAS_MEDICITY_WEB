import { CalendarDays, ChevronDown, Info, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getAllEmployeeListApi } from '../../../../Api/hrms';
import { useAuth } from '../../../../hook/AuthContext';

/* ================================================================
   Helpers
   ================================================================ */
const getTodayISO = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const toISODate = (dateStr) => {
  if (!dateStr) return '';
  // Handles "2026-10-13T00:00:00" → "2026-10-13"
  if (typeof dateStr === 'string' && dateStr.includes('T')) {
    return dateStr.split('T')[0];
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatINR = (n) => {
  if (n == null || n === '') return '—';
  return Number(n).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
};

/* ---------- Shared input classes (single source of truth) ---------- */
const INPUT_CLASS =
  'h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-700 outline-none transition focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]';

const INPUT_READONLY_CLASS =
  'h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 text-sm text-slate-600 outline-none cursor-not-allowed';

const INPUT_SELECT_CLASS =
  'h-9 w-full appearance-none rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-sm text-slate-700 outline-none transition focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41] cursor-pointer disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed';

/* ================================================================
   Atomic form components
   ================================================================ */
const InputField = ({ label, required = false, children, className = '', hint }) => (
  <div className={className}>
    <label className="mb-1 block text-[11px] font-medium text-slate-700">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
    {children}
    {hint && <span className="mt-1 block text-[11px] text-gray-500">{hint}</span>}
  </div>
);

const SelectField = ({ value, options, name, onChange, disabled = false }) => (
  <div className="relative">
    <select
      name={name}
      value={value ?? ''}
      onChange={onChange}
      disabled={disabled}
      className={INPUT_SELECT_CLASS}
    >
      {options.map((option, idx) => (
        <option key={`${option}-${idx}`} value={option}>
          {option || 'Select…'}
        </option>
      ))}
    </select>
    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
  </div>
);

const DateField = ({ value, name, onChange, disabled = false }) => (
  <div className="relative">
    <input
      type="date"
      name={name}
      value={value || ''}
      onChange={onChange}
      disabled={disabled}
      className={`${INPUT_CLASS} pr-8 ${disabled ? 'bg-slate-100 cursor-not-allowed' : ''}`}
    />
    <CalendarDays className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
  </div>
);

const ReadOnlyInput = ({ value, className = '' }) => (
  <input type="text" value={value || ''} readOnly className={`${INPUT_READONLY_CLASS} ${className}`} />
);

/* ================================================================
   Main component
   ================================================================ */
const AdvanceRequestDetails = ({
  onFormDataChange,
  advanceRequest,
  selectedEmployee,
  eligbiltyData,
}) => {
  const { user, selectedDepartmentIds, assignedDepartmentIds } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const isAdmin = String(user?.RoleName || '').trim().toLowerCase() === 'admin';
  const effectiveDepartmentIds =
    selectedDepartmentIds || (isAdmin ? assignedDepartmentIds : null) || null;

  const [employees, setEmployees] = useState([]);

  const [employee, setEmployee] = useState({
    employeeId: '',
    employeeCode: '',
    employeeName: '',
    departmentId: '',
    departmentName: '',
    designationId: '',
    designationName: '',
  });

  const [formData, setFormData] = useState({
    advanceRequestId: 0,
    employeeId: '',
    advanceType: '',
    requestDate: getTodayISO(),
    requiredByDate: '',
    requestedAmount: '',
    maximumEligibleAmount: eligbiltyData?.availableLimit ?? '',
    numberOfInstallments: '',
    repaymentMethod: '',
    deductionStartMonth: '',
    reason: '',
  });

  const isEditMode = Boolean(advanceRequest);
  const maxAmount = Number(eligbiltyData?.availableLimit) || 0;

  /* ---------- Fetch employees ---------- */
  useEffect(() => {
    if (!companyId || !branchId) return;

    let cancelled = false;

    const fetchEmployees = async () => {
      try {
        const response = await getAllEmployeeListApi({
          companyId,
          branchId,
          departmentIds: effectiveDepartmentIds,
          roleName: user?.RoleName || null,
        });
        if (!cancelled && response?.status === 1 && Array.isArray(response?.data)) {
          setEmployees(response.data);
        }
      } catch (error) {
        console.error('All Employee List API Error:', error);
      }
    };

    fetchEmployees();
    return () => {
      cancelled = true;
    };
  }, [companyId, branchId, effectiveDepartmentIds]);

  /* ---------- Sync max eligible amount when data arrives ---------- */
  useEffect(() => {
    if (eligbiltyData?.availableLimit == null) return;
    setFormData((prev) => {
      if (prev.maximumEligibleAmount === eligbiltyData.availableLimit) return prev;
      const updated = {
        ...prev,
        maximumEligibleAmount: eligbiltyData.availableLimit,
      };
      onFormDataChange?.(updated);
      return updated;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eligbiltyData?.availableLimit]);

  /* ---------- Hydrate form when editing ---------- */
  useEffect(() => {
    if (!advanceRequest) return;

    const updatedData = {
      advanceRequestId: advanceRequest.AdvanceRequestId,
      employeeId: advanceRequest.EmployeeId,
      advanceType: advanceRequest.AdvanceType || '',
      requestDate: toISODate(advanceRequest.RequestDate) || getTodayISO(),
      requiredByDate: toISODate(advanceRequest.RequiredByDate),
      requestedAmount: advanceRequest.RequestedAmount ?? '',
      maximumEligibleAmount: eligbiltyData?.availableLimit ?? '',
      numberOfInstallments: advanceRequest.NumberOfInstallments ?? '',
      repaymentMethod: advanceRequest.RepaymentMethod || '',
      deductionStartMonth: advanceRequest.DeductionStartMonth
        ? new Date(advanceRequest.DeductionStartMonth).toLocaleString('en-US', {
            month: 'short',
            year: 'numeric',
          })
        : '',
      reason: advanceRequest.Reason || '',
    };

    setFormData(updatedData);
    onFormDataChange?.(updatedData);

    // Wait until employees are loaded before resolving employee details
    if (employees.length > 0) {
      const emp = employees.find((item) => item.EmployeeId === advanceRequest.EmployeeId);
      if (emp) {
        setEmployee({
          employeeId: emp.EmployeeId,
          employeeCode: emp.EmployeeCode,
          employeeName: emp.EmployeeName,
          departmentId: emp.DepartmentId,
          departmentName: emp.DepartmentName,
          designationId: emp.DesignationId,
          designationName: emp.DesignationName,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [advanceRequest, employees]);

  /* ---------- Hydrate from externally selected employee ---------- */
  useEffect(() => {
    if (!selectedEmployee || advanceRequest) return;
    setEmployee({
      employeeId: selectedEmployee.EmployeeId,
      employeeCode: selectedEmployee.EmployeeCode,
      employeeName: selectedEmployee.EmployeeName,
      departmentId: selectedEmployee.DepartmentId,
      departmentName: selectedEmployee.DepartmentName,
      designationId: selectedEmployee.DesignationId,
      designationName: selectedEmployee.DesignationName,
    });
    setFormData((prev) => {
      const updated = { ...prev, employeeId: selectedEmployee.EmployeeId };
      onFormDataChange?.(updated);
      return updated;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEmployee]);

  /* ---------- Common change handler ---------- */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      onFormDataChange?.(updated);
      return updated;
    });
  };

  /* ---------- Employee dropdown change ---------- */
  const handleEmployeeChange = (e) => {
    const code = e.target.value;
    const emp = employees.find((item) => item.EmployeeCode === code);
    if (!emp) {
      setEmployee({
        employeeId: '',
        employeeCode: '',
        employeeName: '',
        departmentId: '',
        departmentName: '',
        designationId: '',
        designationName: '',
      });
      return;
    }

    setEmployee({
      employeeId: emp.EmployeeId,
      employeeCode: emp.EmployeeCode,
      employeeName: emp.EmployeeName,
      departmentId: emp.DepartmentId,
      departmentName: emp.DepartmentName,
      designationId: emp.DesignationId,
      designationName: emp.DesignationName,
    });

    setFormData((prev) => {
      const updated = { ...prev, employeeId: emp.EmployeeId };
      onFormDataChange?.(updated);
      return updated;
    });
  };

  /* ---------- Amount clamp ---------- */
  const handleAmountChange = (e) => {
    const raw = e.target.value;

    if (raw === '') {
      handleChange({ target: { name: 'requestedAmount', value: '' } });
      return;
    }

    const numeric = Number(raw);
    if (Number.isNaN(numeric)) return;

    // Clamp silently to max
    if (maxAmount > 0 && numeric > maxAmount) {
      handleChange({
        target: { name: 'requestedAmount', value: String(maxAmount) },
      });
      return;
    }

    handleChange(e);
  };

  /* ---------- Employee dropdown options (memoized) ---------- */
  const employeeOptions = useMemo(
    () =>
      employees.map((item) => ({
        id: item.EmployeeId,
        code: item.EmployeeCode,
        label: `${item.EmployeeCode} - ${item.EmployeeName}`,
      })),
    [employees]
  );

  /* ================================================================ */
  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-slate-200 bg-[#042e41]/5 px-3 py-2.5">
        <h2 className="text-sm font-bold text-[#042e41]">Advance Request Details</h2>
      </div>

      <div className="space-y-5 p-3">
        {/* ================= SECTION 1: EMPLOYEE INFO ================= */}
        <div>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Employee Information
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Employee ID */}
            <InputField label="Employee ID" required>
              <div className="relative">
                <select
                  value={employee.employeeCode}
                  disabled={isEditMode}
                  onChange={handleEmployeeChange}
                  className={INPUT_SELECT_CLASS}
                >
                  <option value="">Select Employee</option>
                  {employeeOptions.map((opt) => (
                    <option key={opt.id} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <Search className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              </div>
            </InputField>

            <InputField label="Employee Name" required>
              <ReadOnlyInput value={employee.employeeName} />
            </InputField>

            <InputField label="Department" required>
              <ReadOnlyInput value={employee.departmentName} />
            </InputField>

            <InputField label="Designation">
              <ReadOnlyInput value={employee.designationName} />
            </InputField>
          </div>
        </div>

        {/* ================= SECTION 2: ADVANCE INFO ================= */}
        <div>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Advance Information
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <InputField label="Advance Type" required>
              <SelectField
                name="advanceType"
                value={formData.advanceType}
                onChange={handleChange}
                options={[
                  '',
                  'Medical Advance',
                  'Education Advance',
                  'Personal Advance',
                  'Marriage Advance',
                  'Home Loan Advance',
                  'Others',
                ]}
              />
            </InputField>

            <InputField
              label="Requested Amount (₹)"
              required
              hint={maxAmount > 0 ? `Max allowed: ₹${formatINR(maxAmount)}` : undefined}
            >
              <input
                type="number"
                name="requestedAmount"
                value={formData.requestedAmount}
                onChange={handleAmountChange}
                min={0}
                max={maxAmount || undefined}
                onKeyDown={(e) => {
                  if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
                }}
                onWheel={(e) => e.currentTarget.blur()}
                placeholder="Enter amount"
                className={INPUT_CLASS}
              />
            </InputField>

            <InputField label="Maximum Eligible Amount (₹)">
              <div className="relative">
                <ReadOnlyInput value={formatINR(eligbiltyData?.availableLimit)} className="pr-8" />
                <Info className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              </div>
            </InputField>

            <InputField label="Number of Installments" required>
              <SelectField
                name="numberOfInstallments"
                value={formData.numberOfInstallments}
                onChange={handleChange}
                options={['', '3', '6', '9', '12', '18', '24']}
              />
            </InputField>
          </div>
        </div>

        {/* ================= SECTION 3: SCHEDULE ================= */}
        <div>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Schedule & Repayment
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <InputField label="Request Date" required>
              <DateField name="requestDate" value={formData.requestDate} onChange={handleChange} />
            </InputField>

            <InputField label="Required By Date" required>
              <DateField
                name="requiredByDate"
                value={formData.requiredByDate}
                onChange={handleChange}
              />
            </InputField>

            <InputField label="Repayment Method" required>
              <SelectField
                name="repaymentMethod"
                value={formData.repaymentMethod}
                onChange={handleChange}
                options={['', 'Salary Deduction', 'Bank Transfer', 'Cash']}
              />
            </InputField>

            <InputField label="Deduction Start Month" required>
              <SelectField
                name="deductionStartMonth"
                value={formData.deductionStartMonth}
                onChange={handleChange}
                options={['', 'Oct 2026', 'Nov 2026', 'Dec 2026', 'Jan 2027']}
              />
            </InputField>
          </div>
        </div>

        {/* ================= SECTION 4: REASON ================= */}
        <div>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Justification
          </h3>
          <InputField label="Reason for Advance" required>
            <textarea
              name="reason"
              rows={3}
              value={formData.reason}
              onChange={handleChange}
              placeholder="Please enter reason for requesting advance..."
              className="w-full resize-none rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />
          </InputField>
        </div>
      </div>
    </section>
  );
};

export default AdvanceRequestDetails;