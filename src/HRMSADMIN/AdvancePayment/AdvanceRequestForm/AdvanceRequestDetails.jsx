import {
  CalendarDays,
  ChevronDown,
  Info,
  Search,
} from "lucide-react";

const InputField = ({
  label,
  required = false,
  children,
  className = "",
}) => {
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

const SelectField = ({ value, options }) => {
  return (
    <div className="relative">
      <select
        defaultValue={value}
        className="h-9 w-full appearance-none rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none transition focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
    </div>
  );
};

const DateField = ({ value }) => {
  return (
    <div className="relative">
      <input
        type="date"
        defaultValue={value}
        className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
      />

      <CalendarDays className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
    </div>
  );
};

const AdvanceRequestDetails = () => {
  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-slate-200 bg-[#042e41]/5 px-3 py-2.5">
        <h2 className="text-sm font-bold text-[#042e41]">
          Advance Request Details
        </h2>
      </div>

      <div className="p-3">
        {/* ================= BASIC DETAILS ================= */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Employee ID */}
          <InputField label="Employee ID" required>
            <div className="relative">
              <input
                type="text"
                defaultValue="EMP00123"
                className="h-9 w-full rounded-md border border-slate-300 px-2.5 pr-8 text-xs outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
              />

              <Search className="absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </InputField>

          {/* Employee Name */}
          <InputField label="Employee Name" required>
            <input
              type="text"
              defaultValue="Rahul Kumar"
              readOnly
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 text-xs text-slate-600 outline-none"
            />
          </InputField>

          {/* Department */}
          <InputField label="Department" required>
            <SelectField
              value="IT Department"
              options={[
                "IT Department",
                "HR",
                "Accounts",
                "Nursing",
                "Pharmacy",
              ]}
            />
          </InputField>

          {/* Designation */}
          <InputField label="Designation">
            <SelectField
              value="Software Developer"
              options={[
                "Software Developer",
                "Senior Software Developer",
                "HR Executive",
                "Accountant",
                "Manager",
              ]}
            />
          </InputField>

          {/* Advance Type */}
          <InputField label="Advance Type" required>
            <SelectField
              value="Select Advance Type"
              options={[
                "Select Advance Type",
                "Medical Advance",
                "Education Advance",
                "Personal Advance",
                "Marriage Advance",
                "Home Loan Advance",
                "Others",
              ]}
            />
          </InputField>

          {/* Requested Amount */}
          <InputField label="Requested Amount (₹)" required>
            <input
              type="number"
              defaultValue="50000"
              className="h-9 w-full rounded-md border border-slate-300 px-2.5 text-xs outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />
          </InputField>

          {/* Maximum Eligible Amount */}
          <InputField label="Maximum Eligible Amount (₹)">
            <div className="relative">
              <input
                type="text"
                defaultValue="80,000"
                readOnly
                className="h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 pr-8 text-xs text-slate-600 outline-none"
              />

              <Info className="absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </InputField>

          {/* Installments */}
          <InputField label="Number of Installments" required>
            <SelectField
              value="12"
              options={["3", "6", "9", "12", "18", "24"]}
            />
          </InputField>

          {/* Request Date */}
          <InputField label="Request Date" required>
            <DateField value="2026-09-26" />
          </InputField>

          {/* Required By Date */}
          <InputField label="Required By Date" required>
            <DateField value="2026-09-30" />
          </InputField>

          {/* Repayment Method */}
          <InputField label="Repayment Method" required>
            <SelectField
              value="Salary Deduction"
              options={[
                "Salary Deduction",
                "Bank Transfer",
                "Cash",
              ]}
            />
          </InputField>

          {/* Deduction Start Month */}
          <InputField label="Deduction Start Month" required>
            <SelectField
              value="Oct 2026"
              options={[
                "Oct 2026",
                "Nov 2026",
                "Dec 2026",
                "Jan 2027",
              ]}
            />
          </InputField>
        </div>

        {/* ================= REASON ================= */}
        <div className="mt-3">
          <InputField label="Reason for Advance" required>
            <textarea
              rows={3}
              placeholder="Please enter reason for requesting advance..."
              className="w-full resize-none rounded-md border border-slate-300 px-2.5 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />
          </InputField>
        </div>
      </div>
    </section>
  );
};

export default AdvanceRequestDetails;