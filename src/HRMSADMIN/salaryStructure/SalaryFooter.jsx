import { Save, Plus, X, RotateCcw } from "lucide-react";

const SalaryFooter = ({ onSave, onSaveNew, onCancel, onReset }) => {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold addButton"
        >
          <Save size={14} /> Save
        </button>

        
        
      </div>

      <button
        type="button"
        onClick={onReset}
        className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
      >
        <RotateCcw size={14} /> Reset
      </button>
    </footer>
  );
};

export default SalaryFooter;
