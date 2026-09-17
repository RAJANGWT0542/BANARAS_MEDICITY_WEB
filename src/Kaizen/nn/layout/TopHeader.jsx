import {
  FiSearch,
  FiBell,
  FiUser,
  FiChevronDown,
  FiCalendar,
} from "react-icons/fi";

const TopHeader = () => {
  return (
    <header className="flex h-[72px] items-center justify-between border-b border-blue-100 bg-white px-6">
      {/* Left Side */}
      <div>
        <h1 className="text-xl font-bold text-[#123A70]">
          Client & Employee Dashboard
        </h1>

        <p className="text-sm text-[#52729A]">
          Service Excellence | Team Performance | A Better Tomorrow
        </p>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-5">
        {/* Search */}
        <div className="relative">
          <FiSearch
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#123A70]"
          />

          <input
            type="text"
            placeholder="Search client, complaint, employee..."
            className="h-9 w-[250px] rounded-md border border-blue-100 bg-[#F8FBFF] pl-10 pr-3 text-xs text-gray-700 outline-none placeholder:text-[#7890AA] focus:border-[#1687E8]"
          />
        </div>

        {/* Notification */}
        <button className="relative text-[#123A70]">
          <FiBell size={21} />

          <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
            3
          </span>
        </button>

        {/* Admin Profile */}
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#123A70] text-white">
            <FiUser size={20} />
          </div>

          {/* Admin Details */}
          <div className="leading-tight">
            <p className="text-sm font-semibold text-[#123A70]">
              Admin
            </p>

            <p className="text-[11px] text-gray-500">
              Managing Director
            </p>
          </div>

          {/* Dropdown */}
          <FiChevronDown
            size={18}
            className="ml-3 text-[#123A70]"
          />
        </div>

        {/* Date */}
        <div className="flex items-center gap-2 border-l border-blue-100 pl-5">
          <FiCalendar
            size={15}
            className="text-[#123A70]"
          />

          <span className="text-xs font-medium text-[#123A70]">
            Mon, 15 Sep 2026
          </span>

          <span className="text-xs text-gray-500">
            | 06:24 PM
          </span>
        </div>
      </div>
    </header>
  );
};

export default TopHeader;