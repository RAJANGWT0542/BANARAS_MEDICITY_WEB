
import { useState, useEffect, useCallback } from "react";
import { Plus, BookOpen, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";

import Modal from "../../components/Modal";
import { useAuth } from "../../../hook/AuthContext";
import {
  AddTrainingContentModuleApi,
  GetTrainingContentModulesApi,
} from "../../../Api/hrms";

const AddTrainingModule = () => {
  const { user } = useAuth();

  const companyId = Number(user?.CompanyId);
  const branchId = Number(user?.BranchId);
  const userId = Number(user?.UserId);

  const [modules, setModules] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [newModule, setNewModule] = useState({
    moduleTopic: "",
    description: "",
  });

  const inputClass =
    "w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#042e41]";

  // GET: Fetch all training modules
  const fetchModules = useCallback(async () => {
    if (!companyId || !branchId) return;

    try {
      setIsLoading(true);

      const response = await GetTrainingContentModulesApi(
        companyId,
        branchId
      );

      if (response?.status === 1) {
        setModules(Array.isArray(response.data) ? response.data : []);
      } else {
        setModules([]);
      }
    } catch (error) {
      console.error("Fetch training modules error:", error);
      toast.error(
        error.response?.data?.message || "Failed to fetch training modules."
      );
    } finally {
      setIsLoading(false);
    }
  }, [companyId, branchId]);

  useEffect(() => {
    fetchModules();
  }, [fetchModules]);

  // Open modal
  const handleAddModule = () => {
    setNewModule({
      moduleTopic: "",
      description: "",
    });
    setIsModalOpen(true);
  };

  // Close modal
  const handleCloseModal = () => {
    if (isSaving) return;

    setIsModalOpen(false);
    setNewModule({
      moduleTopic: "",
      description: "",
    });
  };

  // POST: Save training module
  const handleSaveModule = async () => {
    if (!newModule.moduleTopic.trim()) {
      toast.error("Please enter the module name.");
      return;
    }

    if (!companyId || !branchId || !userId) {
      toast.error("Company, branch or user details are missing.");
      return;
    }

    const payload = {
      moduleId: 0,
      moduleTopic: newModule.moduleTopic.trim(),
      description: newModule.description.trim(),
      companyId,
      branchId,
      createdBy: userId,
    };

    try {
      setIsSaving(true);

      await AddTrainingContentModuleApi(payload);

      toast.success("Training module added successfully!");

      setIsModalOpen(false);
      setNewModule({
        moduleTopic: "",
        description: "",
      });

      // Refresh list after saving
      await fetchModules();
    } catch (error) {
      console.error("Save training module error:", error);
      toast.error(
        error.response?.data?.message || "Failed to save training module."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-full space-y-5 bg-gray-50 ">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-[#e5eef2] p-2 text-[#042e41]">
            <BookOpen size={21} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#042e41]">
              Training Module Master
            </h2>
            <p className="text-sm text-gray-500">
              Manage reusable training content modules.
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchModules}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-[#042e41] hover:bg-gray-100 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleAddModule}
            className="inline-flex items-center gap-2 rounded-lg bg-[#042e41] px-4 py-2 text-sm font-medium text-white hover:bg-[#06445c]"
          >
            <Plus size={17} />
            Add Module
          </button>
        </div>
      </div>

      {/* Module list */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <h3 className="font-semibold text-[#042e41]">Training Modules</h3>
          <span className="text-sm text-gray-500">
            Total: {modules.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="bg-[#e5eef2] text-[#042e41]">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Module / Topic</th>
                <th className="px-4 py-3">Description</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-gray-500">
                    Loading training modules...
                  </td>
                </tr>
              ) : modules.length > 0 ? (
                modules.map((item, index) => (
                  <tr
                    key={item.ModuleId ?? item.moduleId ?? index}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-4 py-3">{index + 1}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {item.ModuleTopic ?? item.moduleTopic ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {item.Description ?? item.description ?? "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-gray-500">
                    No training modules found. Click Add Module to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Training Module modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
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
              onChange={(event) =>
                setNewModule((previous) => ({
                  ...previous,
                  moduleTopic: event.target.value,
                }))
              }
              placeholder="Enter module name"
              className={inputClass}
              disabled={isSaving}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[#042e41]">
              Description
            </label>

            <textarea
              value={newModule.description}
              onChange={(event) =>
                setNewModule((previous) => ({
                  ...previous,
                  description: event.target.value,
                }))
              }
              placeholder="Enter module description"
              rows={2}
              className={inputClass}
              disabled={isSaving}
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={handleCloseModal}
              disabled={isSaving}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSaveModule}
              disabled={isSaving}
              className="rounded-lg bg-[#042e41] px-5 py-2 text-sm font-medium text-white hover:bg-[#06445c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save Module"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AddTrainingModule;
