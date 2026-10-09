import { CalendarDays, ChevronDown, Info, Search } from 'lucide-react';

import { useEffect, useState } from 'react';
import { getAllEmployeeListApi } from '../../../../Api/hrms';

const InputField = ({ label, required = false, children, className = '' }) => {
  return (
    <div className={className}>
      <label className="mb-1 block text-[11px] font-medium text-slate-700">
        {label}

        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      {children}
    </div>
  );
};


const SelectField = ({
  value,
  options,
  name,
  onChange,
  className = '',
  disabled = false,
}) => {
  return (
    <div className="relative">
      <select
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
         className={`inputBox w-full appearance-none px-3 pr-9 ${className} ${
    disabled
      ? 'cursor-not-allowed bg-slate-100'
      : 'cursor-pointer'
  }`}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
    </div>
  );
};


const DateField = ({ value, name, onChange }) => {
  return (
    <div className="relative">
      <input
        type="date"
        name={name}
        value={value}
        onChange={onChange}
        className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
      />

      <CalendarDays className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
    </div>
  );
};

const AdvanceRequestDetails = ({   onFormDataChange,advanceRequest,selectedEmployee, }) => {

  // ================= EMPLOYEE LIST STATE =================
  const [employees, setEmployees] = useState([]);

  // ================= EMPLOYEE DETAILS STATE =================
  const [employee, setEmployee] = useState({
    employeeId: '',
    employeeCode: '',
    employeeName: '',
    departmentId: '',
    departmentName: '',
    designationId: '',
    designationName: '',
  });

  // ================= FORM DATA STATE =================
  const [formData, setFormData] = useState({
    advanceRequestId: 0,
    employeeId: '',
    advanceType: '',
    requestDate: '2026-09-26',
    requiredByDate: '2026-09-30',
    requestedAmount: '50000',
    maximumEligibleAmount: '80000',
    numberOfInstallments: '12',
    repaymentMethod: 'Salary Deduction',
    deductionStartMonth: 'Oct 2026',
    reason: '',
  });

  // ================= GET ALL EMPLOYEES =================
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await getAllEmployeeListApi({
          companyId: 5,
          branchId: 1,
        });

        if (response?.status === 1 && Array.isArray(response?.data)) {
          setEmployees(response.data);
        }
      } catch (error) {
        console.error('All Employee List API Error:', error);
      }
    };

    fetchEmployees();
  }, []);



useEffect(() => {
  if (!advanceRequest) return;

  const updatedData = {
    advanceRequestId: advanceRequest.AdvanceRequestId,
    employeeId: advanceRequest.EmployeeId,
    advanceType: advanceRequest.AdvanceType || "",
    requestDate: advanceRequest.RequestDate
      ? advanceRequest.RequestDate.split("T")[0]
      : "",
    requiredByDate: advanceRequest.RequiredByDate
      ? advanceRequest.RequiredByDate.split("T")[0]
      : "",
    requestedAmount: advanceRequest.RequestedAmount ?? "",
    maximumEligibleAmount:
      advanceRequest.MaximumEligibleAmount ?? "",
    numberOfInstallments:
      advanceRequest.NumberOfInstallments ?? "",
    repaymentMethod: advanceRequest.RepaymentMethod || "",
    deductionStartMonth: advanceRequest.DeductionStartMonth
      ? new Date(advanceRequest.DeductionStartMonth).toLocaleString(
          "en-US",
          {
            month: "short",
            year: "numeric",
          }
        )
      : "",
    reason: advanceRequest.Reason || "",
  };

  setFormData(updatedData);
  onFormDataChange(updatedData);


const employeeDetails = employees.find(
  (item) => item.EmployeeId === advanceRequest.EmployeeId
);

if (employeeDetails) {
  setEmployee({
    employeeId: employeeDetails.EmployeeId,
    employeeCode: employeeDetails.EmployeeCode,
    employeeName: employeeDetails.EmployeeName,
    departmentId: employeeDetails.DepartmentId,
    departmentName: employeeDetails.DepartmentName,
    designationId: employeeDetails.DesignationId,
    designationName: employeeDetails.DesignationName,
  });
}

}, [advanceRequest, selectedEmployee, employees]);


  // ================= COMMON FORM CHANGE =================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updatedData = {
        ...prev,
        [name]: value,
      };

      onFormDataChange(updatedData);

      return updatedData;
    });
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-slate-200 bg-[#042e41]/5 px-3 py-2.5">
        <h2 className="text-sm font-bold text-[#042e41]">Advance Request Details</h2>
      </div>

      <div className="p-3">
        {/* ================= BASIC DETAILS ================= */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Employee ID */}
          <InputField label="Employee ID" required>
            <div className="relative">
              <select
                value={employee.employeeCode}
                disabled={Boolean(advanceRequest)}
                onChange={(e) => {
                  const selectedEmployee = employees.find(
                    (item) => item.EmployeeCode === e.target.value
                  );

                  if (selectedEmployee) {
                    setEmployee({
                      employeeId: selectedEmployee.EmployeeId,
                      employeeCode: selectedEmployee.EmployeeCode,
                      employeeName: selectedEmployee.EmployeeName,
                      departmentId: selectedEmployee.DepartmentId,
                      departmentName: selectedEmployee.DepartmentName,
                      designationId: selectedEmployee.DesignationId,
                      designationName: selectedEmployee.DesignationName,
                    });

                    // Save selected employee ID for POST payload
                    setFormData((prev) => {
                      const updatedData = {
                        ...prev,
                        employeeId: selectedEmployee.EmployeeId,
                      };

                      onFormDataChange(updatedData);

                      return updatedData;
                    });
                  }
                }}
                className="inputBox h-9 w-full appearance-none rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]
                disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
              >
                <option value="">Select Employee ID</option>

                {employees.map((item) => (
                  <option key={item.EmployeeId} value={item.EmployeeCode}>
                    {item.EmployeeCode}-{item.EmployeeName}
                  </option>
                ))}
              </select>

              <Search className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </InputField>

          {/* Employee Name */}
          <InputField label="Employee Name" required>
            <input
              type="text"
              value={employee.employeeName}
              readOnly
              className="inputBox h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 text-xs text-slate-600 outline-none"
            />
          </InputField>

          {/* Department */}
          <InputField label="Department" required>
            <input
              type="text"
              value={employee.departmentName}
              readOnly
              className="inputBox h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 text-xs text-slate-600 outline-none"
            />
          </InputField>

          {/* Designation */}
          <InputField label="Designation">
            <input
              type="text"
              value={employee.designationName}
              readOnly
              className="inputBox h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 text-xs text-slate-600 outline-none"
            />
          </InputField>

          {/* Advance Type */}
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

          {/* Requested Amount */}
          <InputField label="Requested Amount (₹)" required>
            <input
              type="number"
              name="requestedAmount"
              value={formData.requestedAmount}
              onChange={handleChange}
              className="inputBox h-9 w-full rounded-md border border-slate-300 px-2.5 text-xs outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />
          </InputField>

          {/* Maximum Eligible Amount */}
          <InputField label="Maximum Eligible Amount (₹)">
            <div className="relative">
              <input
                type="text"
                value={formData.maximumEligibleAmount}
                readOnly
                className="inputBox h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 pr-8 text-xs text-slate-600 outline-none"
              />

              <Info className="absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </InputField>

          {/* Installments */}
          <InputField label="Number of Installments" required>
            <SelectField
              name="numberOfInstallments"
              value={formData.numberOfInstallments}
              onChange={handleChange}
              options={['3', '6', '9', '12', '18', '24']

              }
            />
          </InputField>

          {/* Request Date */}
          <InputField label="Request Date" required>
            <DateField name="requestDate" value={formData.requestDate} onChange={handleChange} />
          </InputField>

          {/* Required By Date */}
          <InputField label="Required By Date" required>
            <DateField
              name="requiredByDate"
              value={formData.requiredByDate}
              onChange={handleChange}
            />
          </InputField>

          {/* Repayment Method */}
          <InputField label="Repayment Method" required>
            <SelectField
              name="repaymentMethod"
              value={formData.repaymentMethod}
              onChange={handleChange}
              options={['Salary Deduction', 'Bank Transfer', 'Cash']}
            />
          </InputField>

          {/* Deduction Start Month */}
          <InputField label="Deduction Start Month" required>
            <SelectField
              name="deductionStartMonth"
              value={formData.deductionStartMonth}
              onChange={handleChange}
              options={['Oct 2026', 'Nov 2026', 'Dec 2026', 'Jan 2027']}
            
            />
          </InputField>
        </div>

        {/* ================= REASON ================= */}
        <div className="mt-3">
          <InputField label="Reason for Advance" required>
            <textarea
              name="reason"
              rows={3}
              value={formData.reason}
              onChange={handleChange}
              placeholder="Please enter reason for requesting advance..."
              className="inputBox w-full resize-none rounded-md border border-slate-300 px-2.5 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />
          </InputField>
        </div>
      </div>
    </section>
  );
};

export default AdvanceRequestDetails;
