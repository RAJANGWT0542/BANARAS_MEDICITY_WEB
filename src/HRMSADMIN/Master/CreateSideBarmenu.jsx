import { useState } from 'react';
import { toast } from 'react-toastify';
import {
  Layers,
  Link as LinkIcon,
  Key,
  Image as ImageIcon,
  Save,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { saveMenuMasterApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';

export default function CreateSideBarmenu({ onClose, onSuccess, editData = null }) {
  const isEdit = Boolean(editData && (editData.MenuId != null || editData.menuId != null));
  const {refreshApp} = useAuth()


  const [formData, setFormData] = useState(() => ({
    menuName: editData?.MenuName ?? editData?.menuName ?? '',
    menuKey: editData?.MenuKey ?? editData?.menuKey ?? '',
    menuPath: editData?.MenuPath ?? editData?.menuPath ?? '',
    icon: editData?.Icon ?? editData?.icon ?? '',
    isActive: editData
      ? editData?.IsActive !== false && editData?.isActive !== false
      : true,
  }));

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [iconPreviewFailed, setIconPreviewFailed] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;

    setFormData((prev) => {
      const updated = { ...prev, [name]: val };

      // Auto-suggest menuKey and menuPath when typing menuName for new items
      if (!isEdit && name === 'menuName') {
        const slug = value
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

        const prevSlug = prev.menuName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

        if (!prev.menuKey || prev.menuKey === prevSlug) {
          updated.menuKey = slug;
        }
        if (!prev.menuPath || prev.menuPath === `/${prevSlug}`) {
          updated.menuPath = slug ? `/${slug}` : '';
        }
      }

      return updated;
    });

    if (name === 'icon') {
      setIconPreviewFailed(false);
    }

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.menuName.trim()) {
      newErrors.menuName = 'Menu name is required';
    }
    if (!formData.menuKey.trim()) {
      newErrors.menuKey = 'Menu key is required';
    }
    if (!formData.menuPath.trim()) {
      newErrors.menuPath = 'Menu path is required';
    } else if (!formData.menuPath.startsWith('/') && !formData.menuPath.startsWith('#')) {
      newErrors.menuPath = 'Menu path must start with "/" (e.g. /my-route)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please correct the highlighted fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        menuId: isEdit ? Number(editData.MenuId ?? editData.menuId) : 0,
        menuKey: formData.menuKey.trim(),
        menuName: formData.menuName.trim(),
        menuPath: formData.menuPath.trim(),
        icon: formData.icon.trim(),
        isActive: formData.isActive,
      };

      const response = await saveMenuMasterApi(payload);

      if (response?.status === 1 || response?.Status === 1) {
        toast.success(
          response?.message ||
            response?.Message ||
            (isEdit ? 'Menu updated successfully!' : 'Menu created successfully!')
        );
        refreshApp()
        onSuccess?.();
        onClose?.();
      } else {
        toast.error(response?.message || response?.Message || 'Failed to save menu');
      }
    } catch (err) {
      console.error('Error saving menu master:', err);
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.Message ||
          err?.message ||
          'Something went wrong while saving menu'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-5">
      {/* Informational banner */}
      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-800">
            {isEdit ? 'Editing Menu:' : 'Creating New Menu:'}
          </span>
          <span className="font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-bold">
            menuId: {isEdit ? (editData.MenuId ?? editData.menuId) : 0}
          </span>
        </div>
        <span className="text-[11px] text-slate-400">
          {isEdit ? 'Update Mode' : 'Create Mode'}
        </span>
      </div>

      {/* Menu Name */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
          Menu Name <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <Layers className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            name="menuName"
            value={formData.menuName}
            onChange={handleChange}
            placeholder="e.g. Dashboard, Employee Attendance"
            className={`w-full pl-10 pr-4 py-2.5 bg-white border rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${
              errors.menuName
                ? 'border-rose-300 focus:ring-rose-200 focus:border-rose-500'
                : 'border-slate-300 focus:ring-[#042e41]/20 focus:border-[#042e41]'
            }`}
          />
        </div>
        {errors.menuName && (
          <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
            <AlertCircle className="w-3.5 h-3.5" />
            {errors.menuName}
          </p>
        )}
      </div>

      {/* Grid: Menu Key & Menu Path */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Menu Key */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Menu Key <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              name="menuKey"
              value={formData.menuKey}
              onChange={handleChange}
              placeholder="e.g. dashboard, attendance"
              className={`w-full pl-10 pr-4 py-2.5 bg-white border rounded-xl text-sm font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${
                errors.menuKey
                  ? 'border-rose-300 focus:ring-rose-200 focus:border-rose-500'
                  : 'border-slate-300 focus:ring-[#042e41]/20 focus:border-[#042e41]'
              }`}
            />
          </div>
          {errors.menuKey ? (
            <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.menuKey}
            </p>
          ) : (
            <p className="mt-1 text-[11px] text-slate-400">Unique identifier for permissions</p>
          )}
        </div>

        {/* Menu Path */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Menu Path <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <LinkIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              name="menuPath"
              value={formData.menuPath}
              onChange={handleChange}
              placeholder="e.g. /new-admin-dashboard"
              className={`w-full pl-10 pr-4 py-2.5 bg-white border rounded-xl text-sm font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${
                errors.menuPath
                  ? 'border-rose-300 focus:ring-rose-200 focus:border-rose-500'
                  : 'border-slate-300 focus:ring-[#042e41]/20 focus:border-[#042e41]'
              }`}
            />
          </div>
          {errors.menuPath ? (
            <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.menuPath}
            </p>
          ) : (
            <p className="mt-1 text-[11px] text-slate-400">Target browser route URL</p>
          )}
        </div>
      </div>

      {/* Icon URL with Live Preview */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            Icon Image URL
          </label>
          <span className="text-[11px] text-slate-400">Optional PNG/SVG icon link</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <ImageIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              name="icon"
              value={formData.icon}
              onChange={handleChange}
              placeholder="https://cdn-icons-png.flaticon.com/128/619/619032.png"
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#042e41]/20 focus:border-[#042e41] transition-all font-mono text-xs"
            />
          </div>

          {/* Live Icon Preview box */}
          <div
            className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs"
            title="Icon live preview"
          >
            {formData.icon && !iconPreviewFailed ? (
              <img
                src={formData.icon}
                alt="preview"
                className="w-6 h-6 object-contain"
                onError={() => setIconPreviewFailed(true)}
              />
            ) : (
              <Layers className="w-5 h-5 text-slate-400" />
            )}
          </div>
        </div>

        {iconPreviewFailed && formData.icon && (
          <p className="mt-1 text-xs text-amber-600 flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            Image could not be previewed directly (URL might still be valid when loaded in browser).
          </p>
        )}
      </div>

      {/* Is Active Toggle Switch */}
      <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between">
        <div>
          <label
            htmlFor="isActiveSwitch"
            className="text-sm font-bold text-slate-800 cursor-pointer block"
          >
            Menu Active Status
          </label>
          <p className="text-xs text-slate-500 mt-0.5">
            Active menus will appear in the sidebar navigation for assigned users.
          </p>
        </div>

        <label className="relative inline-flex items-center cursor-pointer">
          <input
            id="isActiveSwitch"
            type="checkbox"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#042e41]"></div>
        </label>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 addButton"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>{isEdit ? 'Updating...' : 'Saving...'}</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>{isEdit ? 'Update Menu' : 'Create Menu'}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
