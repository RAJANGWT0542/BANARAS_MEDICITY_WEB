import { FileText } from "lucide-react";

const AdvanceRequestHeader = () => {

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm sm:p-4 md:flex-row md:items-center md:justify-between">
      
    
      {/* ================= LEFT SECTION ================= */}
      <div className="flex min-w-0 items-center gap-3">
        
        {/* Icon */}
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#042e41]/10">
          <FileText className="h-5 w-5 text-[#042e41]" />
        </div>

        {/* Title & Description */}
        <div className="min-w-0">
          <h1 className="text-base font-bold text-[#042e41] sm:text-lg">
            Advance Request Form
          </h1>

          <p className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">
            Submit request for salary advance with required details and
            documents.
          </p>
        </div>
        
      </div>
      
    </div>
  );
};

export default AdvanceRequestHeader;