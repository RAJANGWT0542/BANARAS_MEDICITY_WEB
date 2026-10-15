
import { FiSearch, FiRefreshCw } from "react-icons/fi";

function TrainingFilters({
  search,
  setSearch,
  year,
  setYear,
  department,
  setDepartment,
  type,
  setType,
  status,
  setStatus,
  trainer,
  setTrainer,
  onReset,
}) {
  const inputClass =
    "h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]/20";

  const labelClass =
    "mb-1.5 block text-xs font-semibold text-gray-600";

  return (
    <div className="mt-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-7">

        <div>
          <label className={labelClass}>Search Training</label>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Training name..."
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Year</label>

          <select
            value={year}
            onChange={(event) => setYear(event.target.value)}
            className={inputClass}
          >
            <option value="">All Years</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
            <option value="2027">2027</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Department</label>

          <select
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            className={inputClass}
          >
            <option value="">All Departments</option>
            <option value="IT">IT</option>
            <option value="Nursing">Nursing</option>
            <option value="Front Office">Front Office</option>
            <option value="Management">Management</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Training Type</label>

          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            className={inputClass}
          >
            <option value="">All Types</option>
            <option value="Induction">Induction</option>
            <option value="Technical">Technical</option>
            <option value="Compliance">Compliance</option>
            <option value="Safety">Safety</option>
            <option value="Soft Skills">Soft Skills</option>
            <option value="Management">Management</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Status</label>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className={inputClass}
          >
            <option value="">All Status</option>
            <option value="Planned">Planned</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Trainer</label>

          <select
            value={trainer}
            onChange={(event) => setTrainer(event.target.value)}
            className={inputClass}
          >
            <option value="">All Trainers</option>
            <option value="HR Team">HR Team</option>
            <option value="IT Team">IT Team</option>
            <option value="Nursing Head">Nursing Head</option>
            <option value="Safety Officer">Safety Officer</option>
            <option value="Training Team">Training Team</option>
            <option value="Quality Team">Quality Team</option>
          </select>
        </div>

        <div className="flex items-end gap-2">
          <button
            type="button"
            className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#042e41] px-3 text-sm font-semibold text-white hover:bg-[#06445e]"
          >
            <FiSearch size={16} />
            Search
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Reset filters"
            className="flex h-10 items-center justify-center rounded-lg border border-gray-300 px-3 text-gray-600 hover:bg-gray-100"
          >
            <FiRefreshCw size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default TrainingFilters;
