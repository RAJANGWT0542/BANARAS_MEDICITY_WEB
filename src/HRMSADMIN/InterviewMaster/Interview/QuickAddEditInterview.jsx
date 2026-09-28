import { useEffect, useState } from "react";
import { Minus } from "lucide-react";
import { getDepartments, saveCandidateInterviewApi } from "../../../../Api/hrms";
import { useAuth } from "../../../../hook/AuthContext";
import { toast } from "react-toastify";
import Modal from "../../../components/Modal";
import AddDeprtment from "../../Master/AddDeprtment";

const QuickAddEditInterview = () => {
  const {refreshApp,user} = useAuth()
  const [isAddNewDepartmentModal, setIsAddNewDepartmentModal] = useState(false);
  const [departmentList,setDepartmentList] = useState([])
  const [formData, setFormData] = useState({
    candidateName: "",
    mobileNumber: "",
    positionAppliedFor: "",
    department: "",
    interviewDate: "",
    interviewTime: "",
    interviewPanel: "",
    status: "Scheduled",
    remarks: "",
  });
  const companyId= user?.CompanyId
  const branchId= user?.BranchId
  const createdBy= user?.UserId

  const handleChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  useEffect(()=>{
    if(companyId && branchId){
    fetchDepartments()
    }
  },[companyId, branchId])
  const fetchDepartments = async () => {
    try {
      const response = await getDepartments(companyId, branchId);
      console.log("department list:",response)
      setDepartmentList(response?.data);
    } catch (error) {
      console.error("Error fetching departments:", error);
    }
  };

  


const buildInterviewPayload = (formData) => {
  const payload = {
    candidateName: formData.candidateName,
    positionAppliedFor: formData.positionAppliedFor,
    interviewDate: formData.interviewDate,
  interviewTime: formData.interviewTime
  ? `${formData.interviewTime}:00`
  : null,
    finalRecommendation: formData.status,
    otherRecommendation: formData.remarks || null,
    companyId: companyId,
    branchId: branchId,
    createdBy: createdBy,
    gender: null,
    dateOfBirth: null,
    mobileNumber: formData.mobileNumber,
    email: null,
    applicationDate: null,
    sourceOfApplication: null,
    currentLocation: null,
    expectedCTC: null,
    currentCTC: null,
    noticePeriod: null,
    totalExperienceYears: 0,
    totalExperienceMonths: 0,
    profilePhoto: null,

    departmentId: null,
    designationId: null,

    skillNames: null,

    education: [],
    experience: [],
    documents: [],
    assessments: [],
  };

  return payload;
};


const handleSave = async () => {
  const payload = buildInterviewPayload(formData);
  try {
    const response = await saveCandidateInterviewApi(payload);
    refreshApp();
    handleClear();
    toast.success("Interview Scheduled Successfully");
  } catch (error) {
    toast.error(error?.response?.data?.message,"error");
  }
};

  const handleClear = () => {
    const emptyData = {
      candidateName: "",
      positionAppliedFor: "",
      department: "",
       mobileNumber: "",
      interviewDate: "",
      interviewTime: "",
      interviewPanel: "",
      status: "Scheduled",
      remarks: "",
    };

    setFormData(emptyData);

    console.log("QUICK FORM CLEARED");
  };

  return (
    <div className="rounded-lg bg-white shadow-sm">

      {/* Panel Header */}
      <div className="flex items-center justify-between rounded-t-lg bg-[#eaf5fb] px-4 py-3">

        <h2 className="text-sm font-bold text-[#042e41]">
          Quick Add / Edit Interview
        </h2>

        <button
          type="button"
          className="text-slate-500 hover:text-[#042e41]"
        >
          <Minus size={18} />
        </button>

      </div>

      {/* Form */}
      <div className="space-y-3 p-4">

        {/* Candidate Name */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Candidate Name <span className="text-red-500">*</span>
          </label>

          <input
            type="text"
            value={formData.candidateName}
            onChange={(e) =>
              handleChange("candidateName", e.target.value)
            }
            placeholder="Enter candidate name"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#042e41]"
          />
        </div>

        {/* Position */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Position Applied For <span className="text-red-500">*</span>
          </label>

          <select
            value={formData.positionAppliedFor}
            onChange={(e) =>
              handleChange("positionAppliedFor", e.target.value)
            }
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#042e41]"
          >
            <option value="">Select Position</option>
            <option value="Staff Nurse">Staff Nurse</option>
            <option value="Lab Technician">Lab Technician</option>
            <option value="Pharmacist">Pharmacist</option>
            <option value="Software Developer">Software Developer</option>
            <option value="HR Executive">HR Executive</option>
          </select>
        </div>

        {/* Department */}
        <div className="flex flex-row items-end gap-3">
          {departmentList?.length > 0 && (
            <div className="flex-1">
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Department <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.department}
                onChange={(e) => handleChange('department', e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#042e41]"
              >
                <option value="">Select Department</option>
                {departmentList?.map((item) => (
                  <option key={item?.DepartmentId} value={item?.DepartmentId}>
                    {item?.DepartmentName}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
          onClick={()=>setIsAddNewDepartmentModal(true)}
            type="button"
            className="addButton px-3 py-2 rounded-md text-sm font-medium"
          >
            +
          </button>
        </div>

        {/* Date + Time */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Interview Date <span className="text-red-500">*</span>
            </label>

            <input
              type="date"
              value={formData.interviewDate}
              onChange={(e) =>
                handleChange("interviewDate", e.target.value)
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#042e41]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Interview Time <span className="text-red-500">*</span>
            </label>

            <input
              type="time"
              value={formData.interviewTime}
              onChange={(e) =>
                handleChange("interviewTime", e.target.value)
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#042e41]"
            />
          </div>

        </div>

        {/* Interview Panel */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Mobile Number <span className="text-red-500">*</span>
            </label>

            <input
            maxLength={10}
              type="Number"
              name="mobileNumber"
              value={formData.mobileNumber}
                onChange={(e) => handleChange("mobileNumber", e.target.value)   }
              placeholder="Enter mobile number"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#042e41]"
            />
          </div>

        {/* Status */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Status <span className="text-red-500">*</span>
          </label>

          <select
            value={formData.status}
            onChange={(e) =>
              handleChange("status", e.target.value)
            }
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#042e41]"
          >
            <option value="Scheduled">Scheduled</option>
            <option value="Interviewed">Interviewed</option>
            <option value="Selected">Selected</option>
            <option value="Waiting List">Waiting List</option>
            <option value="Not Selected">Not Selected</option>
          </select>
        </div>

        {/* Remarks */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Remarks
          </label>

          <textarea
            value={formData.remarks}
            onChange={(e) =>
              handleChange("remarks", e.target.value)
            }
            placeholder="Enter remarks..."
            rows={3}
            className="w-full resize-none rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#042e41]"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-2 pt-1">

          <button
            type="button"
            onClick={handleSave}
            className="flex-1 rounded-md bg-[#042e41] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Save
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="flex-1 rounded-md border border-[#042e41] bg-white px-4 py-2 text-sm font-medium text-[#042e41] hover:bg-slate-50"
          >
            Clear
          </button>

        </div>

      </div>

      <Modal
      isOpen={isAddNewDepartmentModal}
      onClose={()=>setIsAddNewDepartmentModal(false)}
      maxWidth="max-w-4xl" 
      title='Add new Department'
      >  
      <AddDeprtment
        onClose={() => {setIsAddNewDepartmentModal(false), fetchDepartments()}}
      />
      </Modal>
    </div>
  );
};

export default QuickAddEditInterview;