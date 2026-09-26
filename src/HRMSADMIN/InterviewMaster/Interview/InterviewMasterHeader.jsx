import { Download, Plus, Settings } from "lucide-react";

const InterviewMasterHeader = () => {
  return (
    <div className="mb-4 flex flex-col gap-4 rounded-lg bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">

      {/* Left Side */}
      

      {/* Right Side */}
      <div className="flex flex-wrap gap-2">

        {/* New Interview */}
        <button
          type="button"
          className="flex items-center gap-2 rounded-md bg-[#042e41] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          <Plus size={16} />
          New Interview
        </button>

        {/* Import Candidates */}
        <button
          type="button"
          className="flex items-center gap-2 rounded-md border border-blue-400 bg-white px-4 py-2 text-sm font-medium text-[#042e41] hover:bg-slate-50"
        >
          <Download size={16} />
          Import Candidates
        </button>

        {/* Export */}
        <button
          type="button"
          className="flex items-center gap-2 rounded-md border border-blue-400 bg-white px-4 py-2 text-sm font-medium text-[#042e41] hover:bg-slate-50"
        >
          <Download size={16} />
          Export
        </button>

        {/* Settings */}
        <button
          type="button"
          className="flex items-center justify-center rounded-md border border-blue-400 bg-white px-3 py-2 text-[#042e41] hover:bg-slate-50"
        >
          <Settings size={18} />
        </button>

      </div>
    </div>
  );
};

export default InterviewMasterHeader;