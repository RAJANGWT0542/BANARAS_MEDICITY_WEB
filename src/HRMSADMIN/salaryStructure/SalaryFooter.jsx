import { Save, Plus, X, RotateCcw } from "lucide-react";

const SalaryFooter = ({ onSave, onSaveNew, onCancel, onReset }) => {
  return (
   
      <div className="flex flex-row justify-start items-center  gap-2">
       <div className="">
         <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-2 addButton px-4 py-2"
        >
          <Save size={14} /> Save
        </button>
        </div>
        <div className="">
          <button
        type="button"
        onClick={onReset}
        className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-gray-300 pointer px-3 py-2 text-xs font-medium text-slate-600 hover:bg-gray-400"
      >
        <RotateCcw size={14} /> Reset
      </button>
       </div>
      </div>

  );
};

export default SalaryFooter;
