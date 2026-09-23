import { useState } from "react";
import {
  Building2,
  Search,
  Bell,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";

const DashboardHeader = () => {
  const [search, setSearch] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="relative z-30 w-full border-b border-slate-200 bg-white">
      {/* Top Header */}
      <div className="flex min-h-[58px] items-center justify-between gap-3 bg-gradient-to-r from-sky-50 via-white to-blue-50 px-3 py-2 sm:px-5 lg:px-6">


        {/* Desktop Search Bar */}
        <div className="hidden w-full max-w-[340px] flex-1 md:block">
          <label className="flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 transition focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100">
            <Search
              size={16}
              className="shrink-0 text-slate-500"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by Employee ID, Name, Department..."
              aria-label="Search employees"
              className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
            />
          </label>
        </div>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-5">

          {/* Notifications */}
          <button
            type="button"
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-700 transition hover:bg-blue-50"
          >
            <Bell size={21} strokeWidth={1.8} />

            <span className="absolute right-0.5 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white">
              5
            </span>
          </button>

          {/* Admin Profile */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setProfileOpen((previous) => !previous)
              }
              aria-expanded={profileOpen}
              aria-label="Open admin profile menu"
              className="flex items-center gap-2 rounded-md p-1.5 transition hover:bg-blue-50 sm:gap-3"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-700 text-white">
                <span className="text-lg font-semibold">A</span>
              </div>

              <div className="hidden text-left sm:block">
                <p className="text-xs font-bold leading-4 text-slate-800">
                  Admin
                </p>

                <p className="text-[10px] text-slate-500">
                  HR Manager
                </p>
              </div>

              <ChevronDown
                size={16}
                className={`ml-1 text-slate-600 transition-transform ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Profile Dropdown */}
            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-44 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                  className="block w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50"
                >
                  My Profile
                </button>

                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                  className="block w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50"
                >
                  Account Settings
                </button>

                <div className="my-1 border-t border-slate-100" />

                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                  className="block w-full px-4 py-2.5 text-left text-sm text-rose-600 hover:bg-rose-50"
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() =>
              setMobileMenuOpen((previous) => !previous)
            }
            aria-label={
              mobileMenuOpen
                ? "Close navigation"
                : "Open navigation"
            }
            aria-expanded={mobileMenuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-md text-slate-700 transition hover:bg-blue-50 md:hidden"
          >
            {mobileMenuOpen ? (
              <X size={21} />
            ) : (
              <Menu size={21} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="absolute left-0 right-0 top-full border-t border-slate-200 bg-white p-3 shadow-lg md:hidden">

          {/* Mobile Search */}
          <label className="mb-3 flex h-10 items-center gap-2 rounded-md border border-slate-200 px-3 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100">
            <Search size={16} className="shrink-0 text-slate-500" />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search employees..."
              aria-label="Search employees"
              className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
          </label>

          {/* Mobile Navigation Links */}
          <nav className="flex flex-col">
            {[
              { label: "Our People", href: "#people" },
              { label: "Our Strength", href: "#strength" },
              { label: "Our Care", href: "#care" },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-3 text-sm font-semibold text-emerald-600 transition hover:bg-emerald-50"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};

export default DashboardHeader;
