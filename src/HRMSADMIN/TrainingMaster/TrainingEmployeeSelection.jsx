
import React from "react";
import { FiUsers, FiX } from "react-icons/fi";

function TrainingEmployeeSelection({
  formData,
  setFormData,
  employees = [],
  employeeType = "existing",
}) {
  const inputClass =
    "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-[#042e41] outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]/20";

  const labelClass =
    "mb-1 block text-xs font-semibold text-gray-700";

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleEmployeeSelection(employeeId) {
    setFormData((previous) => {
      const selectedIds = previous.selectedEmployeeIds || [];

      const updatedIds = selectedIds.includes(employeeId)
        ? selectedIds.filter((id) => id !== employeeId)
        : [...selectedIds, employeeId];

      return {
        ...previous,
        selectedEmployeeIds: updatedIds,
      };
    });
  }

  const selectedEmployees = employees.filter((employee) =>
    (formData.selectedEmployeeIds || []).includes(
      String(employee.employeeId)
    )
  );

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">

      {/* Heading */}
      <div className="mb-4 flex items-center gap-2 border-b border-gray-200 pb-3">
        <FiUsers size={19} className="text-[#042e41]" />

        <h3 className="font-bold text-[#042e41]">
          Select Employees
        </h3>
      </div>

      {/* Selection type */}
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-3">
        {[
          { value: "AllEmployees", label: "All Employees" },
          { value: "ByDepartment", label: "By Department" },
          { value: "ByDesignation", label: "By Designation" },
          { value: "SelectEmployees", label: "Select Employees" },
        ].map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-2 text-sm text-gray-700"
          >
            <input
              type="radio"
              name="employeeSelectionType"
              value={option.value}
              checked={
                formData.employeeSelectionType === option.value
              }
              onChange={handleChange}
              className="accent-[#042e41]"
            />

            {option.label}
          </label>
        ))}
      </div>

      {/* Department / Designation / Employee */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

        {formData.employeeSelectionType === "ByDepartment" && (
          <div>
            <label className={labelClass}>Department *</label>

            <select
              name="selectionDepartmentId"
              value={formData.selectionDepartmentId}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Select Department</option>
              <option value="1">IT Department</option>
              <option value="2">HR Department</option>
              <option value="3">Nursing</option>
              <option value="4">Front Office</option>
            </select>
          </div>
        )}

        {formData.employeeSelectionType === "ByDesignation" && (
          <div>
            <label className={labelClass}>Designation *</label>

            <select
              name="selectionDesignationId"
              value={formData.selectionDesignationId}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Select Designation</option>
              <option value="1">Software Developer</option>
              <option value="2">HR Executive</option>
              <option value="3">Nurse</option>
              <option value="4">Manager</option>
            </select>
          </div>
        )}

        {formData.employeeSelectionType === "SelectEmployees" && (
          <div className="sm:col-span-2">
            <label className={labelClass}>Select Employees *</label>

            <div className="rounded-md border border-gray-300 p-2">
              <div className="mb-2 flex flex-wrap gap-2">
                {selectedEmployees.map((employee) => (
                  <span
                    key={employee.employeeId}
                    className="flex items-center gap-1 rounded-md bg-[#e5eef2] px-2 py-1 text-xs text-[#042e41]"
                  >
                    {employee.employeeName}

                    <button
                      type="button"
                      onClick={() =>
                        handleEmployeeSelection(
                          String(employee.employeeId)
                        )
                      }
                      className="hover:text-red-600"
                      aria-label={`Remove ${employee.employeeName}`}
                    >
                      <FiX size={13} />
                    </button>
                  </span>
                ))}
              </div>

              <select
                value=""
                onChange={(event) => {
                  if (event.target.value) {
                    handleEmployeeSelection(event.target.value);
                  }
                }}
                className={inputClass}
              >
                <option value="">Choose an employee</option>

                {employees
                  .filter(
                    (employee) =>
                      !(formData.selectedEmployeeIds || []).includes(
                        String(employee.employeeId)
                      )
                  )
                  .map((employee) => (
                    <option
                      key={employee.employeeId}
                      value={String(employee.employeeId)}
                    >
                      {employee.employeeName}
                    </option>
                  ))}
              </select>

              {selectedEmployees.length === 0 && (
                <p className="mt-2 text-xs text-gray-500">
                  No employees selected yet.
                </p>
              )}
            </div>
          </div>
        )}

      </div>

      {employeeType === "new" && (
        <div className="mt-4">
          <label className={labelClass}>
            New Employee Name *
          </label>

          <input
            name="newTraineeName"
            value={formData.newTraineeName || ""}
            onChange={handleChange}
            placeholder="Enter new employee name"
            className={inputClass}
            required
          />
        </div>
      )}
    </section>
  );
}

export default TrainingEmployeeSelection;
