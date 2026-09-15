import React, { useEffect, useState } from "react";
import { getProjectDocumentApi } from "../../../Api/kaizen";
// Importing React Icons
import {
  FaFilePdf,
  FaFileImage,
  FaFileAlt,
  FaDownload,
  FaEye,
  FaFileUpload,
  FaCalendarAlt,
} from "react-icons/fa";

function ProjectDoucment({ project }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);

  const projectId = project?.id;

  useEffect(() => {
    if (projectId) {
      getProjectDocument();
    }
  }, [projectId]);

  const getProjectDocument = async () => {
    const relatedTo = "project";
    try {
      setLoading(true);
      const response = await getProjectDocumentApi(relatedTo, projectId);
      console.log("project document:", response);

      if (response?.data) {
        setDocuments(response.data);
      }
    } catch (error) {
      console.log("Error fetching project documents:", error);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // HELPERS
  // =====================================================
  const getFileName = (path) => {
    if (!path) return "";
    const parts = path.split("\\");
    return parts[parts.length - 1];
  };

  const getFileExtension = (path) => {
    if (!path) return "";
    const parts = path.split(".");
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "";
  };

  // Returns both the icon and the background color class for the icon container
  const getFileIconDetails = (path) => {
    const ext = getFileExtension(path);
    if (["pdf"].includes(ext)) {
      return {
        icon: <FaFilePdf className="w-5 h-5" />,
        bgClass: "bg-red-50 text-red-500",
      };
    }
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) {
      return {
        icon: <FaFileImage className="w-5 h-5" />,
        bgClass: "bg-blue-50 text-blue-500",
      };
    }
    return {
      icon: <FaFileAlt className="w-5 h-5" />,
      bgClass: "bg-gray-100 text-gray-500",
    };
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Placeholder for view action
  const handleView = (doc) => {
    console.log("Viewing document:", doc);
    alert(
      `View action triggered for: ${getFileName(doc.filePath)}\n\nNote: The server must provide an HTTP URL to view this file.`
    );
  };

  // Placeholder for download action
  const handleDownload = (doc) => {
    console.log("Downloading document:", doc);
    alert(
      `Download action triggered for: ${getFileName(doc.filePath)}\n\nNote: The server must provide a download endpoint.`
    );
  };

  // =====================================================
  // RENDER
  // =====================================================
  return (
    <div className="w-full">
      {/* Header Section */}
      <div className="flex flex-row justify-between items-center">
        <div>
          <h2 className="text-md font-bold text-[#042E41] flex items-center gap-2">
            Project Documents
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage and access all files related to this project.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#042E41]/10 text-[#042E41]">
            {documents.length} {documents.length === 1 ? "File" : "Files"}
          </span>
          <button
            className="flex items-center gap-2 px-4 py-2 bg-[#042E41] hover:bg-[#042E41]/90 text-white text-sm font-medium rounded-lg transition shadow-sm"
            onClick={() => alert("Upload functionality to be implemented")}
          >
            <FaFileUpload className="w-4 h-4" />
            Upload
          </button>
        </div>
      </div>

      {/* Content Body */}
      <div className="mt-6">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-gray-500">
            <svg
              className="animate-spin h-8 w-8 text-[#042E41] mb-4"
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
            <span className="text-[#042E41] font-medium">Loading documents...</span>
          </div>
        ) : documents.length === 0 ? (
          /* Professional Empty State */
          <div className="py-16 flex flex-col items-center justify-center text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
            <div className="w-16 h-16 bg-[#042E41]/10 rounded-full flex items-center justify-center mb-4">
              <FaFileAlt className="w-8 h-8 text-[#042E41]" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-1">
              No documents found
            </h3>
            <p className="text-sm text-gray-500 max-w-sm mb-6">
              There are currently no documents uploaded for this project. Upload a
              file to get started.
            </p>
            <button
              className="flex items-center gap-2 px-5 py-2.5 bg-[#042E41] hover:bg-[#042E41]/90 text-white text-sm font-medium rounded-lg transition shadow-sm"
              onClick={() => alert("Upload functionality to be implemented")}
            >
              <FaFileUpload className="w-4 h-4" />
              Upload First Document
            </button>
          </div>
        ) : (
          /* Document Table */
          <div className="overflow-hidden border border-gray-100 rounded-xl bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 w-16">
                      #
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                      Document
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 w-28">
                      Type
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 w-44">
                      Uploaded On
                    </th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 text-right w-32">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {documents.map((doc, index) => {
                    const { icon, bgClass } = getFileIconDetails(doc.filePath);
                    const ext = getFileExtension(doc.filePath);
                    const fileName = getFileName(doc.filePath);

                    return (
                      <tr
                        key={doc.id}
                        className="hover:bg-[#042E41]/[0.03] transition-colors duration-200"
                      >
                        {/* Index */}
                        <td className="px-5 py-4 text-sm font-medium text-gray-400">
                          {index + 1}
                        </td>

                        {/* Document Name + File Name */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`p-2.5 rounded-lg shrink-0 ${bgClass}`}>
                              {icon}
                            </div>
                            <div className="min-w-0">
                              <p
                                className="text-sm font-bold text-[#042E41] truncate max-w-[260px]"
                                title={doc.documentName}
                              >
                                {doc.documentName}
                              </p>
                              <p
                                className="text-xs text-gray-500 truncate max-w-[260px] mt-0.5"
                                title={fileName}
                              >
                                {fileName}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* File Type Badge */}
                        <td className="px-5 py-4">
                          <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-semibold uppercase bg-[#042E41]/10 text-[#042E41]">
                            {ext || "file"}
                          </span>
                        </td>

                        {/* Date */}
                        <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">
                          <span className="flex items-center gap-1.5">
                            <FaCalendarAlt className="w-3.5 h-3.5 text-gray-400" />
                            {formatDate(doc.createdAt)}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleView(doc)}
                              className="p-2 text-gray-400 hover:text-[#042E41] hover:bg-[#042E41]/10 rounded-lg transition"
                              title="View Document"
                            >
                              <FaEye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDownload(doc)}
                              className="p-2 text-gray-400 hover:text-[#042E41] hover:bg-[#042E41]/10 rounded-lg transition"
                              title="Download Document"
                            >
                              <FaDownload className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProjectDoucment;