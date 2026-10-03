import { Clock3 } from "lucide-react";

const OTPageHeader = () => {
  return (
    <div className="flex flex-col gap-3 border-b border-slate-200 pb-3 sm:flex-row sm:items-start sm:justify-between">
      
      {/* Left Side */}
      <div className="flex items-start gap-3">
        
        {/* Icon */}
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#042e41]">
          <Clock3 className="h-7 w-7 text-white" />
        </div>

        {/* Title */}
        <div>
          <h1 className="text-lg font-bold text-[#042e41] sm:text-xl">
            Overtime (OT) Pay Calculation
          </h1>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Calculate and manage employee overtime based on working hours,
            OT rules and pay rates.
          </p>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-1 text-xs text-slate-500 sm:justify-end">
        <span>Home</span>
        <span>›</span>
        <span>HR</span>
        <span>›</span>
        <span>Payroll</span>
        <span>›</span>

        <span className="font-medium text-[#042e41]">
          Overtime (OT) Pay Calculation
        </span>
      </div>
    </div>
  );
};

export default OTPageHeader;