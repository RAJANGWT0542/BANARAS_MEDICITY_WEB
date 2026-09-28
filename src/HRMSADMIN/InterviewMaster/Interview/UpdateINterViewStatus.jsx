import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { updateInterViewStatusApi } from "../../../../Api/hrms";
import { useAuth } from "../../../../hook/AuthContext";

const STAGE_OPTIONS = [
  "HR Round",
  "Coding / Technical Round",
  "Salary Discussion",
  "Final Decision",
];

const STATUS_OPTIONS = ["Pending", "Completed"];

const RECOMMENDATION_OPTIONS = [
  "Selected",
  "Rejected",
  "Waitlisted",
  "Scheduled",
  "Other",
];

function UpdateINterViewStatus({ candidate, onClose, onSuccess }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    candidateInterviewId: candidate?.CandidateInterviewId || 0,
    currentStage: candidate?.CurrentStage || "HR Round",
    interviewStatus: candidate?.InterviewStatus || "Pending",
    finalRecommendation: candidate?.FinalRecommendation || "",
    otherRecommendation: candidate?.OtherRecommendation || "",
    rejectionReason: candidate?.RejectionReason || "",
    interviewPanelRemark: candidate?.InterviewPanelRemark || candidate?.PanelRemark || candidate?.Remarks || "",
  });

  useEffect(() => {
    if (candidate) {
      setFormData({
        candidateInterviewId: candidate.CandidateInterviewId || 0,
        currentStage: candidate.CurrentStage || "HR Round",
        interviewStatus: candidate.InterviewStatus || "Pending",
        finalRecommendation: candidate.FinalRecommendation || "",
        otherRecommendation: candidate.OtherRecommendation || "",
        rejectionReason: candidate.RejectionReason || "",
        interviewPanelRemark: candidate.InterviewPanelRemark || candidate.PanelRemark || candidate.Remarks || "",
      });
    }
  }, [candidate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.finalRecommendation === "Rejected" && !formData.rejectionReason?.trim()) {
      toast.error("Rejection reason is required when status is Rejected.");
      return;
    }

    const isOtherRec =
      formData.finalRecommendation === "Other" ||
      (formData.finalRecommendation &&
        !["Selected", "Rejected", "Waitlisted", "Scheduled"].includes(formData.finalRecommendation));

    if (formData.finalRecommendation === "Other" && !formData.otherRecommendation?.trim()) {
      toast.error("Other recommendation details are required.");
      return;
    }

    const payload = {
      candidateInterviewId: formData.candidateInterviewId,
      currentStage: formData.currentStage,
      interviewStatus: formData.interviewStatus,
      finalRecommendation: formData.finalRecommendation,
      otherRecommendation: isOtherRec ? formData.otherRecommendation : "",
      rejectionReason: formData.finalRecommendation === "Rejected" ? formData.rejectionReason : "",
      interviewPanelRemark: formData.interviewPanelRemark,
      modifiedBy: Number(user?.UserId) || 0,
    };

    try {
      setLoading(true);
      const res = await updateInterViewStatusApi(payload);
      console.log("response upadte ", res);
      if (res?.Status === 1 || res?.status === 1 || res?.success || res?.isSuccess || res?.Message?.toLowerCase().includes("success")) {
        toast.success(res?.Message || res?.message || "Interview status updated successfully.");
        if (onSuccess) onSuccess(formData.finalRecommendation);
        if (onClose) onClose();
      } else {
        toast.error(res?.Message || res?.message || "Failed to update interview status.");
      }
    } catch (err) {
      console.error("Error updating interview status:", err);
      toast.error(err?.response?.data?.message || err?.response?.data?.Message || "Something went wrong while updating status.");
    } finally {
      setLoading(false);
    }
  };

  const showOtherField =
    formData.finalRecommendation === "Other" ||
    (formData.finalRecommendation &&
      !["Selected", "Rejected", "Waitlisted", "Scheduled"].includes(formData.finalRecommendation));

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-2 text-slate-800">
      {/* Candidate Summary Header */}
      {candidate && (
        <div className="rounded-md bg-slate-50 p-3 border border-slate-200 mb-2">
          <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Candidate Info</p>
          <div className="flex flex-wrap justify-between items-center mt-1 gap-2">
            <div>
              <span className="font-semibold text-slate-800">{candidate.CandidateName}</span>
              {candidate.PositionAppliedFor && (
                <span className="text-sm text-slate-500 ml-2">({candidate.PositionAppliedFor})</span>
              )}
            </div>
            {candidate.DepartmentName && (
              <span className="text-xs bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
                {candidate.DepartmentName}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Current Stage */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Current Stage <span className="text-red-500">*</span>
          </label>
          <select
            name="currentStage"
            value={formData.currentStage}
            onChange={handleChange}
            required
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">Select Stage</option>
            {STAGE_OPTIONS.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
        </div>

        {/* Interview Status */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Interview Status <span className="text-red-500">*</span>
          </label>
          <select
            name="interviewStatus"
            value={formData.interviewStatus}
            onChange={handleChange}
            required
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">Select Status</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Final Recommendation */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Final Recommendation
        </label>
        <select
          name="finalRecommendation"
          value={formData.finalRecommendation}
          onChange={handleChange}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Select Recommendation</option>
          {RECOMMENDATION_OPTIONS.map((rec) => (
            <option key={rec} value={rec}>
              {rec}
            </option>
          ))}
        </select>
      </div>

      {/* Conditional Field: Other Recommendation */}
      {showOtherField && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Other Recommendation <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="otherRecommendation"
            value={formData.otherRecommendation}
            onChange={handleChange}
            placeholder="Enter recommendation details"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      )}

      {/* Conditional Field: Rejection Reason (Required when Rejected) */}
      {formData.finalRecommendation === "Rejected" && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Rejection Reason <span className="text-red-500">*</span>
          </label>
          <textarea
            name="rejectionReason"
            value={formData.rejectionReason}
            onChange={handleChange}
            rows={3}
            required
            placeholder="Specify reason for rejection..."
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      )}

      {/* Panel Remark */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Interview Panel Remark
        </label>
        <textarea
          name="interviewPanelRemark"
          value={formData.interviewPanelRemark}
          onChange={handleChange}
          rows={3}
          placeholder="Add panel remarks or feedback..."
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Modal Actions */}
      <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus:outline-none"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-[#042e41] px-4 py-2 text-sm font-medium text-white hover:bg-[#032230] focus:outline-none disabled:opacity-50"
        >
          {loading ? "Updating..." : "Update Status"}
        </button>
      </div>
    </form>
  );
}

export default UpdateINterViewStatus;