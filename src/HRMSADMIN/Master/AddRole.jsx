import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import { addRoleApi, updateRoleApi, updateRoleByRoleId } from '../../../Api/hrms';
import { toast } from 'react-toastify';
import { FiShield, FiFileText, FiCheckCircle } from 'react-icons/fi';

const INITIAL_FORM = {
  roleName: '',
  description: '',
  isActive: true,
};

function AddRole({ onClose, onSuccess, editData = null }) {
  const { user } = useAuth();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editData) {
      setForm({
        roleName: editData.RoleName || editData.roleName || '',
        description: editData.Description || editData.description || '',
        isActive:
          editData.IsActive !== undefined
            ? Boolean(editData.IsActive)
            : editData.isActive !== undefined
            ? Boolean(editData.isActive)
            : true,
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [editData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? Boolean(checked) : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!form.roleName.trim()) {
      newErrors.roleName = 'Role Name is required';
    } else if (form.roleName.trim().length < 2) {
      newErrors.roleName = 'Role Name must be at least 2 characters';
    } else if (form.roleName.trim().length > 50) {
      newErrors.roleName = 'Role Name cannot exceed 50 characters';
    }

    if (!form.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (form.description.trim().length < 5) {
      newErrors.description = 'Description must be at least 5 characters';
    } else if (form.description.trim().length > 500) {
      newErrors.description = 'Description cannot exceed 500 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      toast.error('Please fix the highlighted errors');
      return;
    }

    const isEdit = Boolean(editData);
    const payload = isEdit
      ? {
          roleId: editData.RoleId || editData.roleId,
          roleName: form.roleName.trim(),
          description: form.description.trim(),
          isActive: Boolean(form.isActive),
          modifiedBy: Number(user?.UserId) || 1,
        }
      : {
          roleName: form.roleName.trim(),
          description: form.description.trim(),
          isActive: Boolean(form.isActive),
          createdBy: Number(user?.UserId) || 0,
        };

    try {
      setSubmitting(true);
      console.log(isEdit ? 'Role update payload:' : 'Role payload:', payload);
      const response = isEdit
        ? await updateRoleByRoleId(payload)
        : await addRoleApi(payload);
      console.log(isEdit ? 'Update Role Response:' : 'Add Role Response:', response);

      if (response?.status === 1) {
        toast.success(response?.message || (isEdit ? 'Role updated successfully!' : 'Role added successfully!'));
        handleReset();
        onSuccess?.();
        onClose?.();
      } else {
        toast.error(response?.message || (isEdit ? 'Failed to update role' : 'Failed to add role'));
      }
    } catch (err) {
      console.error(isEdit ? 'Update Role Error:' : 'Add Role Error:', err);
      toast.error(
        err?.response?.data?.message || err?.message || `Something went wrong while ${isEdit ? 'updating' : 'adding'} role`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    if (editData) {
      setForm({
        roleName: editData.RoleName || editData.roleName || '',
        description: editData.Description || editData.description || '',
        isActive:
          editData.IsActive !== undefined
            ? Boolean(editData.IsActive)
            : editData.isActive !== undefined
            ? Boolean(editData.isActive)
            : true,
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setErrors({});
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* ROLE NAME */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Role Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="roleName"
            value={form.roleName}
            onChange={handleChange}
            placeholder="e.g. HR Manager, Admin, Team Lead"
            maxLength={50}
            autoFocus
            className={`w-full px-3 py-2 text-sm rounded-lg border transition outline-none bg-white ${
              errors.roleName
                ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                : 'border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20'
            }`}
          />
          <div className="flex items-center justify-between mt-1">
            {errors.roleName ? (
              <p className="text-xs text-red-500 font-medium">{errors.roleName}</p>
            ) : (
              <span />
            )}
            <p className="text-[11px] text-slate-400">{form.roleName.length}/50</p>
          </div>
        </div>

        {/* DESCRIPTION */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the permissions or responsibilities associated with this role..."
            maxLength={500}
            className={`w-full px-3 py-2 text-sm rounded-lg border transition outline-none bg-white resize-none ${
              errors.description
                ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                : 'border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20'
            }`}
          />
          <div className="flex items-center justify-between mt-1">
            {errors.description ? (
              <p className="text-xs text-red-500 font-medium">{errors.description}</p>
            ) : (
              <span />
            )}
            <p className="text-[11px] text-slate-400">{form.description.length}/500</p>
          </div>
        </div>

        {/* ACTIVE STATUS */}
        <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
          <label className="inline-flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
              className="w-4 h-4 rounded accent-[#0A5878] cursor-pointer"
            />
            <div>
              <span className="text-sm font-semibold text-slate-800">Active Role</span>
              <p className="text-xs text-slate-400">
                Active roles can be assigned to system users during employee creation or role management.
              </p>
            </div>
          </label>
        </div>

        {/* BUTTON ACTIONS */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 text-sm font-semibold text-white bg-[#042E41] hover:bg-[#073950] rounded-lg transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
          >
            {submitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>{editData ? 'Updating...' : 'Saving...'}</span>
              </>
            ) : (
              <span>{editData ? 'Update Role' : 'Save Role'}</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddRole;