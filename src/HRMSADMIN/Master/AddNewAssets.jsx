import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import {
  FiBox,
  FiTag,
  FiCalendar,
  FiMapPin,
  FiTruck,
  FiInfo,
  FiLayers,
  FiAlertCircle,
  FiCheck,
} from 'react-icons/fi';

import { createAsstesApi, updateAsstesApi, GetAssetCategoryListApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';

const formatToday = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getInitialForm = (editData, currentBranchId) => {
  if (editData) {
    const getFormattedDate = (val) => {
      if (!val) return '';
      try {
        return val.includes('T') ? val.split('T')[0] : val;
      } catch {
        return '';
      }
    };

    return {
      assetId: Number(editData.AssetId ?? editData.assetId ?? 0),
      assetName: editData.AssetName ?? editData.assetName ?? '',
      categoryId: editData.CategoryId ?? editData.categoryId ?? '',
      brand: editData.Brand ?? editData.brand ?? '',
      model: editData.Model ?? editData.model ?? '',
      serialNumber: editData.SerialNumber ?? editData.serialNumber ?? '',
      purchaseDate:
        getFormattedDate(editData.PurchaseDate ?? editData.purchaseDate) || formatToday(),
      purchaseCost: editData.PurchaseCost ?? editData.purchaseCost ?? '',
      warrantyExpiryDate: getFormattedDate(
        editData.WarrantyExpiryDate ?? editData.warrantyExpiryDate
      ),
      vendorName: editData.VendorName ?? editData.vendorName ?? '',
      branchId: Number(editData.BranchId ?? editData.branchId ?? currentBranchId),
      location: editData.Location ?? editData.location ?? '',
      assetStatus: editData.AssetStatus ?? editData.assetStatus ?? 'Available',
      conditionStatus: editData.ConditionStatus ?? editData.conditionStatus ?? 'Good',
      description: editData.Description ?? editData.description ?? '',
      qty: editData.Qty ?? editData.qty ?? editData.TotalQty ?? 1,
      isActive: editData.IsActive ?? editData.isActive ?? true,
    };
  }

  return {
    assetId: 0,
    assetName: '',
    categoryId: '',
    brand: '',
    model: '',
    serialNumber: '',
    purchaseDate: formatToday(),
    purchaseCost: '',
    warrantyExpiryDate: '',
    vendorName: '',
    branchId: currentBranchId,
    location: '',
    assetStatus: 'Available',
    conditionStatus: 'Good',
    description: '',
    qty: 1,
    isActive: true,
  };
};

export default function AddNewAssets({ editData = null, onClose, onSuccess }) {
  const { user } = useAuth();
  const currentBranchId = Number(user?.BranchId ?? user?.branchId ?? 1);
  const currentUserId = Number(user?.UserId ?? user?.userId ?? 1);

  const isEdit = Boolean(editData && (editData.AssetId || editData.assetId));

  const [formData, setFormData] = useState(() => getInitialForm(editData, currentBranchId));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  /* ================= FETCH CATEGORIES ================= */
  const {
    data: categories = [],
    isLoading: isCategoryLoading,
    isError: isCategoryError,
  } = useQuery({
    queryKey: ['assetCategories'],
    queryFn: async () => {
      const response = await GetAssetCategoryListApi();
      const rows = response?.data ?? response?.Data ?? response ?? [];
      if (Array.isArray(rows)) return rows;
      if (Array.isArray(rows?.data)) return rows.data;
      if (Array.isArray(rows?.Data)) return rows.Data;
      return [];
    },
    staleTime: 5 * 60 * 1000,
  });

  /* ================= INPUT HANDLER ================= */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errorMessage) setErrorMessage('');
  };

  /* ================= SUBMIT HANDLER ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedName = formData.assetName.trim();
    if (!trimmedName) {
      setErrorMessage('Asset Name is required.');
      return;
    }

    if (!formData.categoryId) {
      setErrorMessage('Please select a Category.');
      return;
    }

    const qtyNumber = Number(formData.qty);
    if (!qtyNumber || qtyNumber <= 0) {
      setErrorMessage('Quantity must be at least 1.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage('');

      const basePayload = {
        assetName: trimmedName,
        categoryId: Number(formData.categoryId),
        brand: formData.brand.trim(),
        model: formData.model.trim(),
        serialNumber: formData.serialNumber.trim(),
        purchaseDate: formData.purchaseDate
          ? new Date(formData.purchaseDate).toISOString()
          : new Date().toISOString(),
        purchaseCost: formData.purchaseCost ? Number(formData.purchaseCost) : 0,
        warrantyExpiryDate: formData.warrantyExpiryDate
          ? new Date(formData.warrantyExpiryDate).toISOString()
          : null,
        vendorName: formData.vendorName.trim(),
        branchId: Number(formData.branchId || currentBranchId),
        location: formData.location.trim(),
        assetStatus: formData.assetStatus || 'Available',
        conditionStatus: formData.conditionStatus || 'Good',
        description: formData.description.trim(),
        isActive: Boolean(formData.isActive),
        createdBy: Number(editData?.CreatedBy ?? editData?.createdBy ?? currentUserId),
        modifiedBy: currentUserId,
        qty: qtyNumber,
      };

      let response;
      if (isEdit) {
        const updatePayload = {
          assetId: Number(editData?.AssetId ?? editData?.assetId ?? formData.assetId),
          ...basePayload,
        };
        console.log('Update Asset Payload:', updatePayload);
        response = await updateAsstesApi(updatePayload);
        console.log('Update Asset Response:', response);
      } else {
        console.log('Create Asset Payload:', basePayload);
        response = await createAsstesApi(basePayload);
        console.log('Create Asset Response:', response);
      }

      const isSuccess =
        response?.Status === 1 ||
        response?.status === 1 ||
        response?.Status === 200 ||
        response?.status === 200 ||
        response?.success === true;

      if (isSuccess) {
        toast.success(
          response?.message ||
          response?.Message ||
          (isEdit ? 'Asset updated successfully!' : 'Asset created successfully in stock!')
        );
        if (typeof onSuccess === 'function') {
          onSuccess(response);
        } else if (typeof onClose === 'function') {
          onClose();
        }
      } else {
        const msg =
          response?.message ||
          response?.Message ||
          (isEdit ? 'Failed to update asset. Please check the details.' : 'Failed to create asset. Please check the details.');
        setErrorMessage(msg);
        toast.error(msg);
      }
    } catch (err) {
      console.error(isEdit ? 'Error updating asset:' : 'Error creating asset:', err);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.Message ||
        err?.message ||
        (isEdit ? 'An error occurred while updating the asset.' : 'An error occurred while creating the asset.');
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputCls =
    'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#042E41] focus:ring-2 focus:ring-[#042E41]/10';

  const selectCls =
    'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#042E41] focus:ring-2 focus:ring-[#042E41]/10';

  const labelCls = 'mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 uppercase tracking-wide';

  return (
    <form onSubmit={handleSubmit} className="flex flex-col max-h-[80vh] overflow-y-auto  space-y-6">
      {/* ERROR BANNER */}
      {errorMessage && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <FiAlertCircle className="mt-0.5 shrink-0 text-red-600" size={17} />
          <div className="flex-1">{errorMessage}</div>
        </div>
      )}

      {/* SECTION 1: BASIC ASSET INFO */}
      <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200/60 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#042E41] text-white">
            <FiBox size={16} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Asset & Category Details</h3>
            <p className="text-xs text-slate-500">Provide the asset identification and categorization</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Asset Name */}
          <div className="sm:col-span-2">
            <label className={labelCls}>
              Asset Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="assetName"
              required
              value={formData.assetName}
              onChange={handleChange}
              placeholder="e.g. Dell Latitude 5450, Ergonomic Mesh Chair"
              className={inputCls}
            />
          </div>

          {/* Category */}
          <div>
            <label className={labelCls}>
              Category <span className="text-red-500">*</span>
            </label>
            <select
              name="categoryId"
              required
              value={formData.categoryId}
              onChange={handleChange}
              className={selectCls}
              disabled={isCategoryLoading}
            >
              <option value="">
                {isCategoryLoading ? 'Loading categories...' : '-- Select Category --'}
              </option>
              {categories.map((cat) => (
                <option key={cat.CategoryId} value={cat.CategoryId}>
                  {cat.CategoryName}
                </option>
              ))}
            </select>
            {isCategoryError && (
              <p className="mt-1 text-xs text-red-500">Failed to load categories</p>
            )}
          </div>

          {/* Quantity */}
          <div>
            <label className={labelCls}>
              Quantity (In Stock) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                name="qty"
                min="1"
                required
                value={formData.qty}
                onChange={handleChange}
                placeholder="1"
                className={`${inputCls} pl-9`}
              />
              <FiLayers
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          {/* Brand */}
          <div>
            <label className={labelCls}>Brand</label>
            <input
              type="text"
              name="brand"
              value={formData.brand}
              onChange={handleChange}
              placeholder="e.g. Dell, HP, Lenovo, Godrej"
              className={inputCls}
            />
          </div>

          {/* Model */}
          <div>
            <label className={labelCls}>Model</label>
            <input
              type="text"
              name="model"
              value={formData.model}
              onChange={handleChange}
              placeholder="e.g. Latitude 5450, ThinkPad T14"
              className={inputCls}
            />
          </div>

          {/* Serial Number */}
          <div className="sm:col-span-2 lg:col-span-3">
            <label className={labelCls}>Serial Number / Tag</label>
            <div className="relative">
              <input
                type="text"
                name="serialNumber"
                value={formData.serialNumber}
                onChange={handleChange}
                placeholder="e.g. DL-2026-101 or Service Tag"
                className={`${inputCls} pl-9 font-mono`}
              />
              <FiTag
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: PURCHASE & WARRANTY */}
      <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200/60 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#042E41] text-white">
            <FiCalendar size={16} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Purchase & Vendor Information</h3>
            <p className="text-xs text-slate-500">Record procurement cost, purchase date, and warranty</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Purchase Date */}
          <div>
            <label className={labelCls}>Purchase Date</label>
            <input
              type="date"
              name="purchaseDate"
              value={formData.purchaseDate}
              onChange={handleChange}
              className={inputCls}
            />
          </div>

          {/* Purchase Cost */}
          <div>
            <label className={labelCls}>Purchase Cost (₹)</label>
            <div className="relative">
              <input
                type="number"
                name="purchaseCost"
                min="0"
                step="any"
                value={formData.purchaseCost}
                onChange={handleChange}
                placeholder="0.00"
                className={`${inputCls} pl-8`}
              />
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                ₹
              </span>
            </div>
          </div>

          {/* Warranty Expiry */}
          <div>
            <label className={labelCls}>Warranty Expiry Date</label>
            <input
              type="date"
              name="warrantyExpiryDate"
              value={formData.warrantyExpiryDate}
              onChange={handleChange}
              className={inputCls}
            />
          </div>

          {/* Vendor Name */}
          <div>
            <label className={labelCls}>Vendor Name</label>
            <div className="relative">
              <input
                type="text"
                name="vendorName"
                value={formData.vendorName}
                onChange={handleChange}
                placeholder="e.g. Dell Technologies, Croma"
                className={`${inputCls} pl-9`}
              />
              <FiTruck
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: LOCATION & STATUS */}
      <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200/60 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#042E41] text-white">
            <FiMapPin size={16} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Placement & Current Condition</h3>
            <p className="text-xs text-slate-500">Asset physical location, inventory status, and condition</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Location */}
          <div>
            <label className={labelCls}>Location / Department</label>
            <div className="relative">
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. IT Department, Floor 2, Server Room"
                className={`${inputCls} pl-9`}
              />
              <FiMapPin
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          {/* Asset Status */}
          <div>
            <label className={labelCls}>Asset Status</label>
            <select
              name="assetStatus"
              value={formData.assetStatus}
              onChange={handleChange}
              className={selectCls}
            >
              <option value="Available">Available (In Stock)</option>
              <option value="Allocated">Allocated</option>
              <option value="Under Repair">Under Repair</option>
              <option value="Scrapped">Scrapped</option>
            </select>
          </div>

          {/* Condition Status */}
          <div>
            <label className={labelCls}>Condition Status</label>
            <select
              name="conditionStatus"
              value={formData.conditionStatus}
              onChange={handleChange}
              className={selectCls}
            >
              <option value="Good">Good (Brand New / Working)</option>
              <option value="Fair">Fair (Working with minor wear)</option>
              <option value="Poor">Poor (Degraded)</option>
              <option value="Damaged">Damaged (Needs repair)</option>
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 4: DESCRIPTION & ACTIVE TOGGLE */}
      <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200/60 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#042E41] text-white">
            <FiInfo size={16} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Additional Specifications & Notes</h3>
            <p className="text-xs text-slate-500">Provide any additional specifications or remarks</p>
          </div>
        </div>

        <div>
          <label className={labelCls}>Description / Notes</label>
          <textarea
            name="description"
            rows={3}
            value={formData.description}
            onChange={handleChange}
            placeholder="e.g. 16GB RAM, 512GB SSD, Intel i7 processor, assigned for development work."
            className={inputCls}
          />
        </div>

        <div className="flex items-center gap-2 pt-1">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className="h-4 w-4 rounded border-slate-300 text-[#042E41] focus:ring-[#042E41]"
            />
            <span>Active Asset in Inventory</span>
          </label>
        </div>
      </div>

      {/* FOOTER ACTIONS */}
      <div className="sticky bottom-0 -mx-5 -mb-5 sm:-mx-6 sm:-mb-6 flex items-center justify-end gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-800 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-lg bg-[#042E41] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#06445c] disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              <span>{isEdit ? 'Updating Asset...' : 'Saving Asset...'}</span>
            </>
          ) : (
            <>
              <FiCheck size={16} />
              <span>{isEdit ? 'Update Asset' : 'Save Asset in Stock'}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}

export { default as AddAssetsCategory } from './AddAssetsCategory';
