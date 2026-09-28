const tabs = [
  { id: "overview", label: "Overview", icon: "✦" },
  { id: "attendance", label: "Attendance", icon: "▦" },
  { id: "salary", label: "Salary", icon: "▤" },
  { id: "leave", label: "Leave", icon: "▣" },
  { id: "performance", label: "Performance", icon: "⚒" },
  { id: "training", label: "Training", icon: "⚑" },
  { id: "documents", label: "Documents", icon: "▧" },
  { id: "timeline", label: "Timeline", icon: "◷" },
  { id: "more", label: "More", icon: "⋮" },
];

const ProfileTabs = ({ activeTab = "overview", onChange }) => {
  return (
    <nav className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex min-w-max">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange?.(tab.id)}
              className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                active
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-transparent text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default ProfileTabs;
