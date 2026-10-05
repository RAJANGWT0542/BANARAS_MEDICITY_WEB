import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { getDepartments } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";

const OTFilterSearch = ({ filters, onFilterChange }) => {
  const { user } = useAuth();
  const currentYear = new Date().getFullYear();

  const [departments, setDepartments] = useState([]);

  // Generate 12 months for current year
  const monthsList = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(currentYear, i, 1);
    const monthName = d.toLocaleString("en-US", { month: "short" });
    return {
      index: i,
      label: `${monthName} ${currentYear}`,
    };
  });

  useEffect(() => {
    if (user?.CompanyId && user?.BranchId) {
      fetchDepartments();
    }
  }, [user?.CompanyId, user?.BranchId]);

  const fetchDepartments = async () => {
    try {
      const res = await getDepartments(user.CompanyId, user.BranchId);
      const list = res?.data || res || [];
      if (Array.isArray(list)) {
        setDepartments(list);
      }
    } catch (error) {
      console.log("Error fetching departments:", error);
    }
  };

  const handleMonthChange = (e) => {
    const monthIdx = parseInt(e.target.value, 10);
    if (isNaN(monthIdx)) return;

    const firstDay = new Date(currentYear, monthIdx, 1);
    const lastDay = new Date(currentYear, monthIdx + 1, 0);

    const format = (d) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    };

    if (typeof onFilterChange === "function") {
      onFilterChange({
        selectedMonth: monthIdx,
        fromDate: format(firstDay),
        toDate: format(lastDay),
      });
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      {/* Section Header */}
      <div className="mb-3 flex items-center gap-2">
        <SlidersHorizontal className="h-4 w-4 text-[#042e41]" />
        <h2 className="text-sm font-semibold text-[#042e41]">Filter & Search</h2>
      </div>

      {/* Filter Fields */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Month Dropdown */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Month <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              value={filters?.selectedMonth ?? new Date().getMonth()}
              onChange={handleMonthChange}
              className="h-10 w-full appearance-none rounded-md border border-slate-300 bg-white px-3 pr-9 text-sm text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            >
              {monthsList.map((m) => (
                <option key={m.index} value={m.index}>
                  {m.label}
                </option>
              ))}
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
              value={filters?.department || "All Departments"}
              onChange={(e) =>
                typeof onFilterChange === "function" &&
                onFilterChange({ department: e.target.value })
              }
              className="h-10 w-full appearance-none rounded-md border border-slate-300 bg-white px-3 pr-9 text-sm text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            >
              <option value="All Departments">All Departments</option>
              {departments.map((dept) => (
                <option
                  key={dept.DepartmentId || dept.DepartmentName}
                  value={dept.DepartmentName}
                >
                  {dept.DepartmentName}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </div>
        </div>

        {/* Employee Search */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Employee
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="Search Employee Name/Code"
              value={filters?.employeeSearch || ""}
              onChange={(e) =>
                typeof onFilterChange === "function" &&
                onFilterChange({ employeeSearch: e.target.value })
              }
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
              value={filters?.otType || "All"}
              onChange={(e) =>
                typeof onFilterChange === "function" &&
                onFilterChange({ otType: e.target.value })
              }
              className="h-10 w-full appearance-none rounded-md border border-slate-300 bg-white px-3 pr-9 text-sm text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            >
              <option value="All">All</option>
              <option value="Weekday">Weekday</option>
              <option value="Weekend">Weekend</option>
              <option value="Holiday">Holiday</option>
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
              type="date"
              value={filters?.fromDate || ""}
              onChange={(e) =>
                typeof onFilterChange === "function" &&
                onFilterChange({ fromDate: e.target.value })
              }
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />
          </div>
        </div>

        {/* To Date */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            To Date
          </label>
          <div className="relative">
            <input
              type="date"
              value={filters?.toDate || ""}
              onChange={(e) =>
                typeof onFilterChange === "function" &&
                onFilterChange({ toDate: e.target.value })
              }
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            />
          </div>
        </div>

        {/* Search / Apply Button */}
        <div className="flex items-end">
          <button
            type="button"
            onClick={() =>
              typeof onFilterChange === "function" && onFilterChange({ ...filters })
            }
            className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#042e41] px-5 text-sm font-medium text-white transition hover:bg-[#063c53] sm:w-auto"
          >
            <Search className="h-4 w-4" />
            Apply Filter
          </button>
        </div>
      </div>
    </div>
  );
};

export default OTFilterSearch;