import { CalendarDays, ChevronDown, Search, SlidersHorizontal } from "lucide-react";

const OTFilterSearch = () => {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      
      {/* Section Header */}
      <div className="mb-3 flex items-center gap-2">
        <SlidersHorizontal className="h-4 w-4 text-[#042e41]" />

        <h2 className="text-sm font-semibold text-[#042e41]">
          Filter & Search
        </h2>
      </div>

      {/* Filter Fields */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        
        {/* Month */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Month <span className="text-red-500">*</span>
          </label>

          <div className="relative">
            <select
              defaultValue="Sep 2026"
              className="h-10 w-full appearance-none rounded-md border border-slate-300 bg-white px-3 pr-9 text-sm text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            >
              <option>Sep 2026</option>
              <option>Aug 2026</option>
              <option>Jul 2026</option>
              <option>Jun 2026</option>
            </select>

            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </div>
        </div>

        {/* Department */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Department
          </label>

          <div className="relative">
            <select
              defaultValue="All Departments"
              className="h-10 w-full appearance-none rounded-md border border-slate-300 bg-white px-3 pr-9 text-sm text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            >
              <option>All Departments</option>
              <option>IT</option>
              <option>HR</option>
              <option>Development</option>
              <option>Support</option>
              <option>Accounts</option>
              <option>Nursing</option>
            </select>

            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </div>
        </div>

        {/* Employee */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Employee
          </label>

          <div className="relative">
            <input
              type="text"
              placeholder="All Employees"
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 pr-10 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />

            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </div>
        </div>

        {/* OT Type */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            OT Type
          </label>

          <div className="relative">
            <select
              defaultValue="All"
              className="h-10 w-full appearance-none rounded-md border border-slate-300 bg-white px-3 pr-9 text-sm text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            >
              <option>All</option>
              <option>Weekday</option>
              <option>Weekend</option>
              <option>Holiday</option>
            </select>

            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </div>
        </div>

        {/* From Date */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            From Date
          </label>

          <div className="relative">
            <input
              type="text"
              defaultValue="01-09-2026"
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 pr-10 text-sm text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />

            <CalendarDays className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#042e41]" />
          </div>
        </div>

        {/* To Date */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            To Date
          </label>

          <div className="relative">
            <input
              type="text"
              defaultValue="30-09-2026"
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 pr-10 text-sm text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />

            <CalendarDays className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#042e41]" />
          </div>
        </div>

        {/* Search Button */}
        <div className="flex items-end">
          <button
            type="button"
            className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#042e41] px-5 text-sm font-medium text-white transition hover:bg-[#063c53] sm:w-auto"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
        </div>
      </div>
    </div>
  );
};

export default OTFilterSearch;