
import { useState } from "react";
import { FiSave, FiX } from "react-icons/fi";

function TrainingForm({ training, onSave, onClose }) {
  const [formData, setFormData] = useState(() => ({
    title: training?.title || "",
    department: training?.department || "",
    type: training?.type || "",
    mode: training?.mode || "Offline",
    startDate: training?.startDate || "",
    endDate: training?.endDate || "",
    employees: training?.employees || "",
    status: training?.status || "Planned",
    trainer: training?.trainer || "",
  }));

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]/20";

  const labelClass ="mb-1.5 block text-xs font-semibold text-gray-700";
  
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (formData.endDate < formData.startDate) {
      alert("End date cannot be earlier than start date.");
      return;
    }

    onSave({
      ...formData,
      employees: Number(formData.employees),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        <div className="sm:col-span-2">
          <label className={labelClass}>Training Title *</label>

          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter training title"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>Department *</label>

          <select
            name="department"
            value={formData.department}
            onChange={handleChange}
            className={inputClass}
            required
          >
            <option value="">Select Department</option>
            <option value="All">All Departments</option>
            <option value="IT">IT</option>
            <option value="Nursing">Nursing</option>
            <option value="Front Office">Front Office</option>
            <option value="Management">Management</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Training Type *</label>

          <select
            name="type"
            value={formData.type}
            onChange={handleChange}
            className={inputClass}
            required
          >
            <option value="">Select Type</option>
            <option value="Induction">Induction</option>
            <option value="Technical">Technical</option>
            <option value="Compliance">Compliance</option>
            <option value="Safety">Safety</option>
            <option value="Soft Skills">Soft Skills</option>
            <option value="Management">Management</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Training Mode</label>

          <select
            name="mode"
            value={formData.mode}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="Offline">Offline</option>
            <option value="Online">Online</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Trainer *</label>

          <input
            name="trainer"
            value={formData.trainer}
            onChange={handleChange}
            placeholder="Enter trainer name"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>Start Date *</label>

          <input
            type="date"
            name="startDate"
            value={formData.startDate}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>End Date *</label>

          <input
            type="date"
            name="endDate"
            value={formData.endDate}
            onChange={handleChange}
            min={formData.startDate || undefined}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>Target Employees *</label>

          <input
            type="number"
            name="employees"
            min="1"
            value={formData.employees}
            onChange={handleChange}
            placeholder="Enter employee count"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>Status</label>

          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="Planned">Planned</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">

        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
        >
          <FiX size={16} />
          Cancel
        </button>

        <button
          type="submit"
          className="flex items-center gap-2 rounded-lg bg-[#042e41] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#06445e]"
        >
          <FiSave size={16} />
          {training ? "Update Training" : "Save Training"}
        </button>

      </div>
    </form>
  );
}

export default TrainingForm;
