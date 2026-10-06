import {
  Calculator,
  ChevronDown,
  RotateCcw,
  Save,
  Search,
} from "lucide-react";

const OTSingleEmployee = () => {
  return (
    <div className="h-full flex-col">

      {/* ================= CARD ================= */}
      <div className="h-fit rounded-lg border border-slate-200 bg-white p-3 shadow-sm">

        {/* Header */}
        <div className="mb-3 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#042e41]/10">
            <Calculator className="h-4 w-4 text-[#042e41]" />
          </div>

          <h2 className="text-sm font-semibold text-[#042e41]">
            OT Calculation (Single Employee)
          </h2>
        </div>

        {/* ================= FORM ================= */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">

          {/* Employee */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Employee <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <input
                type="text"
                defaultValue="EMP00123 - Rahul Kumar"
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
              />

              <Search className="absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Date <span className="text-red-500">*</span>
            </label>

            <input
              type="date"
              defaultValue="2026-09-29"
              className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />
          </div>

          {/* In Time */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              In Time <span className="text-red-500">*</span>
            </label>

            <input
              type="time"
              defaultValue="09:00"
              className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />
          </div>

          {/* Out Time */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Out Time <span className="text-red-500">*</span>
            </label>

            <input
              type="time"
              defaultValue="20:30"
              className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />
          </div>

          {/* Total Hours */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Total Hours
            </label>

            <input
              type="text"
              value="11.50"
              readOnly
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 text-xs font-medium text-slate-600 outline-none"
            />
          </div>

          {/* Working Hours */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Working Hours
            </label>

            <input
              type="text"
              value="8.00"
              readOnly
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 text-xs font-medium text-slate-600 outline-none"
            />
          </div>

          {/* OT Hours */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              OT Hours
            </label>

            <input
              type="text"
              value="2.50"
              readOnly
              className="h-9 w-full rounded-md border border-[#042e41]/20 bg-[#042e41]/5 px-2.5 text-xs font-semibold text-[#042e41] outline-none"
            />
          </div>

          {/* Hourly Rate */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Hourly Rate (₹)
            </label>

            <input
              type="text"
              value="150.00"
              readOnly
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 text-xs font-medium text-slate-600 outline-none"
            />
          </div>

          {/* OT Rate */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              OT Rate
            </label>

            <div className="relative">
              <select
                defaultValue="1.5x (Weekday)"
                className="h-9 w-full appearance-none rounded-md border border-slate-300 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
              >
                <option>1.5x (Weekday)</option>
                <option>2.0x (Weekend)</option>
                <option>2.0x (Holiday)</option>
              </select>

              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {/* OT Amount */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              OT Amount (₹)
            </label>

            <input
              type="text"
              value="562.50"
              readOnly
              className="h-9 w-full rounded-md border border-green-200 bg-green-50 px-2.5 text-xs font-bold text-green-700 outline-none"
            />
          </div>

        </div>

        {/* Remarks */}
        <div className="mt-3">
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Remarks
          </label>

          <textarea
            rows={3}
            defaultValue="Worked on server maintenance and deployment."
            placeholder="Enter remarks..."
            className="w-full resize-none rounded-md border border-slate-300 px-2.5 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
          />
        </div>

      </div>

      {/* ================= BUTTONS OUTSIDE CARD ================= */}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">

        {/* Calculate */}
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-md bg-[#042e41] px-4 py-2 text-xs font-medium !text-white transition hover:bg-[#063c53]"
        >
          <Calculator className="h-3.5 w-3.5" />
          Calculate OT
        </button>

        {/* Save */}
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-md bg-green-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-green-700"
        >
          <Save className="h-3.5 w-3.5" />
          Save
        </button>

        {/* Reset */}
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-md bg-slate-200 px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>

      </div>

    </div>
  );
};

export default OTSingleEmployee;