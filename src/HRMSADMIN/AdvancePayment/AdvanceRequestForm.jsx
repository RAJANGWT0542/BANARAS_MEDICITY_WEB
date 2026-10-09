import {
  CalendarDays,
  ChevronDown,
  Paperclip,
  Search,
} from "lucide-react";
import { useLocation } from "react-router-dom";
import { useState , useEffect} from "react";

const AdvanceRequestForm = () => {

  const location = useLocation();

  const advanceRequest = location.state?.advanceRequest;
  const employee = location.state?.employee;


  const [purposeCategory, setPurposeCategory] = useState("Medical");
  const [remarks, setRemarks] = useState("");
  const [formData, setFormData] = useState({});


useEffect(() => {
  if (advanceRequest) {
    setPurposeCategory(advanceRequest.PurposeCategory || "Medical");
    setRemarks(advanceRequest.Remarks || "");
  }
}, [advanceRequest]);

  
  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* ================= HEADER ================= */}
      <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#042e41]/10">
          <span className="text-sm text-[#042e41]">▤</span>
        </div>

        <h2 className="text-sm font-bold text-[#042e41]">
          Advance Request Form
        </h2>
      </div>

      {/* ================= FORM ================= */}
      <div className="p-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">

          {/* Employee ID */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Employee ID <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <input
                type="text"
                defaultValue="EMP00123"
                placeholder="Enter employee ID"
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none transition focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
              />

              <Search className="absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {/* Employee Name */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Employee Name <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              defaultValue="Rahul Kumar"
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 text-xs text-slate-600 outline-none"
              readOnly
            />
          </div>

          {/* Department */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Department <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <select
                defaultValue="IT Department"
                className="h-9 w-full appearance-none rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
              >
                <option>IT Department</option>
                <option>HR</option>
                <option>Accounts</option>
                <option>Nursing</option>
                <option>Pharmacy</option>
              </select>

              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {/* Designation */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Designation
            </label>

            <div className="relative">
              <select
                defaultValue="Software Developer"
                className="h-9 w-full appearance-none rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
              >
                <option>Software Developer</option>
                <option>Senior Software Developer</option>
                <option>HR Executive</option>
                <option>Accountant</option>
                <option>Manager</option>
              </select>

              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {/* Basic Salary */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Basic Salary (₹)
            </label>

            <input
              type="text"
              defaultValue="40,000"
              readOnly
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 text-xs text-slate-600 outline-none"
            />
          </div>

          {/* Advance Type */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Advance Type <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <select
                defaultValue=""
                className="h-9 w-full appearance-none rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
              >
                <option value="">Select Advance Type</option>
                <option>Medical Advance</option>
                <option>Travel Advance</option>
                <option>Emergency Advance</option>
                <option>Education Advance</option>
                <option>Other</option>
              </select>

              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {/* Requested Amount */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Requested Amount (₹) <span className="text-red-500">*</span>
            </label>

            <input
              type="number"
              defaultValue="50000"
              placeholder="Enter amount"
              className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />
          </div>

          {/* Maximum Eligible Amount */}
          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-700">
              Maximum Eligible Amount (₹)
              <span
                title="Maximum amount employee can request"
                className="cursor-help text-slate-500"
              >
                ⓘ
              </span>
            </label>

            <input
              type="text"
              defaultValue="80,000"
              readOnly
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 text-xs text-slate-600 outline-none"
            />
          </div>

          {/* Request Date */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Request Date <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <input
                type="date"
                defaultValue="2026-09-26"
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
              />

              <CalendarDays className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {/* Required By Date */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Required By Date <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <input
                type="date"
                defaultValue="2026-09-30"
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
              />

              <CalendarDays className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {/* Repayment Method */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Repayment Method <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <select
                defaultValue="Salary Deduction"
                className="h-9 w-full appearance-none rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
              >
                <option>Salary Deduction</option>
                <option>Bank Transfer</option>
                <option>Cash</option>
              </select>

              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {/* Number of Installments */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Number of Installments <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <select
                defaultValue="12"
                className="h-9 w-full appearance-none rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
              >
                <option>3</option>
                <option>6</option>
                <option>9</option>
                <option>12</option>
                <option>18</option>
                <option>24</option>
              </select>

              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {/* Reason */}
          <div className="md:col-span-2 lg:col-span-4">
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Reason for Advance <span className="text-red-500">*</span>
            </label>

            <textarea
              rows={2}
              defaultValue="Medical emergency in family. Requesting advance for hospital treatment."
              placeholder="Enter reason for advance..."
              className="w-full resize-none rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />
          </div>

          {/* Payment Mode */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Payment Mode <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <select
                defaultValue="Bank Transfer"
                className="h-9 w-full appearance-none rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
              >
                <option>Bank Transfer</option>
                <option>Cash</option>
                <option>Cheque</option>
              </select>

              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {/* Remarks */}
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Remarks
            </label>

            <input
              type="text"
              placeholder="Enter remarks (if any)"
              className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />
          </div>

          {/* Attachment */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Attachment
            </label>

            <div className="flex h-9 items-center gap-2">
              <label className="flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-slate-50 px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-100">
                <Paperclip className="h-3.5 w-3.5" />
                Choose File

                <input
                  type="file"
                  className="hidden"
                />
              </label>

              <span className="truncate text-[11px] text-slate-500">
                Medical_Bill.pdf
              </span>
            </div>
          </div>
        </div>

        {/* ================= ACTION BUTTONS ================= */}
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            className="rounded-md bg-[#042e41] px-4 py-2 text-xs font-semibold !text-white transition hover:bg-[#063c53]"
          >
            Submit Request
          </button>

          <button
            type="button"
            className="rounded-md bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-300"
          >
            Clear
          </button>
        </div>
      </div>
    </section>
  );
};

export default AdvanceRequestForm;