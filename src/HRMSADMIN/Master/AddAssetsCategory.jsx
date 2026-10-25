import { useState } from 'react';
import { toast } from 'react-toastify';
import { FiTag, FiFileText, FiCheck, FiX, FiLayers } from 'react-icons/fi';
import { addNewAssetsCategoryApi, updateAssetsCategoryApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';

export default function AddAssetsCategory({ onClose, onSuccess, editData = null }) {
  const { user } = useAuth();
  const userId = user?.UserId || user?.userId || 1;

  const [formData, setFormData] = useState(() => ({
    categoryName: editData?.CategoryName ?? editData?.categoryName ?? '',
    description: editData?.Description ?? editData?.description ?? '',
  }));

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEdit = Boolean(editData && (editData.CategoryId || editData.categoryId));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.categoryName.trim()) {
      newErrors.categoryName = 'Category name is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please enter a valid category name');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEdit) {
        const payload = {
          categoryId: Number(editData.CategoryId ?? editData.categoryId),
          categoryName: formData.categoryName.trim(),
          description: formData.description.trim(),
          modifiedBy: Number(userId),
        };

        const response = await updateAssetsCategoryApi(payload);
        if (response?.status === 1 || response?.Status === 1) {
          toast.success(response?.message || response?.Message || 'Category updated successfully!');
          onSuccess?.();
          onClose?.();
        } else {
          toast.error(response?.message || response?.Message || 'Failed to update category');
        }
      } else {
        const payload = {
          categoryName: formData.categoryName.trim(),
          description: formData.description.trim(),
          createdBy: Number(userId),
        };

        const response = await addNewAssetsCategoryApi(payload);
        if (response?.status === 1 || response?.Status === 1) {
          toast.success(response?.message || response?.Message || 'Category created successfully!');
          onSuccess?.();
          onClose?.();
        } else {
          toast.error(response?.message || response?.Message || 'Failed to create category');
        }
      }
    } catch (err) {
      console.error('Error saving asset category:', err);
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.Message ||
          err?.message ||
          'Something went wrong while saving category'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* HEADER CARD */}
      <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#042E41] text-white shadow-sm">
          <FiLayers size={18} />
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            {isEdit ? 'Edit Asset Category' : 'Create New Asset Category'}
          </h2>
          <p className="text-xs text-slate-500">
            Define categories to classify equipment, hardware, and assets in company stock.
          </p>
        </div>
      </div>

      {/* FORM FIELDS */}
      <div className="space-y-4">
        {/* CATEGORY NAME */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <FiTag className="text-[#042E41]" size={14} />
            <span>Category Name</span>
            <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            name="categoryName"
            value={formData.categoryName}
            onChange={handleChange}
            placeholder="e.g. Laptops & Computers, Medical Equipment, Office Furniture"
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:ring-2 ${
              errors.categoryName
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-200 focus:border-[#042E41] focus:ring-[#042E41]/10'
            }`}
          />
          {errors.categoryName && (
            <p className="mt-1 text-xs text-rose-500">{errors.categoryName}</p>
          )}
        </div>

        {/* DESCRIPTION */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <FiFileText className="text-[#042E41]" size={14} />
            <span>Description</span>
            <span className="text-xs font-normal text-slate-400">(Optional)</span>
          </label>
          <textarea
            name="description"
            rows={4}
            value={formData.description}
            onChange={handleChange}
            placeholder="Brief description about the type of assets belonging to this category..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#042E41] focus:ring-2 focus:ring-[#042E41]/10 resize-none"
          />
        </div>
      </div>

      {/* ACTIONS */}
      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <FiX size={15} />
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 addButton px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#06445c] disabled:opacity-50"
        >
          <FiCheck size={16} />
          {isSubmitting
            ? isEdit
              ? 'Updating Category...'
              : 'Creating Category...'
            : isEdit
            ? 'Update Category'
            : 'Save Category'}
        </button>
      </div>
    </form>
  );
}