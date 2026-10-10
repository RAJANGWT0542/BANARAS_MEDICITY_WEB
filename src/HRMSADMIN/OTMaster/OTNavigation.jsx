
import {
  Calculator,
  CheckCircle,
  BarChart3,
  FileText,
  Settings,
} from "lucide-react";

const OTNavigation = ({ activeTab, setActiveTab }) => {
  const tabs = [
    {
      label: "OT Calculation",
      icon: Calculator,
    },
    {
      label: "OT Approval",
      icon: CheckCircle,
    },
    {
      label: "OT Summary",
      icon: BarChart3,
    },
    // {
    //   label: "OT Reports",
    //   icon: FileText,
    // },
    {
      label: "OT Settings",
      icon: Settings,
    },
  ];

  return (
    <div className="mt-3 overflow-x-auto">
      <div className="flex min-w-max border-b border-slate-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.label;

          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => setActiveTab(tab.label)}
              className={`
                flex items-center gap-2
                border border-b-0
                px-5 py-2.5
                text-sm font-medium
                transition-colors
                ${
                  isActive
                    ? "border-[#042e41] bg-[#042e41] text-white"
                    : "border-transparent bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-[#042e41]"
                }
              `}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default OTNavigation;
