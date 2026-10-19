import { useState, useEffect } from "react";
import {
  FiFileText,
  FiTrash2,
  FiSave,
  FiX,
} from "react-icons/fi";

import TrainingPlanDetails from "./TrainingPlanDetails";
import { AddTrainingContentModuleApi, GetTrainingContentModulesApi, TrainingModel } from "../../../Api/hrms";
import { useAuth } from '../../../hook/AuthContext';
import { getAllEmployeeListApi } from '../../../Api/hrms';
import { Plus } from "lucide-react";
import Modal from "../../components/Modal";
import { toast } from 'react-toastify';
import { getTrainingTitles } from "../../app/features/trainingTitleSlice";
import { useDispatch, useSelector} from "react-redux";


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
  selectionDepartmentId: null,
  selectionDesignationId: null,
  newTraineeName:"",
  trainedToEmployeeId: 0,
  selectedEmployeeIds: null,
  mobileNumber: "",
  dob: "",
  trainingModuleId: 0,
  moduleTopic: "",
  moduleDescription: "",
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
  const [employeeList, setEmployeeList] = useState(employees);
  const [Contentmodules, setContentModules] = useState([]);
  const [isAddModuleOpen, setIsAddModuleOpen] = useState(false);
  const [isSavingModule, setIsSavingModule] = useState(false);
  const [moduleMessage, setModuleMessage] = useState({
    type: "",
    text: "",
  });

  const [newModule, setNewModule] = useState({
    moduleTopic: "",
    description: "",
  });  
  
  const { user } = useAuth();
  const dispatch = useDispatch();
  const { data: trainingTitles } = useSelector((state) => state.trainingTitle);

  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const userId = user?.UserId;

useEffect(() => {
  if (companyId && branchId) {
    dispatch(
      getTrainingTitles({
        companyId: Number(companyId),
        branchId: Number(branchId),
      })
    );
  }
}, [dispatch, companyId, branchId]);

  const handleSaveNewModule = async () => {
  if (!newModule.moduleTopic.trim()) {
    setModuleMessage({
      type: "error",
      text: "Please enter the module name.",
    });
    return;
  }

  const payload = {
    moduleId: 0,
    moduleTopic: newModule.moduleTopic.trim(),
    description: newModule.description.trim(),
    companyId: Number(companyId),
    branchId: Number(branchId),
    createdBy: Number(userId),
  };

  try {
    setIsSavingModule(true);
    setModuleMessage({ type: "", text: "" });

    await AddTrainingContentModuleApi(payload);

    toast.success("Training module added successfully!");
    
    await fetchContentModules();
     setModuleMessage({
      type: "success",
      text: "Training module added successfully!",
    });

     setTimeout(() => {
      setIsAddModuleOpen(false);
      setModuleMessage({ type: "", text: "" });
    }, 1200);

  } catch (error) {

   toast.error(
  error.response?.data?.message ||
  "Failed to add training module."
);

     setModuleMessage({
      type: "error",
      text:
        error.response?.data?.message ||
        "Failed to save training module. Please try again.",
    });
  } finally {
    setIsSavingModule(false);
  }
};

  const handleCloseModuleModal = () => {
  setIsAddModuleOpen(false);

  setModuleMessage({
    type: "",
    text: "",
  });

  setNewModule({
    moduleTopic: "",
    description: "",
  });
};

const handleAddModule = () => {
  setNewModule({
    moduleTopic: "",
    description: "",
  });

  setIsAddModuleOpen(true);
};


const fetchContentModules = async () => {
  if (!companyId || !branchId) return;

  try {
    const response = await GetTrainingContentModulesApi(
      companyId,
      branchId
    );

    if (response?.status === 1) {
      setContentModules(response.data || []);
    } else {
      setContentModules([]);
    }
  } catch (error) {
    toast.error(
  error.response?.data?.message ||
  "Failed to fetch training modules."
);
    setContentModules([]);
  }
};

useEffect(() => {
  fetchContentModules();
}, [companyId, branchId]);


  useEffect(() => {
    if (!companyId || !branchId) return;

   let cancelled = false;

  const fetchEmployees = async () => {
    try {
      const response = await getAllEmployeeListApi({
        companyId,
        branchId,
      });
    
      const employeeData = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response?.data?.data)
          ? response.data.data
          : Array.isArray(response)
            ? response
            : [];

      if (!cancelled) {
         setEmployeeList(employeeData);
      }
    } catch (error) {
      if (!cancelled) {
        toast.error("All Employee List API Error:", error);
        setEmployeeList([]);
      }
    }
  };

  fetchEmployees();

  return () => {
    cancelled = true;
  };
}, [companyId, branchId]);

  useEffect(() => {
    const selectedTrainer = employeeList.find(
      (employee) =>
        Number(employee.EmployeeId) === Number(formData.trainerEmployeeId)
    );

    setModules((previous) =>
      previous.map((module) => ({
        ...module,
        trainerEmployeeId: selectedTrainer
          ? Number(formData.trainerEmployeeId)
          : 0,
        trainerName: selectedTrainer?.EmployeeName || "",
      }))
    );
  }, [formData.trainerEmployeeId, employeeList]);

  useEffect(() => {
    if (
      formData.trainerEmployeeId &&
      formData.selectedEmployeeIds?.some(
        (employeeId) =>
          Number(employeeId) === Number(formData.trainerEmployeeId)
      )
    ) {
      setFormData((previous) => ({
        ...previous,
        trainerEmployeeId: "",
      }));
    }
  }, [formData.selectedEmployeeIds, formData.trainerEmployeeId]);

  const [additionalInfo, setAdditionalInfo] = useState({
    prerequisite: "",
    remarks: "",
    postTrainingEvaluation: "",
  });

  const inputClass = "w-full inputBox rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#042e41]";

  function handleModuleChange(index, field, value) {
    setModules((previous) =>
      previous.map((module, i) =>
        i === index ? { ...module, [field]: value } : module
      )
    );
  }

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

  function handleAdditionalChange(event) {
    const { name, value } = event.target;

    setAdditionalInfo((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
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
      (!formData.selectedEmployeeIds ||
        formData.selectedEmployeeIds.length === 0)
    ) {
      alert("Please select at least one employee.");
      return;
    }

    const payload = {
      planId: 0,
      ...formData,

      departmentId: Number(formData.departmentId),
      selectionDepartmentId: formData.selectionDepartmentId != null
        ? Number(formData.selectionDepartmentId)
        : null,
      selectionDesignationId: formData.selectionDesignationId != null
        ? Number(formData.selectionDesignationId)
        : null,
      trainerEmployeeId: Number(formData.trainerEmployeeId),

      trainedToEmployeeId:
        employeeType === "existing"
          ? Number(formData.selectedEmployeeIds?.[0] || 0)
          : 0,

      trainingDuration: Number(formData.trainingDuration),
      estimatedCost: Number(formData.estimatedCost),
      planYear: Number(formData.planYear),
      categoryId: Number(formData.categoryId || 0),

      prerequisite: additionalInfo.prerequisite,
      remarks: additionalInfo.remarks,
      postTrainingEvaluation: additionalInfo.postTrainingEvaluation,

      newTraineeName:
        employeeType === "new"
          ? formData.newTraineeName.trim()
          : null,

      mobileNumber:
        employeeType === "new"
          ? formData.mobileNumber
          : null,

      dob:
        employeeType === "new"
          ? formData.dob || null
          : null,
   

      isExistingEmployee: employeeType === "existing",

      modules: modules.map((module, index) => ({
        trainingModuleId: Number(module.trainingModuleId || 0),
        moduleTopic: module.moduleTopic,
        description: module.description,
        trainerEmployeeId: Number(module.trainerEmployeeId || 0),
        trainerName: module.trainerName || "",
        traineeEmployeeId: Number(module.traineeEmployeeId || 0),
        employeeName: module.employeeName || "",
        durationHours: Number(module.durationHours || 0),
        isExisting: Number(module.trainingModuleId) > 0,
        displayOrder: index + 1,
      })),

       companyId: Number(companyId),
       branchId: Number(branchId),
       createdBy: Number(userId),
    };

    console.log("Training API Payload:", payload);

    try {

      const response = await TrainingModel(payload);

      console.log("Training API Response:", response);

      alert("Training plan saved successfully!");

      if (onSave) {
        onSave(response);
      }

      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error("Training API Error:", error);
      console.error("Backend Error:", error.response?.data);

      alert(
        error.response?.data?.message ||
          error.response?.data?.title ||
          "Failed to save training plan. Please check the console."
      );
    }
  }


  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <section className="rounded-lg border border-gray-200 bg-white p-4">
        <h3 className="mb-3 font-bold text-[#042e41]">
          {employeeType === "new"
            ? "New Employee Details"
            : "Select Existing Employees"}
        </h3>

        {employeeType === "new" ? (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
    <div>
      <label className="mb-1 block text-xs font-semibold text-gray-700">
        Employee Name <span className="text-red-600">*</span>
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
  
    <div>
      <label className="mb-1 block text-xs font-semibold text-gray-700">
        Mobile Number <span className="text-red-600">*</span>
      </label>

      <input
        type="tel"
        name="mobileNumber"
        value={formData.mobileNumber || ""}
        onChange={(event) =>
          setFormData((previous) => ({
            ...previous,
            mobileNumber: event.target.value,
          }))
        }
        placeholder="Enter mobile number"
        maxLength={10}
        className={inputClass}
        required
      />
    </div>

    <div>
      <label className="mb-1 block text-xs font-semibold text-gray-700">
        Date of Birth <span className="text-red-600">*</span>
      </label>

      <input
        type="date"
        name="dob"
        value={formData.dob || ""}
        onChange={(event) =>
          setFormData((previous) => ({
            ...previous,
            dob: event.target.value,
          }))
        }
        className={inputClass}
        required
      />
    </div>
  </div>

        ) : (
         
<div>
  <label className="mb-1 block text-xs font-semibold text-gray-700">
    Select Employee <span className="text-red-600">*</span>
  </label>

  <select
    value={formData.selectedEmployeeIds?.[0] || ""}
    onChange={(event) =>
      setFormData((previous) => ({
        ...previous,
        selectedEmployeeIds: event.target.value
          ? [Number(event.target.value)]
          : [],
      }))
    }
    className={inputClass}
    required
  >
    <option value="">Select Employee</option>

    {employeeList.map((employee) => (
      <option
        key={employee.EmployeeId}
        value={employee.EmployeeId}
      >
        {employee.EmployeeName} ({employee.EmployeeCode})
      </option>
    ))}
  </select>

    {employeeList.length === 0 && (
      <p className="mt-1 text-xs text-gray-500">
        No employees found.
      </p>
    )}
</div>

        )}
      </section>

              <TrainingPlanDetails
            formData={formData}
            setFormData={setFormData}
            trainingTitles={trainingTitles}
            employees={employeeList}
            excludedEmployeeIds={formData.selectedEmployeeIds || []}
          />

          <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-3">
          <h3 className="font-bold text-[#042e41]">
            Training Content / Modules
          </h3>
          <button
            type="button"
            onClick={handleAddModule}
            className="addButton inline-flex items-center gap-2 rounded-lg bg-[#042e41] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#06445c] focus:outline-none focus:ring-2 focus:ring-[#042e41] focus:ring-offset-2"
          >
            <Plus size={18} />
            Add Module
          </button>
        </div>


        <Modal
          isOpen={isAddModuleOpen}
          onClose={handleCloseModuleModal}
          title="Add Training Module"
          subtitle="Add a new reusable training content module"
          maxWidth="max-w-xl"
        >
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-[#042e41]">
                Module / Topic <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                value={newModule.moduleTopic}
                onChange={(e) =>
                  setNewModule((prev) => ({
                    ...prev,
                    moduleTopic: e.target.value,
                  }))
                }
                placeholder="Enter module name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#042e41]">
                Description
              </label>

              <textarea
                value={newModule.description}
                onChange={(e) =>
                  setNewModule((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Enter module description"
                rows={3}
                className={inputClass}
              />
            </div>

            {moduleMessage.text && (
              <div
                role="alert"
                className={`mt-4 rounded-lg border px-4 py-3 text-sm font-medium ${
                  moduleMessage.type === "success"
                    ? "border-green-200 bg-green-50 text-green-700"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {moduleMessage.type === "success" ? "✓ " : "⚠ "}
                {moduleMessage.text}
              </div>
            )}
            <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
              <button
                type="button"
                onClick={() => setIsAddModuleOpen(false)}
                disabled={isSavingModule}
                className="rounded-lg border addButton border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

                <button
                  type="button"
                  onClick={handleSaveNewModule}
                  disabled={isSavingModule}
                  className="rounded-lg bg-[#042e41] px-5 py-2 text-white
                            disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSavingModule ? "Saving..." : "Save Module"}
                </button>
            </div>
          </div>
        </Modal>

  <div className="border-b border-gray-100 p-3">
    <select
      value={modules[0]?.trainingModuleId || ""}
      onChange={(event) => {
        const selectedModule = Contentmodules.find(
          (item) => item.ModuleId === Number(event.target.value)
        );

        if (!selectedModule) {
          setModules([]);
          return;
        }

        const selectedTrainer = employeeList.find(
          (employee) =>
            Number(employee.EmployeeId) ===
            Number(formData.trainerEmployeeId)
        );

        setModules([
          {
            trainingModuleId: selectedModule.ModuleId,
            moduleTopic: selectedModule.ModuleTopic,
            description: selectedModule.Description || "",
            durationHours: 1,
            trainerName: selectedTrainer?.EmployeeName || "",
            trainerEmployeeId: Number(formData.trainerEmployeeId || 0),
            traineeEmployeeId: 0,
            employeeName: "",
            isExisting: true,
            displayOrder: 1,
          },
        ]);
      }}
      className={inputClass}
    >
      <option value="">Select Training Module</option>

      {Contentmodules.map((item) => (
        <option key={item.ModuleId} value={item.ModuleId}>
          {item.ModuleTopic}
        </option>
      ))}
    </select>
  </div>

  <div className="overflow-x-auto">
    <table className="w-full min-w-[650px] text-left text-xs">
      <thead className="bg-[#e5eef2] text-[#042e41]">
        <tr>
          <th className="p-3">#</th>
          <th className="p-3">Module / Topic</th>
          <th className="p-3">Description</th>
          <th className="p-3">Trainer Name</th>
          <th className="p-3">Duration (Hours)</th>
          <th className="p-3">Action</th>
        </tr>
      </thead>

      <tbody className="divide-y divide-gray-100">
        {modules.map((module, index) => (
          <tr key={index}>
            <td className="p-2">{index + 1}</td>
            <td className="p-2">
              <span className="font-medium text-gray-800">
                {module.moduleTopic}
              </span>
            </td>

            <td className="p-2">
              <input
                value={module.description || ""}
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
                type="text"
                value={module.trainerName || ""}
                onChange={(event) =>
                  handleModuleChange(
                    index,
                    "trainerName",
                    event.target.value
                  )
                }
                placeholder="Trainer name"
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
                className="rounded p-2 text-red-500 transition hover:bg-red-50"
                title="Delete module"
                aria-label={`Delete ${module.moduleTopic}`}
              >
                <FiTrash2 size={16} />
              </button>
            </td>
          </tr>
        ))}

        {modules.length === 0 && (
          <tr>
            <td
              colSpan={6}
              className="p-5 text-center text-gray-500"
            >
              Select a training module from the dropdown above.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
</section>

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

      <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="flex  addButton items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
        >
          <FiX size={16} />
          Cancel
        </button>

        <button
          type="submit"
          className="flex addButton items-center gap-2 rounded-lg bg-[#042e41] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#06445e]"
        >
          <FiSave size={16} />
          Save Training Plan
        </button>
      </div>

    </form>
  );
}

export default NewEmployeeTrainingForm;
