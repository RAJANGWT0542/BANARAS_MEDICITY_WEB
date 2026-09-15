import React, { useEffect, useState } from "react";
import { getAllProjectApi } from "../../../Api/kaizen";
// Importing React Icons
import {
  FaEdit,
  FaUser,
  FaCalendarAlt,
  FaClock,
  FaExchangeAlt,
  FaHistory,
  FaSave,
  FaTimes,
} from "react-icons/fa";

function ProjectAbout({ project }) {
  const [projectDetails, setProjectDetails] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const projectId = project?.id;

  useEffect(() => {
    if (projectId) {
      getProjectDetails();
    }
  }, [projectId]);

  const getProjectDetails = async () => {
    try {
      setLoading(true);
      const response = await getAllProjectApi(projectId);
      console.log("about project:", response);

      if (response?.data && response.data.length > 0) {
        setProjectDetails(response.data[0]);
        setFormData(response.data[0]);
      }
    } catch (error) {
      console.log("Error fetching project details:", error);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // HELPERS
  // =====================================================
  const formatDateTime = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Convert ISO string to yyyy-MM-dd for date input
  const toInputDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    return date.toISOString().split("T")[0];
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // =====================================================
  // EDIT / SAVE / CANCEL
  // =====================================================
  const handleEditClick = () => {
    // reset form to current details and enter edit mode
    setFormData({ ...projectDetails });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData({ ...projectDetails });
    setIsEditing(false);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      console.log("Saving project details:", formData);

      // TODO: replace with actual update API
      // const response = await updateProjectApi(projectId, formData);

      // Simulate a save for now
      await new Promise((resolve) => setTimeout(resolve, 600));

      // Update local state so the UI reflects the change
      setProjectDetails(formData);
      setIsEditing(false);
    } catch (error) {
      console.log("Error saving project details:", error);
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // LOADING / EMPTY
  // =====================================================
  if (loading) {
    return (
      <div className="p-10 text-center text-gray-500 flex justify-center items-center h-40">
        <svg
          className="animate-spin -ml-1 mr-3 h-6 w-6 text-[#042E41]"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
        <span className="text-[#042E41] font-medium">
          Loading project details...
        </span>
      </div>
    );
  }

  if (!projectDetails) {
    return (
      <div className="p-10 text-center text-gray-500">
        No project details found.
      </div>
    );
  }

  // Shared input classes for edit mode
  const inputClass =
    "w-full mt-1 px-3 py-2 text-sm font-semibold text-gray-800 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#042E41]/30 focus:border-[#042E41] transition";

  return (
    <div className="w-full">
      {/* Header: Title & Action Buttons */}
      <div className="flex justify-between items-start mb-6 gap-4">
        {isEditing ? (
          <input
            type="text"
            value={formData.projectName || ""}
            onChange={(e) => handleChange("projectName", e.target.value)}
            className="text-2xl font-bold text-[#042E41] uppercase border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#042E41]/30 focus:border-[#042E41] w-full max-w-xl"
            placeholder="Project Name"
          />
        ) : (
          <h2 className="text-2xl font-bold text-[#042E41] uppercase">
            {projectDetails.projectName}
          </h2>
        )}

        <div className="flex items-center gap-2 shrink-0">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-[#042E41] hover:bg-[#042E41]/90 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition shadow-sm"
              >
                {saving ? (
                  <svg
                    className="animate-spin h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                ) : (
                  <FaSave className="w-4 h-4" />
                )}
                {saving ? "Saving..." : "Save"}
              </button>
              <button
                onClick={handleCancel}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-60 text-gray-700 text-sm font-medium rounded-lg transition"
              >
                <FaTimes className="w-4 h-4" />
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={handleEditClick}
              className="text-[#042E41] hover:text-[#042E41]/80 p-2 transition hover:bg-[#042E41]/10 rounded-lg"
              title="Edit Project"
            >
              <FaEdit className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>

      {/* Description */}
      {isEditing ? (
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-[#042E41]/70 mb-2">
            Description
          </h3>
          <textarea
            value={formData.description || ""}
            onChange={(e) => handleChange("description", e.target.value)}
            rows={4}
            className="w-full bg-white p-4 rounded-lg text-sm text-gray-700 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#042E41]/30 focus:border-[#042E41] transition resize-y"
            placeholder="Enter project description..."
          />
        </div>
      ) : (
        projectDetails.description && (
          <div className="mb-8">
            <h3 className="text-sm font-semibold text-[#042E41]/70 mb-2">
              Description
            </h3>
            <div className="bg-[#042E41]/5 p-6 rounded-lg min-h-[80px] text-gray-700 text-sm border border-[#042E41]/10">
              {projectDetails.description || "No description provided."}
            </div>
          </div>
        )
      )}

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">
        {/* Project Name (read-only field, since it's already editable in header) */}
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-[#042E41]/10 flex items-center justify-center text-[#042E41] shrink-0">
            <FaUser className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 font-medium">Project</p>
            <p className="text-md font-bold text-gray-800 mt-1">
              {projectDetails.projectName}
            </p>
          </div>
        </div>

        {/* Client */}
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 shrink-0 overflow-hidden">
            <img
              src={`https://ui-avatars.com/api/?name=${
                isEditing ? formData.client : projectDetails.client
              }&background=E5E7EB&color=374151`}
              alt="client"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 font-medium">Client</p>
            {isEditing ? (
              <input
                type="text"
                value={formData.client || ""}
                onChange={(e) => handleChange("client", e.target.value)}
                className={inputClass}
                placeholder="Client name"
              />
            ) : (
              <p className="text-lg font-bold text-[#042E41] underline mt-1 cursor-pointer">
                {projectDetails.client}
              </p>
            )}
          </div>
        </div>

        {/* Manager */}
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 shrink-0 overflow-hidden">
            <img
              src={`https://ui-avatars.com/api/?name=${
                isEditing ? formData.manager : projectDetails.manager
              }&background=E5E7EB&color=374151`}
              alt="manager"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 font-medium">Manager</p>
            {isEditing ? (
              <input
                type="text"
                value={formData.manager || ""}
                onChange={(e) => handleChange("manager", e.target.value)}
                className={inputClass}
                placeholder="Manager name"
              />
            ) : (
              <p className="text-lg font-bold text-[#042E41] underline mt-1 cursor-pointer capitalize">
                {projectDetails.manager}
              </p>
            )}
          </div>
        </div>

        {/* Start Date */}
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-[#042E41]/10 flex items-center justify-center text-[#042E41] shrink-0">
            <FaCalendarAlt className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 font-medium">Start Date</p>
            {isEditing ? (
              <input
                type="date"
                value={toInputDate(formData.startDate)}
                onChange={(e) => handleChange("startDate", e.target.value)}
                className={inputClass}
              />
            ) : (
              <p className="text-lg font-bold text-gray-800 mt-1">
                {formatDateTime(projectDetails.startDate)}
              </p>
            )}
          </div>
        </div>

        {/* Finished Date */}
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-[#042E41]/10 flex items-center justify-center text-[#042E41] shrink-0">
            <FaHistory className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 font-medium">Finished Date</p>
            {isEditing ? (
              <input
                type="date"
                value={toInputDate(formData.endDate)}
                onChange={(e) => handleChange("endDate", e.target.value)}
                className={inputClass}
              />
            ) : (
              <p className="text-lg font-bold text-gray-800 mt-1">
                {formatDateTime(projectDetails.endDate)}
              </p>
            )}
          </div>
        </div>

        {/* Project Type */}
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-[#042E41]/10 flex items-center justify-center text-[#042E41] shrink-0">
            <FaExchangeAlt className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 font-medium">Project Type</p>
            {isEditing ? (
              <select
                value={formData.type || ""}
                onChange={(e) => handleChange("type", e.target.value)}
                className={inputClass}
              >
                <option value="">Select type</option>
                <option value="his">HIS</option>
                <option value="amc">AMC</option>
                <option value="implementation">Implementation</option>
                <option value="support">Support</option>
              </select>
            ) : (
              <p className="text-lg font-bold text-gray-800 mt-1 capitalize">
                {projectDetails.type}
              </p>
            )}
          </div>
        </div>

        {/* Project Status */}
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-[#042E41]/10 flex items-center justify-center text-[#042E41] shrink-0">
            <FaClock className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 font-medium">Project Status</p>
            {isEditing ? (
              <select
                value={formData.status || ""}
                onChange={(e) => handleChange("status", e.target.value)}
                className={inputClass}
              >
                <option value="">Select status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            ) : (
              <p className="text-lg font-bold text-gray-800 mt-1 capitalize">
                {projectDetails.status}
              </p>
            )}
          </div>
        </div>

        {/* Project Live */}
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-[#042E41]/10 flex items-center justify-center text-[#042E41] shrink-0">
            <FaCalendarAlt className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 font-medium">Project Live</p>
            {isEditing ? (
              <input
                type="date"
                value={toInputDate(formData.projectLiveDate)}
                onChange={(e) =>
                  handleChange("projectLiveDate", e.target.value)
                }
                className={inputClass}
              />
            ) : (
              <p className="text-lg font-bold text-gray-800 mt-1">
                {projectDetails.projectLiveDate
                  ? formatDateTime(projectDetails.projectLiveDate)
                  : "N/A"}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProjectAbout;