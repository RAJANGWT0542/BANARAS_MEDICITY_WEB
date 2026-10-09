import {
  RotateCcw,
  Send,
} from "lucide-react";

const AdvanceRequestActions = ({ onSubmit, isEditMode  }) => {
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
      {/* Submit */}
      <button
        type="button"
        onClick={onSubmit}
        className="flex items-center gap-1.5 rounded-md bg-[#042e41] px-4 py-2 text-xs font-semibold !text-white transition hover:bg-[#063c53]"
      >
        <Send className="h-3.5 w-3.5" />
        {isEditMode ? "Save & Update" : "Submit Request"}
      </button>

      {/* Reset */}
      <button
        type="button"
        className="flex items-center gap-1.5 rounded-md bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-300"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset
      </button>
    </div>
  );
};

export default AdvanceRequestActions;