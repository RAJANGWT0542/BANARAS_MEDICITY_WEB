import {
  FiHome,
  FiUsers,
  FiClock,
  FiBriefcase,
  FiCheckSquare,
  FiUserCheck,
  FiCalendar,
  FiBarChart2,
  FiFileText,
  FiSettings,
} from "react-icons/fi";

const menuItems = [
  {
    name: "Dashboard",
    icon: FiHome,
  },
  {
    name: "Clients",
    icon: FiUsers,
  },
  {
    name: "Complaints",
    icon: FiClock,
  },
  {
    name: "Project Management",
    icon: FiBriefcase,
  },
  {
    name: "Tasks",
    icon: FiCheckSquare,
  },
  {
    name: "Employees",
    icon: FiUserCheck,
  },
  {
    name: "Attendance",
    icon: FiCalendar,
  },
  {
    name: "Performance",
    icon: FiBarChart2,
  },
  {
    name: "Reports",
    icon: FiFileText,
  },
  {
    name: "Settings",
    icon: FiSettings,
  },
];

const Sidebar = () => {
  return (
    <aside className="fixed left-0 top-0 z-50 flex h-screen w-56 flex-col bg-[#082B4C] text-white">
      {/* Logo Section */}
      <div className="flex h-20 items-center border-b border-white/10 px-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Gravity
          </h1>

          <p className="text-[11px] font-semibold text-blue-200">
            Web Technologies Pvt. Ltd.
          </p>

          <p className="mt-0.5 text-[9px] text-blue-300">
            Innovate | Build | Grow Together
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = index === 0;

          return (
            <button
              key={item.name}
              className={`group flex w-full items-center gap-3 px-5 py-3 text-left text-sm transition-all duration-200 ${
                isActive
                  ? "bg-[#1687E8] text-white"
                  : "text-blue-100 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon
                size={19}
                className={`shrink-0 ${
                  isActive ? "text-white" : "text-blue-200"
                }`}
              />

              <span className="whitespace-nowrap">{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Tagline */}
      <div className="border-t border-white/10 px-5 py-5 text-center">
        <p className="text-xs font-semibold text-blue-200">
          Better People
        </p>
        <p className="text-xs font-semibold text-blue-200">
          Better Solutions
        </p>
        <p className="text-xs font-semibold text-blue-200">
          Brighter Tomorrow
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;