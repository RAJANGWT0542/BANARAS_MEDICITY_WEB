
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
              ? "border-[#042e41]/30 border-b-white bg-[#042e41] text-white"
              : "border-transparent text-slate-600 hover:bg-slate-100 hover:text-[#042e41]"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default SalaryTabs;
