import React, { useEffect, useState } from "react";
import { useKAuth } from "../../../hook/KAuthContext";
import { getCasesApi } from "../../../Api/kaizen";
import {
  FaFolderOpen,
  FaEye,
  FaCalendarAlt,
  FaUserCircle,
  FaSpinner,
  FaCheckCircle,
  FaExclamationTriangle,
} from "react-icons/fa";
import NoDataFound from '../../components/NoDataFound'

function ProjectCase({ project }) {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(false);

  const projectId = project?.id;
  const { todayFromDate, todayToDate } = useKAuth();

  useEffect(() => {
    if (projectId) {
      getProjectCase();
    }
  }, [projectId]);

  const getProjectCase = async () => {
    try {
      setLoading(true);
      const response = await getCasesApi(
        0,
        null,
        projectId,
        0,
        null,
        null,
        null,
        null,
        "Open",
        todayFromDate,
        todayToDate
      );
      console.log("project case:", response);
      if (response?.data) {
        setCases(response.data);
      }
    } catch (error) {
      console.log("Error fetching project cases:", error);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // HELPERS
  // =====================================================
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Status pill (green for open/active, gray otherwise)
  const getStatusBadge = (status) => {
    if (!status) return <span className="text-xs text-gray-400">—</span>;
    const value = status.toLowerCase();
    const map = {
      open: "bg-green-50 text-green-600",
      closed: "bg-gray-100 text-gray-500",
      pending: "bg-yellow-50 text-yellow-600",
      "in progress": "bg-blue-50 text-blue-600",
    };
    const colorClass = map[value] || "bg-gray-100 text-gray-600";
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${colorClass}`}
      >
        <FaCheckCircle className="w-3 h-3" />
        {status}
      </span>
    );
  };

  // Priority pill
  const getPriorityBadge = (priority) => {
    if (!priority) return <span className="text-xs text-gray-400">—</span>;
    const value = priority.toLowerCase();
    const map = {
      high: "bg-red-50 text-red-600",
      medium: "bg-orange-50 text-orange-600",
      low: "bg-green-50 text-green-600",
      critical: "bg-red-100 text-red-700",
    };
    const colorClass = map[value] || "bg-gray-100 text-gray-600";
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold uppercase ${colorClass}`}
      >
        {value === "high" || value === "critical" ? (
          <FaExclamationTriangle className="w-3 h-3" />
        ) : null}
        {priority}
      </span>
    );
  };

  // Placeholder actions
  const handleView = (item) => {
    console.log("View case:", item);
    alert(`View action for case: ${item.caseNumber || item.id}`);
  };

  // =====================================================
  // RENDER
  // =====================================================
  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex flex-row justify-between items-center">
        <div>
          <h2 className="text-md font-bold text-[#042E41] flex items-center gap-2">
            Project Cases
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            All open cases raised against this project.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#042E41]/10 text-[#042E41]">
            {cases.length} {cases.length === 1 ? "Case" : "Cases"}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="mt-6">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-gray-500">
            <FaSpinner className="animate-spin h-8 w-8 text-[#042E41] mb-4" />
            <span className="text-[#042E41] font-medium">
              Loading cases...
            </span>
          </div>
        ) : cases.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
            <NoDataFound/>
          </div>
        ) : (
          <div className="overflow-hidden border border-gray-100 rounded-xl bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 w-12">
                      #
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                      Case Number
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                      Subject
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 w-24">
                      Status
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 w-24">
                      Priority
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 w-44">
                      Assigned To
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 w-40">
                      Created On
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 text-right w-20">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {cases.map((item, index) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[#042E41]/[0.03] transition-colors duration-200"
                    >
                      <td className="px-5 py-4 text-sm font-medium text-gray-400">
                        {index + 1}
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-bold text-[#042E41]">
                          {item.caseNumber || `#${item.id}`}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p
                          className="text-sm text-gray-700 truncate max-w-[280px]"
                          title={item.subject || item.title || item.caseTitle}
                        >
                          {item.subject || item.title || item.caseTitle || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        {getStatusBadge(item.status)}
                      </td>
                      <td className="px-5 py-4">
                        {getPriorityBadge(item.priority)}
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-700 whitespace-nowrap">
                        <span className="flex items-center gap-1.5">
                          <FaUserCircle className="w-4 h-4 text-gray-400" />
                          {item.assignedToName ||
                            item.assignedTo ||
                            item.ownerName ||
                            "Unassigned"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">
                        <span className="flex items-center gap-1.5">
                          <FaCalendarAlt className="w-3.5 h-3.5 text-gray-400" />
                          {formatDate(item.createdAt)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end">
                          <button
                            onClick={() => handleView(item)}
                            className="p-2 text-gray-400 hover:text-[#042E41] hover:bg-[#042E41]/10 rounded-lg transition"
                            title="View Case"
                          >
                            <FaEye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProjectCase;