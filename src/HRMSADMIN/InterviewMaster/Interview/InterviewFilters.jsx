import { CalendarDays, Search } from "lucide-react";
import { useState } from "react";

const InterviewFilters = ({candidates}) => {
  const [filters, setFilters] = useState({
    
    search: "",
    department: "All",
    position: "All",
    status: "All",
    interviewDate: "",
  });


  console.log("FILTER CANDIDATES:", candidates);

  const departments = [
  ...new Set(
    candidates
      ?.map((candidate) => candidate.DepartmentName)
      .filter(Boolean)
  ),
];

console.log("DEPARTMENTS:", departments);

  const handleChange = (field, value) => {
    setFilters({
      ...filters,
      [field]: value,
    });
  };

  const handleSearch = () => {
    console.log("FILTER DATA:", filters);
  };

  const handleReset = () => {
    const resetData = {
      search: "",
      department: "All",
      position: "All",
      status: "All",
      interviewDate: "",
    };

    setFilters(resetData);

    console.log("FILTER RESET:", resetData);
  };

  return (
    <div className="mb-3 rounded-lg bg-white p-3 shadow-sm">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">

        {/* Search */}
        <div>
          <input
            type="text"
            value={filters.search}
            onChange={(e) =>
              handleChange("search", e.target.value)
            }
            placeholder="Search by name, position, department, contact..."
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#042e41]"
          />
        </div>

        {/* Department */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Department
          </label>

         <select
  name="department"
  value={filters.department}
  onChange={handleChange}
>
  <option value="All">All</option>

  {departments.map((department) => (
    <option key={department} value={department}>
      {department}
    </option>
  ))}
</select>
        </div>

        {/* Position */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Position
          </label>

          <select
            value={filters.position}
            onChange={(e) =>
              handleChange("position", e.target.value)
            }
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#042e41]"
          >
            <option value="All">All</option>
            <option value="Staff Nurse">Staff Nurse</option>
            <option value="Lab Technician">Lab Technician</option>
            <option value="Pharmacist">Pharmacist</option>
            <option value="HR Executive">HR Executive</option>
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Status
          </label>

          <select
            value={filters.status}
            onChange={(e) =>
              handleChange("status", e.target.value)
            }
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#042e41]"
          >
            <option value="All">All</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Interviewed">Interviewed</option>
            <option value="Selected">Selected</option>
            <option value="Waiting List">Waiting List</option>
            <option value="Not Selected">Not Selected</option>
          </select>
        </div>

        {/* Interview Date */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Interview Date
          </label>

          <div className="relative">
            <input
              type="date"
              value={filters.interviewDate}
              onChange={(e) =>
                handleChange("interviewDate", e.target.value)
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#042e41]"
            />

            <CalendarDays
              size={16}
              className="pointer-events-none absolute right-3 top-2.5 text-slate-500"
            />
          </div>
        </div>

      </div>

      {/* Buttons */}
      <div className="mt-3 flex justify-end gap-2">

        <button
          type="button"
          onClick={handleSearch}
          className="flex items-center gap-2 rounded-md bg-[#042e41] px-5 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          <Search size={16} />
          Search
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="rounded-md border border-[#042e41] bg-white px-5 py-2 text-sm font-medium text-[#042e41] hover:bg-slate-50"
        >
          Reset
        </button>

      </div>
    </div>
  );
};

export default InterviewFilters;