import {
  Plus,
  Upload,
  Download,
  Users,
} from "lucide-react";

import OTCalculationTable from "./OTCalculationTable";

const EmployeeOTCalculation = () => {
  return (
    <div className="mt-3 rounded-lg border border-slate-200 bg-white shadow-sm">

      {/* Section Header */}
      <div className="flex flex-col gap-3 border-b border-slate-200 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">

        {/* Title */}
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#042e41]/10">
            <Users className="h-4 w-4 text-[#042e41]" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#042e41]">
              Employee OT Calculation
            </h2>

            <p className="text-[11px] text-slate-500">
              Calculate overtime hours and payable amount
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">

          <button
            type="button"
            className="flex items-center gap-1.5 rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-green-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Add OT Entry
          </button>

          <button
            type="button"
            className="flex items-center gap-1.5 rounded-md bg-[#042e41] px-3 py-1.5 text-xs font-medium !text-white transition hover:bg-[#063c53]"
          >
            <Upload className="h-3.5 w-3.5" />
            Import from Attendance
          </button>

          <button
            type="button"
            className="flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>

        </div>
      </div>

      {/* Table */}
      <div className="p-3">
        <OTCalculationTable />
      </div>

    </div>
  );
};

export default EmployeeOTCalculation;