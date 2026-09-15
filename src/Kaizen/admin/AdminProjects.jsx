import React, { useEffect, useState, useMemo } from "react";
import { getAllProjectApi } from "../../../Api/kaizen";
import Modal from "../../components/Modal";
import ProjectAbout from "./ProjectAbout";
import ProjectDoucment from "./ProjectDoucment"; // Keeping your spelling
import ProjectPurchaseOrder from "./ProjectPurchaseOrder";
import ProjectCase from "./ProjectCase";
import { useKAuth } from "../../../hook/KAuthContext";

function AdminProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { setSearchFields, globalSearch } = useKAuth();

  // 👇 Tracks the active tab. Default is "about"
  const [activeTab, setActiveTab] = useState("about");

  useEffect(() => {
    getAllProjects();
  }, []);

  const getAllProjects = async () => {
    try {
      setLoading(true);
      const response = await getAllProjectApi();
      console.log("All Projects:", response);
      setProjects(response?.data || []);
    } catch (error) {
      console.log("Error fetching all projects:", error);
    } finally {
      setLoading(false);
    }
  };

  // 👇 Register the searchable fields for this page.
  // Must match actual keys on each project object.
  useEffect(() => {
    setSearchFields([
      "projectName",
      "client",
      "manager",
      "type",
      "status",
      "id",
    ]);

    return () => {
      setSearchFields([]);
    };
  }, [setSearchFields]);

  // 👇 Filter projects based on globalSearch
  const filteredProjects = useMemo(() => {
    const query = (globalSearch || "").trim().toLowerCase();
    if (!query) return projects;

    return projects.filter((project) =>
      [
        project.projectName,
        project.client,
        project.manager,
        project.type,
        project.status,
        project.id?.toString(),
      ]
        .filter(Boolean)
        .some((value) => value.toString().toLowerCase().includes(query))
    );
  }, [projects, globalSearch]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getInitials = (name) => {
    if (!name) return "NA";
    const parts = name.trim().split(" ");
    if (parts.length > 1) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const handleRowClick = (project) => {
    console.log("selected project:", project);
    setSelectedProject(project);
    setActiveTab("about");
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen">
      <div className=" flex flex-row justify-between items-center mb-3">
        <div className="w-full">
          <p className="font-medium text-lg">Project Management</p>
          <p className="text-xs text-gray-500">
            Manage all your projects in one place.
          </p>
        </div>
        <div>
          <button className="addButton whitespace-nowrap text-white px-3 py-2 rounded-md font-medium text-sm">
            Add New Project
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {/* Loading State */}
        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading projects...
          </div>
        ) : projects.length === 0 ? (
          <div className="p-10 text-center text-gray-500">No projects found</div>
        ) : filteredProjects.length === 0 ? (
          /* 👇 No results for the current search */
          <div className="p-10 text-center text-gray-500">
            No projects match "{globalSearch}"
          </div>
        ) : (
          <div className="overflow-x-auto">
            <div>
            
            </div>
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs tracking-wider border-b">
                <tr>
                  <th className="px-6 py-4 font-semibold">ID</th>
                  <th className="px-6 py-4 font-semibold">Project Name</th>
                  <th className="px-6 py-4 font-semibold">Type</th>
                  <th className="px-6 py-4 font-semibold">Client</th>
                  <th className="px-6 py-4 font-semibold">Manager</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Start Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredProjects.map((project) => (
                  <tr
                    key={project.id}
                    onClick={() => handleRowClick(project)}
                    className="hover:bg-gray-50 cursor-pointer transition"
                  >
                    {/* ID */}
                    <td className="px-6 py-5">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-600">
                        #{project.id}
                      </span>
                    </td>

                    {/* Project Name */}
                    <td className="px-6 py-5">
                      <div className="flex items-start gap-3">
                        <div className="mt-1 textColor">
                          <svg
                            className="w-5 h-5"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                          </svg>
                        </div>
                        <span className="font-semibold text-gray-800 max-w-[200px]">
                          {project.projectName}
                        </span>
                      </div>
                    </td>

                    {/* Type */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-gray-600">
                        <svg
                          className="w-4 h-4 text-gray-400"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M3 4a1 1 0 011-1h4a1 1 0 010 2H5v3a1 1 0 01-2 0V4zm12-1a1 1 0 100 2h1v3a1 1 0 102 0V4a1 1 0 00-1-1h-2zM4 15a1 1 0 100 2h2a1 1 0 100-2H4zm11 0a1 1 0 100 2h2a1 1 0 100-2h-2z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="capitalize whitespace-nowrap">
                          {project.type}
                        </span>
                      </div>
                    </td>

                    {/* Client */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-gray-600">
                        <svg
                          className="w-4 h-4 text-gray-400"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 0h8v12H6V4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span>{project.client}</span>
                      </div>
                    </td>

                    {/* Manager */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#042E41] !text-white flex items-center justify-center text-xs font-bold">
                          {getInitials(project.manager)}
                        </div>
                        <span className="textColor capitalize">
                          {project.manager}
                        </span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-5">
                      <span className="px-4 py-1.5 rounded-full text-xs font-medium bg-blue-50 text-white flex items-center gap-2 w-fit">
                        <span className="w-2 h-2 rounded-full bg-black"></span>
                        <span className="capitalize">{project.status}</span>
                      </span>
                    </td>

                    {/* Start Date */}
                    <td className="px-6 py-5 text-gray-600">
                      <div className="flex items-center gap-2">
                        <svg
                          className="w-4 h-4 text-gray-400"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="whitespace-nowrap">
                          {formatDate(project.startDate)}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Project Details"
        maxWidth="w-7xl"
      >
        {selectedProject && (
          <div className="w-full h-[75vh] flex flex-col overflow-hidden">
            {/* TABS */}
            <div className="flex-shrink-0 flex gap-8 px-6 pt-4 border-b border-gray-200">
              <button
                onClick={() => setActiveTab("about")}
                className={`pb-3 text-sm pointer transition ${
                  activeTab === "about"
                    ? "font-semibold text-[#042E41] border-b-2 border-[#042E41]"
                    : "font-medium text-gray-500 hover:text-[#042E41]"
                }`}
              >
                About
              </button>

              <button
                onClick={() => setActiveTab("document")}
                className={`pb-3 text-sm pointer transition ${
                  activeTab === "document"
                    ? "font-semibold text-[#042E41] border-b-2 border-[#042E41]"
                    : "font-medium text-gray-500 hover:text-[#042E41]"
                }`}
              >
                Document
              </button>

              <button
                onClick={() => setActiveTab("purchaseOrder")}
                className={`pb-3 text-sm pointer transition ${
                  activeTab === "purchaseOrder"
                    ? "font-semibold text-[#042E41] border-b-2 border-[#042E41]"
                    : "font-medium text-gray-500 hover:text-[#042E41]"
                }`}
              >
                Purchase Order
              </button>

              <button
                onClick={() => setActiveTab("case")}
                className={`pb-3 text-sm pointer transition ${
                  activeTab === "case"
                    ? "font-semibold text-[#042E41] border-b-2 border-[#042E41]"
                    : "font-medium text-gray-500 hover:text-[#042E41]"
                }`}
              >
                Case
              </button>
            </div>

            {/* TAB CONTENT - SCROLLABLE */}
            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === "about" && (
                <ProjectAbout project={selectedProject} />
              )}

              {activeTab === "document" && (
                <ProjectDoucment project={selectedProject} />
              )}

              {activeTab === "purchaseOrder" && (
                <ProjectPurchaseOrder project={selectedProject} />
              )}

              {activeTab === "case" && (
                <ProjectCase project={selectedProject} />
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default AdminProjects;