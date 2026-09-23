
import { salaryTabs } from "./dummy";

const SalaryTabs = ({ activeTab, onChange }) => {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 px-2 pt-2">
      {salaryTabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`shrink-0 rounded-t-md border px-3 py-2 text-[11px] font-medium transition ${
            activeTab === tab.id
              ? "border-blue-300 border-b-white bg-white text-blue-700"
              : "border-transparent text-slate-600 hover:bg-slate-100 hover:text-blue-700"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default SalaryTabs;
