
import { useState } from "react";
import { FiFileText, FiPlus } from "react-icons/fi";
import Modal from "../../components/Modal";
import TrainingForm from "./TrainingForm";

function TrainingPlanDetails({
  formData,
  setFormData,
  trainingTitles = [],
  employees = [],
  excludedEmployeeIds = [],
}) {
const [formOpen, setFormOpen] = useState(false);
const inputClass =
  "w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 shadow-sm transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#042e41] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#042e41]/10";
  const labelClass =
    "mb-1.5 block text-xs font-semibold tracking-wide text-slate-600";
  const departments = Array.from(
    new Map(
      employees
        .filter(
          (employee) =>
            employee.DepartmentId != null && employee.DepartmentName
        )
        .map((employee) => [
          Number(employee.DepartmentId),
          {
            id: Number(employee.DepartmentId),
            name: employee.DepartmentName,
          },
        ])
    ).values()
  );
  const designations = Array.from(
    new Map(
      employees
        .filter(
          (employee) =>
            Number(employee.DepartmentId) === Number(formData.departmentId) &&
            employee.DesignationId != null &&
            employee.DesignationName
        )
        .map((employee) => [
          Number(employee.DesignationId),
          {
            id: Number(employee.DesignationId),
            name: employee.DesignationName,
          },
        ])
    ).values()
  );
  const trainerOptions = employees.filter(
    (employee) =>
      !excludedEmployeeIds.some(
        (employeeId) => Number(employeeId) === Number(employee.EmployeeId)
      )
  );

  // Update form values
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Update Yes/No and training mode selections
  function handleRadioChange(name, value) {
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }


  function handleSaveTraining(newTraining) {
    if (newTraining?.title) {
      setFormData((previous) => ({
        ...previous,
        trainingTitle: previous.trainingTitle || newTraining.title,
      }));
    }
    setFormOpen(false);
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_30px_rgba(4,46,65,0.07)]">

      {/* Section heading */}
      <div className="border-b border-slate-100 bg-gradient-to-r from-[#042e41]/[0.06] via-white to-white px-5 py-5 sm:px-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#042e41] text-white shadow-sm">
            <FiFileText className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#042e41] sm:text-lg">
              Training Plan Details
            </h3>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Add the main details, schedule, and goals for this training plan.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-x-5 gap-y-6 p-5 sm:p-6 lg:grid-cols-2 2xl:grid-cols-4">

        {/* Column 1 */}
        <div className="space-y-4 rounded-xl bg-slate-50/60 p-4 sm:p-5">
          
          <div>
            <label className={labelClass}>
              Training Title <span className="text-red-600">*</span>
            </label>

            <div className="flex items-center gap-2">
              <select
                name="trainingTitle"
                value={formData.trainingTitle}
                onChange={handleChange}
                className={`${inputClass} min-w-0 flex-1`}
                required
              >
                <option value="">Select Training Title</option>

                {trainingTitles.map((item) => (
                  <option key={item.TileId} value={item.TileName}>
                    {item.TileName}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setFormOpen(true)}
                title="Add Training Plan"
                className="addButton flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg text-white shadow-sm transition hover:bg-[#06445e] focus:outline-none"
              >
                <FiPlus size={18} />
              </button>
            </div>
          </div>



          <div>
            <label className={labelClass}>
              Training Type <span className="text-red-600">*</span>
            </label>
            <select
              name="trainingType"
              value={formData.trainingType}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Select Type</option>
              <option value="Technical">Technical</option>
              <option value="Induction">Induction</option>
              <option value="Compliance">Compliance</option>
              <option value="Safety">Safety</option>
              <option value="Soft Skills">Soft Skills</option>
              <option value="Management">Management</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>
              Training Mode <span className="text-red-600">*</span>
            </label>
            <div className="flex flex-wrap gap-2 pt-1">
              {["Online", "Offline", "Hybrid"].map((mode) => (
                <label
                  key={mode}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition hover:border-[#042e41]/40 hover:bg-[#042e41]/[0.03]"
                >
                  <input
                    type="radio"
                    name="trainingMode"
                    value={mode}
                    checked={formData.trainingMode === mode}
                    onChange={() =>
                      handleRadioChange("trainingMode", mode)
                    }
                    className="accent-[#042e41]"
                  />
                  {mode}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass}>Start Date <span className="text-red-600">*</span></label>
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
            <label className={labelClass}>End Date <span className="text-red-600">*</span></label>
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
        </div>

        {/* Column 2 */}
        <div className="space-y-4 rounded-xl bg-slate-50/60 p-4 sm:p-5">
          <div>
            <label className={labelClass}>Department <span className="text-red-600">*</span></label>
            <select
              name="departmentId"
              value={formData.departmentId}
              onChange={(event) =>
                setFormData((previous) => ({
                  ...previous,
                  departmentId: event.target.value,
                  selectionDepartmentId: event.target.value
                    ? Number(event.target.value)
                    : null,
                  selectionDesignationId: null,
                }))
              }
              className={inputClass}
              required
            >
              <option value="">Select Department</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Designation</label>
            <select
              name="selectionDesignationId"
              value={formData.selectionDesignationId || ""}
              onChange={(event) =>
                setFormData((previous) => ({
                  ...previous,
                  selectionDesignationId: event.target.value
                    ? Number(event.target.value)
                    : null,
                }))
              }
              className={inputClass}
              disabled={!formData.departmentId}
            >
              <option value="">Select Designation</option>
              {designations.map((designation) => (
                <option key={designation.id} value={designation.id}>
                  {designation.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Category <span className="text-red-600">*</span></label>
            <select
              name="categoryName"
              value={formData.categoryName}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Select Category</option>
              <option value="Software Skills">Software Skills</option>
              <option value="Technical Skills">Technical Skills</option>
              <option value="Communication">Communication</option>
              <option value="Safety">Safety</option>
              <option value="Compliance">Compliance</option>
              <option value="Leadership">Leadership</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Training Provider</label>
            <input
              name="trainingProvider"
              value={formData.trainingProvider}
              onChange={handleChange}
              placeholder="Enter provider"
              className={`${inputClass} resize-y`}
            />
          </div>

          <div>
            <label className={labelClass}>
              Training Duration <span className="text-red-600">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                name="trainingDuration"
                min="1"
                value={formData.trainingDuration}
                onChange={handleChange}
                className={inputClass}
                required
              />
              <select
                name="durationUnit"
                value={formData.durationUnit}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="Days">Days</option>
                <option value="Hours">Hours</option>
                <option value="Weeks">Weeks</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Location / Venue</label>
            <input
              name="locationVenue"
              value={formData.locationVenue}
              onChange={handleChange}
              placeholder="Enter venue"
              className={`${inputClass} resize-y`}
            />
          </div>

          <div>
            <label className={labelClass}>Estimated Cost (₹)</label>
            <input
              type="number"
              name="estimatedCost"
              min="0"
              value={formData.estimatedCost}
              onChange={handleChange}
              className={`${inputClass} resize-y`}
            />
          </div>
        </div>

        {/* Column 3 */}
        <div className="space-y-4 rounded-xl bg-slate-50/60 p-4 sm:p-5">
          <div>
            <label className={labelClass}>Trainer / Faculty <span className="text-red-600">*</span></label>
            <select
              name="trainerEmployeeId"
              value={formData.trainerEmployeeId}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Select Trainer</option>
              {trainerOptions.map((employee) => (
                <option key={employee.EmployeeId} value={employee.EmployeeId}>
                  {employee.EmployeeName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Training Priority <span className="text-red-600">*</span></label>
            <select
              name="trainingPriority"
              value={formData.trainingPriority}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Training Status <span className="text-red-600">*</span></label>
            <select
              name="trainingStatus"
              value={formData.trainingStatus}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="Planned">Planned</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Ongoing">Ongoing</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Assessment Required</label>
            <div className="flex flex-wrap gap-2 pt-1">
              {[true, false].map((value) => (
                <label
                  key={String(value)}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition hover:border-[#042e41]/40 hover:bg-[#042e41]/[0.03]"
                >
                  <input
                    type="radio"
                    checked={formData.assessmentRequired === value}
                    onChange={() =>
                      handleRadioChange("assessmentRequired", value)
                    }
                    className="accent-[#042e41]"
                  />
                  {value ? "Yes" : "No"}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass}>Certification Required</label>
            <div className="flex flex-wrap gap-2 pt-1">
              {[true, false].map((value) => (
                <label
                  key={String(value)}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition hover:border-[#042e41]/40 hover:bg-[#042e41]/[0.03]"
                >
                  <input
                    type="radio"
                    checked={formData.certificationRequired === value}
                    onChange={() =>
                      handleRadioChange("certificationRequired", value)
                    }
                    className="accent-[#042e41]"
                  />
                  {value ? "Yes" : "No"}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass}>Plan Year <span className="text-red-600">*</span></label>
            <select
              name="planYear"
              value={formData.planYear}
              onChange={handleChange}
              className={inputClass}
              required
            >
              {Array.from({ length: 7 }, (_, index) => {
                const year = new Date().getFullYear() - 2 + index;
                return (
                  <option key={year} value={year}>
                    {year}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Column 4 */}
        <div className="space-y-4 rounded-xl bg-slate-50/60 p-4 sm:p-5">
          <div>
            <label className={labelClass}>Training Description</label>
            <textarea
              name="trainingDescription"
              value={formData.trainingDescription}
              onChange={handleChange}
              rows={3}
              placeholder="Enter training description"
              className={`${inputClass} resize-y`}
            />
          </div>

          <div>
            <label className={labelClass}>Training Objectives</label>
            <textarea
              name="trainingObjectives"
              value={formData.trainingObjectives}
              onChange={handleChange}
              rows={3}
              placeholder="What should employees learn?"
              className={`${inputClass} resize-y`}
            />
          </div>

          <div>
            <label className={labelClass}>Target Audience</label>
            <textarea
              name="targetAudience"
              value={formData.targetAudience}
              onChange={handleChange}
              rows={3}
              placeholder="Who should attend?"
              className={`${inputClass} resize-y`}
            />
          </div>
        </div>

      </div>
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title="Add Training Plan"
        subtitle="Enter training details and schedule employee training programs."
        maxWidth="max-w-3xl"
      >
        <TrainingForm
          onSave={handleSaveTraining}
          onClose={() => setFormOpen(false)}
        />
      </Modal>
    </section>
  );
}

export default TrainingPlanDetails;
