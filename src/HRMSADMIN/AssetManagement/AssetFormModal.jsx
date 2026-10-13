
import Modal from "../../components/Modal";

export default function AssetFormModal({
  isOpen,
  editingAsset,
  form,
  setForm,
  employees = [],
  employeeLoading = false,
  onSave,
  onClose,
}) {
  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => {
      const updated = { ...previous, [name]: value };

      return updated;
    });
  };

  // Find employee using the numeric EmployeeId.
  const handleEmployeeChange = (e) => {
    const selectedEmployeeId = e.target.value;

    const selectedEmployee = employees.find(
      (employee) =>
        String(employee.EmployeeId) === selectedEmployeeId
    );

    setForm((previous) => ({
      ...previous,

      employeeId: selectedEmployee
        ? String(selectedEmployee.EmployeeId)
        : "",

      employee: selectedEmployee?.EmployeeName || "",
      department: selectedEmployee?.DepartmentName || "",
      designation: selectedEmployee?.DesignationName || "",

      status: selectedEmployee ? "Assigned" : "Available",
    }));
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#042e41] focus:ring-2 focus:ring-[#042e41]/10";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingAsset ? "Edit Asset" : "Add New Asset"}
      subtitle="Manage company assets and employee assignments."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={onSave} className="space-y-4">

        {/* Asset Name */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Asset Name <span className="text-red-500">*</span>
          </label>

          <input
            required
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Dell Latitude 5440"
            className={inputClass}
          />
        </div>

        {/* Category */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Category <span className="text-red-500">*</span>
          </label>

          <select
            required
            name="category"
            value={form.category}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="Laptop">Laptop</option>
            <option value="Desktop">Desktop</option>
            <option value="Monitor">Monitor</option>
            <option value="Mobile">Mobile</option>
            <option value="Accessories">Accessories</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Serial Number */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Serial Number <span className="text-red-500">*</span>
          </label>

          <input
            required
            name="serialNumber"
            value={form.serialNumber}
            onChange={handleChange}
            placeholder="Enter unique serial number"
            className={inputClass}
          />
        </div>

        {/* Employee ID Dropdown */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Employee ID
          </label>

        <select
          name="employeeId"
          value={form.employeeId}
          disabled={employeeLoading}
          onChange={handleEmployeeChange}
          className={inputClass}
        >
          <option value="">
            {employeeLoading ? "Loading employees..." : "Select Employee"}
          </option>

          {employees.map((employee) => (
            <option
              key={employee.EmployeeId}
              value={String(employee.EmployeeId)}
            >
              {employee.EmployeeId} - {employee.EmployeeName}
            </option>
          ))}
        </select>


          {!employeeLoading && employees.length === 0 && (
            <p className="mt-1 text-xs text-red-500">
              No employees available. Please check the employee API.
            </p>
          )}
        </div>

        {/* Employee Details - Auto-filled */}
        {form.employeeId && (
          <div className="grid grid-cols-1 gap-4 rounded-lg border border-gray-100 bg-gray-50 p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-gray-500">Employee Name</p>
              <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                {form.employee || "N/A"}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Department</p>
              <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                {form.department || "N/A"}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Designation</p>
              <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                {form.designation || "N/A"}
              </p>
            </div>
          </div>
        )}

        {/* Issue Date */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Issue Date
          </label>

          <input
            type="date"
            name="issueDate"
            value={form.issueDate}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        {/* Asset Status */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Status
          </label>

          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="Available">Available</option>
            <option value="Assigned">Assigned</option>
            <option value="Under Repair">Under Repair</option>
            <option value="Returned">Returned</option>
          </select>
        </div>

        {/* Form Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="rounded-lg bg-[#042e41] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#06445c]"
          >
            {editingAsset ? "Save Changes" : "Add Asset"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
