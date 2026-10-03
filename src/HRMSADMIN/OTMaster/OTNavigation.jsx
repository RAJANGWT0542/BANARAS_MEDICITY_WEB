import {
  Calculator,
  CheckCircle,
  BarChart3,
  FileText,
  Settings,
} from "lucide-react";

const OTNavigation = () => {
  const tabs = [
    {
      label: "OT Calculation",
      icon: Calculator,
      active: true,
    },
    {
      label: "OT Approval",
      icon: CheckCircle,
      active: false,
    },
    {
      label: "OT Summary",
      icon: BarChart3,
      active: false,
    },
    {
      label: "OT Reports",
      icon: FileText,
      active: false,
    },
    {
      label: "OT Settings",
      icon: Settings,
      active: false,
    },
  ];

  return (
    <div className="mt-3 overflow-x-auto">
      <div className="flex min-w-max border-b border-slate-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.label}
              type="button"
              className={`
                flex items-center gap-2
                border border-b-0
                px-5 py-2.5
                text-sm font-medium
                transition-colors
                ${
                  tab.active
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