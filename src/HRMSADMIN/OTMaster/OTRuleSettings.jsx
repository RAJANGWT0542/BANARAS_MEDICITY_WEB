import { Clock3, Settings, Plus, Edit2, X, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { getOTRuleSettingApi, saveUpdateOTRuleSettingApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";
import { toast } from "react-toastify";

const OTRuleSettings = () => {
  const { user } = useAuth();
  const [otRuleSetting, setOtRuleSetting] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedRule, setSelectedRule] = useState(null);

  const defaultFormState = {
    overtimeSettingId: 0,
    dayType: "Weekday",
    dayName: "Saturday",
    normalWorkingHours: 9,
    overtimeEligibleAfterHours: 9,
    overtimeMultiplier: 1.5,
    minimumOTMinutes: 0,
    isOTAllowed: true,
    isActive: true,
  };

  const [formData, setFormData] = useState(defaultFormState);

  useEffect(() => {
    getOTruleSetting();
  }, []);

  const getOTruleSetting = async () => {
    try {
      setLoading(true);
      const response = await getOTRuleSettingApi();
      console.log("OT rule setting", response);
      const list = response?.data ?? [];
      setOtRuleSetting(Array.isArray(list) ? list : []);
    } catch (error) {
      console.log("OT rule setting error", error);
      setOtRuleSetting([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setIsEditMode(false);
    setSelectedRule(null);
    setFormData(defaultFormState);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (ruleToEdit = null) => {
    const targetRule = ruleToEdit || otRuleSetting[0];
    if (targetRule) {
      setIsEditMode(true);
      setSelectedRule(targetRule);
      setFormData({
        overtimeSettingId: targetRule.OvertimeSettingId || targetRule.overtimeSettingId || 0,
        dayType: targetRule.DayType || targetRule.dayType || "Weekday",
        dayName: targetRule.DayName || targetRule.dayName || "Saturday",
        normalWorkingHours: targetRule.NormalWorkingHours ?? targetRule.normalWorkingHours ?? 9,
        overtimeEligibleAfterHours: targetRule.OvertimeEligibleAfterHours ?? targetRule.overtimeEligibleAfterHours ?? 9,
        overtimeMultiplier: targetRule.OvertimeMultiplier ?? targetRule.overtimeMultiplier ?? 1.5,
        minimumOTMinutes: targetRule.MinimumOTMinutes ?? targetRule.minimumOTMinutes ?? 0,
        isOTAllowed: targetRule.IsOTAllowed ?? targetRule.isOTAllowed ?? true,
        isActive: targetRule.IsActive ?? targetRule.isActive ?? true,
      });
    } else {
      handleOpenAddModal();
    }
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        overtimeSettingId: isEditMode
          ? Number(formData.overtimeSettingId || selectedRule?.OvertimeSettingId || selectedRule?.overtimeSettingId || 0)
          : 0,
        dayType: formData.dayType,
        dayName: formData.dayName,
        normalWorkingHours: Number(formData.normalWorkingHours || 0),
        overtimeEligibleAfterHours: Number(formData.overtimeEligibleAfterHours || 0),
        overtimeMultiplier: Number(formData.overtimeMultiplier || 1),
        minimumOTMinutes: Number(formData.minimumOTMinutes || 0),
        isOTAllowed: Boolean(formData.isOTAllowed),
        isActive: Boolean(formData.isActive),
        modifiedBy: user?.UserId || user?.userId || 1,
      };

      console.log("OT Rule Payload:", payload);
      const response = await saveUpdateOTRuleSettingApi(payload);
      console.log("Save OT Rule Response:", response);

      if (response?.status === 1 || response?.status === true) {
        toast.success(response?.message || "OT Rule saved successfully!");
        setIsModalOpen(false);
        getOTruleSetting();
      } else {
        toast.error(response?.message || "Failed to save OT Rule.");
      }
    } catch (error) {
      console.error("Error saving OT rule:", error);
      toast.error(error?.response?.data?.message || "Error saving OT rule.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-lg border max-h-[30vh] overflow-auto border-slate-200 bg-white p-3 shadow-sm flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#042e41]/10">
              <Settings className="h-4 w-4 text-[#042e41]" />
            </div>

            <h2 className="text-sm font-semibold text-[#042e41]">
              OT Rule Settings (Current)
            </h2>
          </div>
        </div>

        {/* Rules List */}
        <div className="space-y-2">
          {loading ? (
            <p className="py-2 text-center text-xs text-slate-400">Loading OT rules...</p>
          ) : otRuleSetting.length === 0 ? (
            <p className="py-2 text-center text-xs text-slate-400">
              No OT rules configured
            </p>
          ) : (
            otRuleSetting.map((item, index) => (
              <div
                key={item.OvertimeSettingId || item.overtimeSettingId || index}
                className="flex items-center justify-between gap-3 border-b border-slate-100 pb-1.5 last:border-b-0 hover:bg-slate-50 p-1 rounded transition"
              >
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-slate-700">
                    {item.DayName} ({item.DayType})
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {item.NormalWorkingHours}h work • After {item.OvertimeEligibleAfterHours}h • {item.OvertimeMultiplier}× rate
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenEditModal(item)}
                  className="text-slate-400 hover:text-[#042e41] transition p-1"
                  title="Edit Rule"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-3 flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
        {/* If otRuleSetting is empty: Show Add Button */}
        {otRuleSetting.length === 0 ? (
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="flex items-center gap-1 text-xs font-medium text-[#042e41] hover:underline"
          >
            <Plus className="h-3.5 w-3.5" />
            Add OT Rule
          </button>
        ) : (
          /* If otRuleSetting is NOT empty: Show BOTH Add and Edit Buttons */
          <>
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="flex items-center gap-1 text-xs font-medium text-green-700 hover:underline"
            >
              <Plus className="h-3.5 w-3.5" />
              Add OT Rule
            </button>

            <button
              type="button"
              onClick={() => handleOpenEditModal()}
              className="flex items-center gap-1 text-xs font-medium text-[#042e41] hover:underline"
            >
              <Clock3 className="h-3.5 w-3.5" />
              Edit OT Rules
            </button>
          </>
        )}
      </div>

      {/* ================= MODAL ================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#042e41]/10">
                  <Settings className="h-4 w-4 text-[#042e41]" />
                </div>
                <h3 className="text-sm font-semibold text-[#042e41]">
                  {isEditMode ? "Edit OT Rule Setting" : "Add OT Rule Setting"}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {/* Day Type */}
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Day Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="dayType"
                    value={formData.dayType}
                    onChange={handleChange}
                    className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
                  >
                    <option value="Weekday">Weekday</option>
                    <option value="Weekend">Weekend</option>
                    <option value="Holiday">Holiday</option>
                  </select>
                </div>

                {/* Day Name */}
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Day Name <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="dayName"
                    value={formData.dayName}
                    onChange={handleChange}
                    className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
                  >
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="Sunday">Sunday</option>
                    <option value="All Weekdays">All Weekdays</option>
                    <option value="All Weekends">All Weekends</option>
                    <option value="Holiday">Holiday</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Normal Working Hours */}
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Normal Working Hours
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    name="normalWorkingHours"
                    value={formData.normalWorkingHours}
                    onChange={handleChange}
                    className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
                  />
                </div>

                {/* Overtime Eligible After Hours */}
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Eligible After Hours
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    name="overtimeEligibleAfterHours"
                    value={formData.overtimeEligibleAfterHours}
                    onChange={handleChange}
                    className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Overtime Multiplier */}
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    OT Multiplier (Rate)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    name="overtimeMultiplier"
                    value={formData.overtimeMultiplier}
                    onChange={handleChange}
                    className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
                  />
                </div>

                {/* Minimum OT Minutes */}
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Minimum OT Minutes
                  </label>
                  <input
                    type="number"
                    name="minimumOTMinutes"
                    value={formData.minimumOTMinutes}
                    onChange={handleChange}
                    className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isOTAllowed"
                    checked={formData.isOTAllowed}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-slate-300 accent-[#042e41]"
                  />
                  Is OT Allowed
                </label>

                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-slate-300 accent-[#042e41]"
                  />
                  Is Active
                </label>
              </div>

              {/* Modal Footer Buttons */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-1.5 rounded-md addButton px-4 py-1.5 text-xs font-medium !text-white transition hover:bg-[#063c53] disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  {saving ? "Saving..." : isEditMode ? "Update Rule" : "Save Rule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OTRuleSettings;