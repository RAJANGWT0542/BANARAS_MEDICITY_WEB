
import { useState } from "react";
import {
  FiFileText,
  FiPlus,
  FiTrash2,
  FiSave,
  FiX,
} from "react-icons/fi";

import TrainingPlanDetails from "./TrainingPlanDetails";

// Initial form values
const initialFormData = {
  trainingTitle: "",
  departmentId: "",
  trainerEmployeeId: "",
  trainingDescription: "",
  trainingType: "",
  categoryId: 0,
  categoryName: "",
  trainingPriority: "Medium",
  trainingMode: "Offline",
  trainingProvider: "",
  trainingStatus: "Planned",
  startDate: "",
  endDate: "",
  trainingDuration: 1,
  durationUnit: "Days",
  locationVenue: "",
  estimatedCost: 0,
  planYear: new Date().getFullYear(),
  assessmentRequired: true,
  certificationRequired: true,
  trainingObjectives: "",
  targetAudience: "",
  prerequisite: "",
  remarks: "",
  postTrainingEvaluation: "",
  employeeSelectionType: "SelectEmployees",
  selectionDepartmentId: "",
  selectionDesignationId: "",
  newTraineeName: "",
  trainedToEmployeeId: 0,
  selectedEmployeeIds: [],
};

function NewEmployeeTrainingForm({
  employeeType = "new",
  employees = [],
  onClose,
  onSave,
}) {
  const [formData, setFormData] = useState(() => ({
    ...initialFormData,
    isExistingEmployee: employeeType === "existing",
  }));

  const [modules, setModules] = useState([]);

  const [additionalInfo, setAdditionalInfo] = useState({
    prerequisite: "",
    remarks: "",
    postTrainingEvaluation: "",
  });

  const inputClass =
    "w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#042e41]";

  // Add a new training module
  function handleAddModule() {
    setModules((previous) => [
      ...previous,
      {
        moduleTopic: "",
        description: "",
        durationHours: 1,
        trainerEmployeeId: 0,
        trainerName: "",
        traineeEmployeeId: 0,
        employeeName: "",
        isExisting: employeeType === "existing",
        displayOrder: previous.length + 1,
      },
    ]);
  }

  // Update module values
  function handleModuleChange(index, field, value) {
    setModules((previous) =>
      previous.map((module, i) =>
        i === index ? { ...module, [field]: value } : module
      )
    );
  }

  // Delete a module
  function handleDeleteModule(index) {
    setModules((previous) =>
      previous
        .filter((_, i) => i !== index)
        .map((module, i) => ({
          ...module,
          displayOrder: i + 1,
        }))
    );
  }

  // Update additional information
  function handleAdditionalChange(event) {
    const { name, value } = event.target;

    setAdditionalInfo((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Validate and prepare form data
  function handleSubmit(event) {
    event.preventDefault();

    if (formData.endDate < formData.startDate) {
      alert("End date cannot be earlier than start date.");
      return;
    }

    if (employeeType === "new" && !formData.newTraineeName.trim()) {
      alert("Please enter the new employee name.");
      return;
    }

    if (
      employeeType === "existing" &&
      formData.employeeSelectionType === "SelectEmployees" &&
      formData.selectedEmployeeIds.length === 0
    ) {
      alert("Please select at least one employee.");
      return;
    }

    const payload = {
      ...formData,
      ...additionalInfo,

      departmentId: Number(formData.departmentId),
      trainerEmployeeId: Number(formData.trainerEmployeeId),
      trainingDuration: Number(formData.trainingDuration),
      estimatedCost: Number(formData.estimatedCost),
      planYear: Number(formData.planYear),

      categoryId: Number(formData.categoryId || 0),

      isExistingEmployee: employeeType === "existing",

      trainedToEmployeeId:
        employeeType === "existing" &&
        formData.selectedEmployeeIds.length === 1
          ? Number(formData.selectedEmployeeIds[0])
          : 0,

      modules: modules.map((module, index) => ({
        ...module,
        durationHours: Number(module.durationHours || 0),
        displayOrder: index + 1,
        isExisting: employeeType === "existing",
      })),
    };

    console.log("Training form data:", payload);

    // Parent component will handle the next step.
    if (onSave) {
      onSave(payload);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      {/* New or existing employee */}
      <section className="rounded-lg border border-gray-200 bg-white p-4">
        <h3 className="mb-3 font-bold text-[#042e41]">
          {employeeType === "new"
            ? "New Employee Details"
            : "Select Existing Employees"}
        </h3>

        {employeeType === "new" ? (
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-700">
              Employee Name *
            </label>

            <input
              name="newTraineeName"
              value={formData.newTraineeName}
              onChange={(event) =>
                setFormData((previous) => ({
                  ...previous,
                  newTraineeName: event.target.value,
                }))
              }
              placeholder="Enter employee name"
              className={inputClass}
              required
            />
          </div>
        ) : (
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-700">
              Select Employee *
            </label>

            <select
              value={formData.selectedEmployeeIds[0] || ""}
              onChange={(event) =>
                setFormData((previous) => ({
                  ...previous,
                  selectedEmployeeIds: event.target.value
                    ? [event.target.value]
                    : [],
                }))
              }
              className={inputClass}
              required
            >
              <option value="">Select Employee</option>

              {employees.map((employee) => (
                <option
                  key={employee.employeeId}
                  value={employee.employeeId}
                >
                  {employee.employeeName}
                </option>
              ))}
            </select>

            {employees.length === 0 && (
              <p className="mt-1 text-xs text-gray-500">
                Employee list will appear here after integration.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Shared training details */}
      <TrainingPlanDetails
        formData={formData}
        setFormData={setFormData}
      />

      {/* Training modules */}
      <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-gray-200 p-3">
          <h3 className="font-bold text-[#042e41]">
            Training Content / Modules
          </h3>

          <button
            type="button"
            onClick={handleAddModule}
            className="flex items-center gap-2 rounded-md bg-[#042e41] px-3 py-2 text-sm font-semibold text-white hover:bg-[#06445e]"
          >
            <FiPlus size={16} />
            Add Module
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-xs">
            <thead className="bg-[#e5eef2] text-[#042e41]">
              <tr>
                <th className="p-3">#</th>
                <th className="p-3">Module / Topic</th>
                <th className="p-3">Description</th>
                <th className="p-3">Duration (Hours)</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {modules.map((module, index) => (
                <tr key={index}>
                  <td className="p-2">{index + 1}</td>

                  <td className="p-2">
                    <input
                      value={module.moduleTopic}
                      onChange={(event) =>
                        handleModuleChange(
                          index,
                          "moduleTopic",
                          event.target.value
                        )
                      }
                      placeholder="Module name"
                      className={inputClass}
                    />
                  </td>

                  <td className="p-2">
                    <input
                      value={module.description}
                      onChange={(event) =>
                        handleModuleChange(
                          index,
                          "description",
                          event.target.value
                        )
                      }
                      placeholder="Description"
                      className={inputClass}
                    />
                  </td>

                  <td className="p-2">
                    <input
                      type="number"
                      min="0"
                      value={module.durationHours}
                      onChange={(event) =>
                        handleModuleChange(
                          index,
                          "durationHours",
                          event.target.value
                        )
                      }
                      className={inputClass}
                    />
                  </td>

                  <td className="p-2">
                    <button
                      type="button"
                      onClick={() => handleDeleteModule(index)}
                      className="rounded p-2 text-red-500 hover:bg-red-50"
                      title="Delete module"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}

              {modules.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="p-5 text-center text-gray-500"
                  >
                    No modules added. Click Add Module to start.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Additional information */}
      <section className="rounded-lg border border-gray-200 bg-white p-4">
        <div className="mb-4 flex items-center gap-2">
          <FiFileText size={18} className="text-[#042e41]" />

          <h3 className="font-bold text-[#042e41]">
            Additional Information
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-700">
              Pre-requisite
            </label>

            <textarea
              name="prerequisite"
              value={additionalInfo.prerequisite}
              onChange={handleAdditionalChange}
              rows={3}
              placeholder="Enter prerequisites"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-700">
              Remarks
            </label>

            <textarea
              name="remarks"
              value={additionalInfo.remarks}
              onChange={handleAdditionalChange}
              rows={3}
              placeholder="Enter remarks"
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-gray-700">
              Post Training Evaluation
            </label>

            <textarea
              name="postTrainingEvaluation"
              value={additionalInfo.postTrainingEvaluation}
              onChange={handleAdditionalChange}
              rows={2}
              placeholder="Enter evaluation method"
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Form buttons */}
      <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
        >
          <FiX size={16} />
          Cancel
        </button>

        <button
          type="submit"
          className="flex items-center gap-2 rounded-lg bg-[#042e41] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#06445e]"
        >
          <FiSave size={16} />
          Save Training Plan
        </button>
      </div>

    </form>
  );
}

export default NewEmployeeTrainingForm;
