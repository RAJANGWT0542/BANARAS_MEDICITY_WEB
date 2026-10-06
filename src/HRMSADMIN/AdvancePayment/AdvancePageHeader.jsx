import {
  HandCoins,
  Plus,
  ChevronRight,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

const AdvancePageHeader = ({ onNewRequest }) => {

  const navigate = useNavigate();
  
  return (
    <div className="mb-3 flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm sm:p-4 lg:flex-row lg:items-center lg:justify-between">
      
      {/* Left */}
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#042e41]/10">
          <HandCoins className="h-5 w-5 text-[#042e41]" />
        </div>

        <div className="min-w-0">
          <h1 className="text-base font-bold text-[#042e41] sm:text-lg">
            Employee Advance Payment
          </h1>

          <p className="text-[11px] text-slate-500 sm:text-xs">
            Manage employee advance requests, approvals, payments and
            recovery through payroll.
          </p>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center justify-between gap-2 lg:justify-end">
        
        {/* Breadcrumb */}
        <div className="hidden items-center gap-1 text-[10px] text-slate-500 md:flex">
          <span>Home</span>
          <ChevronRight className="h-3 w-3" />
          <span>HR</span>
          <ChevronRight className="h-3 w-3" />
          <span className="font-medium text-slate-700">
            Employee Advance Payment
          </span>
        </div>

        {/* New Request */}
        <button
          type="button"
            onClick={() => navigate("/advance-request-form")}
          className="flex h-9 items-center gap-1.5 rounded-md bg-[#042e41] px-3 text-xs font-semibold !text-white transition hover:bg-[#063c53]"
        >
          <Plus className="h-4 w-4" />
          New Advance Request
        </button>
      </div>
    </div>
  );
};

export default AdvancePageHeader;