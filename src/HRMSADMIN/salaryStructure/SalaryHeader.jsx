import { ArrowLeft, Eye, Save } from "lucide-react";

const SalaryHeader = ({ onBack, onSave, onPreview }) => {
  return (
    <header className="flex flex-col gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2">
        <div className="rounded-md bg-blue-600 p-2 text-white">
          <Save size={18} />
        </div>

        <div>
          <h1 className="text-lg font-bold leading-tight text-slate-800">
            Employee Salary Structure
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Create and manage salary structure as per Government of India rules and organization policy
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          <ArrowLeft size={14} />
          Back
        </button>

        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <Save size={14} />
          Save
        </button>

        <button
          type="button"
          onClick={onPreview}
          className="inline-flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100"
        >
          <Eye size={14} />
          Preview Slip
        </button>
      </div>
    </header>
  );
};

export default SalaryHeader;
