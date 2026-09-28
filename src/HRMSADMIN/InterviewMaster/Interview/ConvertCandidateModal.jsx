import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { User, Lock, Shield, Eye, EyeOff, Loader2 } from "lucide-react";
import { getAllRoles, convertCandidateToEmployeeApi, updateInterViewStatusApi } from "../../../../Api/hrms";
import { useAuth } from "../../../../hook/AuthContext";

const ConvertCandidateModal = ({ candidate, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [roles, setRoles] = useState([]);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    userName: candidate?.Email || candidate?.CandidateName || "",
    passwordHash: "",
    roleId: "",
  });

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      setLoadingRoles(true);
      const res = await getAllRoles();
      console.log("Roles API response:", res);

      let rolesList = [];
      if (Array.isArray(res)) {
        rolesList = res;
      } else if (res?.status === 1 || res?.status === "1" || res?.statusCode === 200) {
        rolesList = res?.data || [];
      } else if (res?.data && Array.isArray(res.data)) {
        rolesList = res.data;
      }

      setRoles(rolesList);
    } catch (err) {
      console.error("Error fetching roles:", err);
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.Message ||
          "Failed to fetch roles."
      );
    } finally {
      setLoadingRoles(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.userName.trim()) {
      toast.error("User Name is required.");
      return;
    }
    if (!formData.passwordHash.trim()) {
      toast.error("Password is required.");
      return;
    }
    if (!formData.roleId) {
      toast.error("Please select a role.");
      return;
    }

    const payload = {
      candidateInterviewId: Number(candidate?.CandidateInterviewId || 0),
      userName: formData.userName.trim(),
      passwordHash: formData.passwordHash.trim(),
      roleId: Number(formData.roleId),
      createdBy: Number(user?.UserId) || Number(user?.userId) || 0,
    };

    try {
      setSubmitting(true);
      const res = await convertCandidateToEmployeeApi(payload);
      console.log("Convert candidate to employee response:", res);

      if (
        res?.Status === 1 ||
        res?.status === 1 ||
        res?.success ||
        res?.isSuccess ||
        res?.statusCode === 200 ||
        res?.Message?.toLowerCase().includes("success") ||
        res?.message?.toLowerCase().includes("success")
      ) {
        // Also ensure candidate status is updated to Selected
        try {
          await updateInterViewStatusApi({
            candidateInterviewId: candidate.CandidateInterviewId,
            currentStage: candidate.CurrentStage || "HR Round",
            interviewStatus: candidate.InterviewStatus || "Pending",
            finalRecommendation: "Selected",
            modifiedBy: Number(user?.UserId) || Number(user?.userId) || 0,
          });
        } catch (updateErr) {
          console.warn("Status update warning:", updateErr);
        }

        toast.success(
          res?.Message || res?.message || "Candidate converted to employee successfully!"
        );
        if (onSuccess) onSuccess();
        if (onClose) onClose();
      } else {
        toast.error(
          res?.Message || res?.message || "Failed to convert candidate to employee."
        );
      }
    } catch (err) {
      console.error("Error converting candidate to employee:", err);
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.Message ||
          "Something went wrong while converting candidate to employee."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-slate-800">
      {/* Candidate Summary Header */}
      {candidate && (
        <div className="rounded-lg bg-blue-50/70 p-3.5 border border-blue-100 mb-3">
          <p className="text-[11px] font-semibold text-blue-800 uppercase tracking-wider">
            Converting Selected Candidate
          </p>
          <div className="flex flex-wrap justify-between items-center mt-1 gap-2">
            <div>
              <span className="font-semibold text-slate-900 text-sm">
                {candidate.CandidateName}
              </span>
              {candidate.PositionAppliedFor && (
                <span className="text-xs text-slate-600 ml-2 font-medium">
                  ({candidate.PositionAppliedFor})
                </span>
              )}
            </div>
            {candidate.DepartmentName && (
              <span className="text-xs font-medium bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full border border-blue-200">
                {candidate.DepartmentName}
              </span>
            )}
          </div>
        </div>
      )}

      {/* User Name */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          User Name <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <User size={16} />
          </div>
          <input
            type="text"
            name="userName"
            value={formData.userName}
            onChange={handleChange}
            required
            placeholder="Enter user name / email"
            className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Password Hash */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Password <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Lock size={16} />
          </div>
          <input
            type={showPassword ? "text" : "password"}
            name="passwordHash"
            value={formData.passwordHash}
            onChange={handleChange}
            required
            placeholder="Enter employee login password"
            className="w-full rounded-md border border-slate-300 pl-9 pr-10 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      {/* Role Selection */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Select Role <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Shield size={16} />
          </div>
          <select
            name="roleId"
            value={formData.roleId}
            onChange={handleChange}
            required
            disabled={loadingRoles}
            className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-slate-100"
          >
            <option value="">
              {loadingRoles ? "Loading roles..." : "-- Select Role --"}
            </option>
            {roles.map((role) => {
              const rId = role.RoleId ?? role.roleId;
              const rName = role.RoleName ?? role.roleName;
              return (
                <option key={rId} value={rId}>
                  {rName}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Modal Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 mt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus:outline-none"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting || loadingRoles}
          className="inline-flex items-center gap-2 rounded-md bg-[#042e41] px-5 py-2 text-sm font-medium text-white hover:bg-[#032230] focus:outline-none disabled:opacity-50"
        >
          {submitting && <Loader2 size={16} className="animate-spin" />}
          {submitting ? "Converting..." : "Convert to Employee"}
        </button>
      </div>
    </form>
  );
};

export default ConvertCandidateModal;
