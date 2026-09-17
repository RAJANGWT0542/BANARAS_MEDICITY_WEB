import { useEffect, useState } from "react";
import { FiMenu, FiCalendar } from "react-icons/fi";
import Select from "react-select";
import {
  craeteMachineIntegrationdataApi,
  getAllActiveUsresApi,
  getAllClientApi,
} from "../../../Api/kaizen";
import { useKAuth } from "../../../hook/KAuthContext";
import { toast } from "react-toastify";

function LabMachineForm() {
  const [clientOptions, setClientOptions] = useState([]);
  const [assignToOptions, setAssignToOptions] = useState([]);
  const [loadingAssignees, setLoadingAssignees] = useState(false);
  const [loadingClients, setLoadingClients] = useState(false);
  const {refreshApp} = useKAuth()

  // ---------- Form State ----------
  const [formData, setFormData] = useState({
    clientId: null,
    clientName: "",
    labMachineName: "",
    machineType: "Bi-Directional",
    departmentName: "Hematology",
    engineerId: null,
    engineerName: "",
    integrationCompletionDate: "",
    status: "Active",
    manufacturer: "",
    modelNo: "",
    serialNo: "",
    communicationProtocol: "ASTM",
    ipAddressPort: "",
    remarks: "",
    machineDoument: "",
  });

  useEffect(() => {
    loadClients();
    loadAssignees();
  }, []);

  // =====================================================
  // LOAD CLIENTS
  // =====================================================
  const loadClients = async () => {
    setLoadingClients(true);
    try {
      const response = await getAllClientApi();
      const clients = Array.isArray(response)
        ? response
        : response?.data || [];

      const options = clients.map((client) => ({
        value: client.id ?? client.accountId ?? client.Id,
        label:
          client.name ??
          client.accountName ??
          client.clientName ??
          client.Name,
        ...client,
      }));

      setClientOptions(options);
    } catch (error) {
      console.error("Failed to load clients:", error);
      setClientOptions([]);
    } finally {
      setLoadingClients(false);
    }
  };

  // =====================================================
  // LOAD ENGINEERS / ASSIGNEES
  // =====================================================
  const loadAssignees = async () => {
    setLoadingAssignees(true);
    try {
      const response = await getAllActiveUsresApi();
      const users = Array.isArray(response)
        ? response
        : response?.data || [];

      const options = users.map((user) => ({
        value: user.id ?? user.userId ?? user.Id,
        label:
          `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() ||
          user.name ||
          user.userName,
        firstName: user.firstName,
        lastName: user.lastName,
        ...user,
      }));

      setAssignToOptions(options);
    } catch (error) {
      console.error("Failed to load assignees:", error);
      setAssignToOptions([]);
    } finally {
      setLoadingAssignees(false);
    }
  };

  const handleClientChange = (selected) => {
    setFormData((prev) => ({
      ...prev,
      clientId: selected ? selected.value : null,
      clientName: selected ? selected.label : "",
    }));
  };

  const handleEngineerChange = (selected) => {
    setFormData((prev) => ({
      ...prev,
      engineerId: selected ? selected.value : null,
      engineerName: selected ? selected.label : "",
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTestApi = async () => {
    const payload = {
      clientId: Number(formData.clientId) || 0,
      clientName: formData.clientName,
      labMachineName: formData.labMachineName,
      machineType: formData.machineType,
      departmentName: formData.departmentName,
      engineerId: Number(formData.engineerId) || 0,
      engineerName: formData.engineerName,
      integrationCompletionDate: formData.integrationCompletionDate
        ? new Date(formData.integrationCompletionDate).toISOString()
        : null,
      status: formData.status,
      manufacturer: formData.manufacturer,
      modelNo: formData.modelNo,
      serialNo: formData.serialNo,
      communicationProtocol: formData.communicationProtocol,
      ipAddressPort: formData.ipAddressPort,
      remarks: formData.remarks,
      machineDoument: formData.machineDoument,
    };
    console.log("PAYLOAD:", payload);
    try {
      const response = await craeteMachineIntegrationdataApi(payload);
      console.log("API Response:", response);
      toast.success("Data Added Successfully",{
        position:"top-center"
      })
      refreshApp()

    } catch (error) {
      console.log("STATUS:", error.response?.status);
    }
  };

  // ---------- react-select shared styles ----------
  const selectStyles = {
    control: (base, state) => ({
      ...base,
      minHeight: "38px",
      fontSize: "0.875rem",
      borderRadius: "0.375rem",
      borderColor: state.isFocused ? "#3b82f6" : "#cbd5e1",
      boxShadow: state.isFocused ? "0 0 0 1px #3b82f6" : "none",
      "&:hover": {
        borderColor: state.isFocused ? "#3b82f6" : "#94a3b8",
      },
    }),
    placeholder: (base) => ({
      ...base,
      color: "#94a3b8",
      fontSize: "0.875rem",
    }),
    singleValue: (base) => ({
      ...base,
      color: "#334155",
      fontSize: "0.875rem",
    }),
    menu: (base) => ({
      ...base,
      fontSize: "0.875rem",
      zIndex: 50,
    }),
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1 ">
        <div className="flex items-start gap-4">
          <FiMenu className="mt-1 text-xl text-slate-700" />
          <div>
            <h1 className="text-lg font-bold text-slate-800">
              Add / Edit Lab Machine Integration
            </h1>
            <p className="text-xs text-slate-500">
              Configure lab machine integration details
            </p>
          </div>
        </div>
      </div>

      <div className=" rounded-md border border-slate-200 bg-white p-3 shadow-sm">
        {/* ================= ROW 1 ================= */}
        <div className="grid grid-cols-4 gap-5">
          {/* Client Name (react-select) */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Client Name <span className="text-red-500">*</span>
            </label>
            <Select
              options={clientOptions}
              value={
                clientOptions.find(
                  (opt) => opt.value === formData.clientId
                ) || null
              }
              onChange={handleClientChange}
              placeholder="Select client"
              isClearable
              isLoading={loadingClients}
              className="react-select"
              classNamePrefix="react-select"

            />
          </div>

          {/* Lab Machine Name */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Lab Machine Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="labMachineName"
              value={formData.labMachineName}
              onChange={handleChange}
              className="inputBox w-full px-2"
              placeholder="Enter machine name"
            />
          </div>

          {/* Machine Type */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              Machine Type <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-5 pt-1">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="radio"
                  name="machineType"
                  value="Uni-Directional"
                  checked={formData.machineType === "Uni-Directional"}
                  onChange={handleChange}
                />
                Uni-Directional
              </label>

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="radio"
                  name="machineType"
                  value="Bi-Directional"
                  checked={formData.machineType === "Bi-Directional"}
                  onChange={handleChange}
                />
                Bi-Directional
              </label>
            </div>
          </div>

          {/* Department Name */}
          <div>
  <label className="mb-1 block text-xs font-semibold text-slate-700">
    Department Name 
  </label>

  <Select
    name="departmentName"
    value={
      [
        { value: "Hematology", label: "Hematology" },
        { value: "Biochemistry", label: "Biochemistry" },
        { value: "Hormone", label: "Hormone" },
        { value: "Thyroid", label: "Thyroid" },
      ].find(
        (option) => option.value === formData.departmentName
      ) || null
    }
    onChange={(selectedOption) => {
      setFormData((previous) => ({
        ...previous,
        departmentName: selectedOption?.value || "",
      }));
    }}
    options={[
      { value: "Hematology", label: "Hematology" },
      { value: "Biochemistry", label: "Biochemistry" },
      { value: "Hormone", label: "Hormone" },
      { value: "Thyroid", label: "Thyroid" },
    ]}
    placeholder="Select department"
    isClearable
    className="react-select"
    classNamePrefix="react-select"
  />
</div>
        </div>

        {/* ================= ROW 2 ================= */}
        <div className="mt-4 grid grid-cols-4 gap-5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Manufacturer
            </label>
            <input
              type="text"
              name="manufacturer"
              value={formData.manufacturer}
              onChange={handleChange}
              className="inputBox w-full px-2"
              placeholder="Enter manufacturer"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Model No.
            </label>
            <input
              type="text"
              name="modelNo"
              value={formData.modelNo}
              onChange={handleChange}
              className="inputBox w-full px-2"
              placeholder="Enter model no."
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Serial No.
            </label>
            <input
              type="text"
              name="serialNo"
              value={formData.serialNo}
              onChange={handleChange}
              className="inputBox w-full px-2"
              placeholder="Enter serial no."
            />
          </div>

          {/* Engineer Name (react-select) */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Engineer Name 
            </label>
            <Select
              options={assignToOptions}
              value={
                assignToOptions.find(
                  (opt) => opt.value === formData.engineerId
                ) || null
              }
              onChange={handleEngineerChange}
              placeholder="Select engineer"
              isClearable
              isLoading={loadingAssignees}
              styles={selectStyles}
            />
          </div>
        </div>

        {/* ================= ROW 3 ================= */}
        <div className="mt-4 grid grid-cols-4 gap-5">
          <div>
  <label className="mb-1 block text-xs font-semibold text-slate-700">
    Communication Protocol 
  </label>

  <Select
    name="communicationProtocol"
    value={
      [
        { value: "ASTM", label: "ASTM" },
        { value: "HL7", label: "HL7" },
      ].find(
        (option) =>
          option.value === formData.communicationProtocol
      ) || null
    }
    onChange={(selectedOption) => {
      setFormData((previous) => ({
        ...previous,
        communicationProtocol: selectedOption?.value || "",
      }));
    }}
    options={[
      { value: "ASTM", label: "ASTM" },
      { value: "HL7", label: "HL7" },
    ]}
    placeholder="Select protocol"
    isClearable
    className="react-select"
    classNamePrefix="react-select"
  />
</div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              IP Address / Port
            </label>
            <input
              type="text"
              name="ipAddressPort"
              value={formData.ipAddressPort}
              onChange={handleChange}
              className="inputBox w-full px-2"
              placeholder="e.g. 192.168.1.100 : 9100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Integration Completion Date{" "}
              
            </label>
            <div className="relative">
              <input
                type="date"
                name="integrationCompletionDate"
                value={formData.integrationCompletionDate}
                onChange={handleChange}
                className="w-full rounded-md inputBox px-2"
              />
              <FiCalendar className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" />
            </div>
          </div>

          <div>
  <label className="mb-1 block text-xs font-semibold text-slate-700">
    Status 
  </label>

  <Select
    name="status"
    value={
      [
        { value: "Active", label: "Active" },
        { value: "Inactive", label: "Inactive" },
      ].find(
        (option) => option.value === formData.status
      ) || null
    }
    onChange={(selectedOption) => {
      setFormData((previous) => ({
        ...previous,
        status: selectedOption?.value || "",
      }));
    }}
    options={[
      { value: "Active", label: "Active" },
      { value: "Inactive", label: "Inactive" },
    ]}
    placeholder="Select status"
    isClearable
    className="react-select"
    classNamePrefix="react-select"
  />
</div>
        </div>

        {/* ================= REMARKS ================= */}
        <div className="mt-4">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Remarks
          </label>
          <textarea
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            rows="4"
            placeholder="Enter remarks (if any)..."
            className="textarea w-full px-2"
          />
        </div>

        {/* ================= ACTIONS ================= */}
        <div className="mt-4 flex justify-end gap-3">
          <button
            type="button"
            className="cancelButton px-4 py-2"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleTestApi}
            className="addButton px-4 py-2"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default LabMachineForm;