import { useEffect, useState } from 'react';
import Modal from '../../components/Modal';
import Select from 'react-select';
import {
  FiBox,
  FiUser,
  FiHash,
  FiCalendar,
  FiClock,
  FiTag,
  FiCheckCircle,
  FiAlertCircle,
  FiInfo,
  FiFileText,
  FiLayers,
  FiCpu,
} from 'react-icons/fi';
import { getAllAssets, manageAssetAllocationApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import { toast } from 'react-toastify';

export default function AssetFormModal({
  isOpen,
  editingAsset,
  form,
  setForm,
  employees = [],
  employeeLoading = false,
  onClose,
}) {
  if (!isOpen) return null;

  const { user } = useAuth();
  const branchId = user?.BranchId;

  const [assets, setAssets] = useState([]);
  const [assetLoading, setAssetLoading] = useState(false);

  const fetchAssets = async () => {
    setAssetLoading(true);
    try {
      const response = await getAllAssets({
        branchId: branchId,
        isActive: true,
      });
      setAssets(response?.data ?? []);
    } catch (error) {
      console.error('Error fetching assets:', error);
      setAssets([]);
    } finally {
      setAssetLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) fetchAssets();
  }, [isOpen, branchId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  // ─── Options ─────────────────────────────────────
  const assetOptions = assets.map((asset) => ({
    value: String(asset.AssetId),
    label: `${asset.AssetCode} - ${asset.AssetName} (${asset.Brand} ${asset.Model})`,
    raw: asset,
  }));

  const selectedAssetOption = assetOptions.find((o) => o.value === String(form.assetId)) || null;

  const handleAssetChange = (selectedOption) => {
    const a = selectedOption?.raw || null;
    setForm((previous) => ({
      ...previous,
      assetId: a ? String(a.AssetId) : '',
      assetCode: a?.AssetCode || '',
      assetName: a?.AssetName || '',
      categoryName: a?.CategoryName || '',
      serialNumber: a?.SerialNumber || '',
      availableQty: a?.AvailableQty ?? 0,
      qty: a ? Math.min(1, a.AvailableQty || 0) : 1,
    }));
  };

  const employeeOptions = employees.map((employee) => ({
    value: String(employee.employeeId),
    label: `${employee.employeeCode} - ${employee.employeeName}`,
    raw: employee,
  }));

  const selectedEmployeeOption =
    employeeOptions.find((o) => o.value === String(form.employeeId)) || null;

  const handleEmployeeChange = (selectedOption) => {
    const selectedEmployee = selectedOption?.raw || null;
    setForm((previous) => ({
      ...previous,
      employeeId: selectedEmployee ? String(selectedEmployee.employeeId) : '',
      employee: selectedEmployee?.employeeName || '',
      department: selectedEmployee?.departmentName || '',
      designation: selectedEmployee?.designationName || '',
    }));
  };

  // ─── Submit ──────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.assetId || !form.employeeId) {
      alert('Please select an asset and employee.');
      return;
    }
    const qty = Number(form.qty);
    if (!Number.isInteger(qty) || qty <= 0) {
      alert('Quantity must be a positive whole number.');
      return;
    }
    const payload = {
      action: editingAsset ? 'UPDATE' : 'CREATE',
      allocationId: editingAsset?.allocationId ?? form.allocationId ?? 0,
      assetId: Number(form.assetId),
      employeeId: Number(form.employeeId),
      allocationDate: form.allocationDate || new Date().toISOString().split('T')[0],
      expectedReturnDate: form.expectedReturnDate || null,
      actualReturnDate: form.actualReturnDate || null,
      allocationStatus: form.allocationStatus || 'Allocated',
      remarks: form.remarks || '',
      allocatedBy: user?.UserId,
      qty,
    };
    try {
      const response = await manageAssetAllocationApi(payload);
      console.log('Asset allocation response:', response);
      if (response?.status === 1) {
        toast.success(response?.message || 'Asset allocated successfully.');
        onClose();
      } else {
        toast.error(response?.message || 'Failed to allocate asset.');
      }
    } catch (error) {
      console.error('Asset allocation API Error:', error);
    }
  };

  // ─── react-select styles ─────────────────────────
  const selectStyles = {
    control: (base, state) => ({
      ...base,
      minHeight: '44px',
      borderRadius: '0.625rem',
      borderColor: state.isFocused ? '#042e41' : '#e5e7eb',
      boxShadow: state.isFocused ? '0 0 0 3px rgba(4, 46, 65, 0.08)' : 'none',
      backgroundColor: '#ffffff',
      fontSize: '0.875rem',
      transition: 'all 120ms ease',
      '&:hover': { borderColor: state.isFocused ? '#042e41' : '#d1d5db' },
    }),
    valueContainer: (base) => ({ ...base, padding: '2px 14px' }),
    input: (base) => ({ ...base, margin: 0, padding: 0 }),
    placeholder: (base) => ({ ...base, color: '#9ca3af', fontWeight: 400 }),
    indicatorSeparator: () => ({ display: 'none' }),
    dropdownIndicator: (base) => ({ ...base, color: '#6b7280', padding: '8px' }),
    clearIndicator: (base) => ({ ...base, color: '#9ca3af', padding: '8px' }),
    menu: (base) => ({
      ...base,
      borderRadius: '0.625rem',
      marginTop: 4,
      boxShadow:
        '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.05)',
      border: '1px solid #e5e7eb',
      zIndex: 50,
      overflow: 'hidden',
    }),
    menuList: (base) => ({ ...base, padding: 4 }),
    option: (base, state) => ({
      ...base,
      fontSize: '0.875rem',
      borderRadius: '0.375rem',
      backgroundColor: state.isSelected
        ? '#042e41'
        : state.isFocused
        ? '#f0f6f9'
        : 'transparent',
      color: state.isSelected ? '#ffffff' : '#1f2937',
      cursor: 'pointer',
      padding: '8px 10px',
      '&:active': { backgroundColor: '#042e41' },
    }),
  };

  const inputClass =
    'w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-800 placeholder-gray-400 outline-none transition focus:border-[#042e41] focus:ring-[3px] focus:ring-[#042e41]/10';

  const labelClass = 'mb-1.5 flex items-center gap-1.5 text-sm font-medium text-gray-700';

  const maxQty = form.availableQty ?? 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingAsset ? 'Edit Allocation' : 'New asset allocation'}
      subtitle="Assign company assets to employees and track allocations."
      maxWidth="max-w-6xl"
    >
      <form onSubmit={handleSubmit} className="flex flex-col">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* ───────── LEFT: FORM ───────── */}
          <div className="space-y-6 lg:col-span-2">
            {/* Asset Details */}
            <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <FiCpu className="text-[#042e41]" size={16} />
                <h3 className="text-sm font-semibold text-gray-800">Asset Details</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={labelClass}>
                    Asset <span className="text-red-500">*</span>
                  </label>
                  <Select
                    options={assetOptions}
                    value={selectedAssetOption}
                    onChange={handleAssetChange}
                    isLoading={assetLoading}
                    isSearchable
                    isClearable
                    placeholder={
                      assetLoading ? 'Loading assets...' : 'Search asset by code or name...'
                    }
                    noOptionsMessage={() => (assetLoading ? 'Loading...' : 'No assets found')}
                    loadingMessage={() => 'Loading assets...'}
                    styles={selectStyles}
                    filterOption={(option, inputValue) => {
                      const q = inputValue.toLowerCase();
                      const a = option.data.raw;
                      return (
                        option.label.toLowerCase().includes(q) ||
                        a.Brand?.toLowerCase().includes(q) ||
                        a.Model?.toLowerCase().includes(q) ||
                        a.SerialNumber?.toLowerCase().includes(q) ||
                        a.CategoryName?.toLowerCase().includes(q)
                      );
                    }}
                    formatOptionLabel={(option) => {
                      const a = option.raw;
                      return (
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium text-gray-800">{option.label}</span>
                          <span className="text-xs text-gray-500">
                            {a.CategoryName} · SN: {a.SerialNumber} · Available:{' '}
                            <span className="font-semibold text-emerald-600">{a.AvailableQty}</span>
                          </span>
                        </div>
                      );
                    }}
                  />
                  {!assetLoading && assets.length === 0 && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
                      <FiAlertCircle size={12} /> No assets available. Please check the asset API.
                    </p>
                  )}
                </div>

                {form.assetId && (
                  <div className="grid grid-cols-2 gap-3 rounded-lg border border-gray-100 bg-gray-50/70 p-3 sm:grid-cols-4">
                    <SummaryCell label="Asset Code" value={form.assetCode || 'N/A'} />
                    <SummaryCell label="Category" value={form.categoryName || 'N/A'} />
                    <SummaryCell label="Serial No." value={form.serialNumber || 'N/A'} />
                    <SummaryCell
                      label="Available Qty"
                      value={form.availableQty ?? 0}
                      valueClass="text-emerald-600"
                    />
                  </div>
                )}
              </div>
            </section>

            {/* Employee */}
            <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <FiUser className="text-[#042e41]" size={16} />
                <h3 className="text-sm font-semibold text-gray-800">Employee ({employees?.length})</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={labelClass}>
                    Assign To <span className="text-red-500">*</span>
                  </label>
                  <Select
                    options={employeeOptions}
                    value={selectedEmployeeOption}
                    onChange={handleEmployeeChange}
                    isLoading={employeeLoading}
                    isClearable
                    isSearchable
                    placeholder={
                      employeeLoading
                        ? 'Loading employees...'
                        : 'Search employee by name or code...'
                    }
                    noOptionsMessage={() => (employeeLoading ? 'Loading...' : 'No employees found')}
                    loadingMessage={() => 'Loading employees...'}
                    styles={selectStyles}
                    filterOption={(option, inputValue) => {
                      const search = inputValue.toLowerCase();
                      const raw = option.data.raw;
                      return (
                        option.label.toLowerCase().includes(search) ||
                        raw.departmentName?.toLowerCase().includes(search) ||
                        raw.designationName?.toLowerCase().includes(search)
                      );
                    }}
                    formatOptionLabel={(option) => (
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium text-gray-800">{option.label}</span>
                        <span className="text-xs text-gray-500">
                          {option.raw.departmentName || '—'} · {option.raw.designationName || '—'}
                        </span>
                      </div>
                    )}
                  />
                  {!employeeLoading && employees.length === 0 && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
                      <FiAlertCircle size={12} /> No employees available. Please check the employee
                      API.
                    </p>
                  )}
                </div>

                {form.employeeId && (
                  <div className="grid grid-cols-1 gap-3 rounded-lg border border-gray-100 bg-gray-50/70 p-3 sm:grid-cols-3">
                    <SummaryCell label="Employee Name" value={form.employee || 'N/A'} />
                    <SummaryCell label="Department" value={form.department || 'N/A'} />
                    <SummaryCell label="Designation" value={form.designation || 'N/A'} />
                  </div>
                )}
              </div>
            </section>

            {/* Allocation Details */}
            <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <FiLayers className="text-[#042e41]" size={16} />
                <h3 className="text-sm font-semibold text-gray-800">Allocation Details</h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelClass}>
                    Quantity <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FiHash
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      size={14}
                    />
                    <input
                      required
                      type="number"
                      min={1}
                      max={maxQty || 1}
                      name="qty"
                      value={form.qty || 1}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                  {maxQty > 0 && (
                    <p className="mt-1.5 text-xs text-gray-500">Max available: {maxQty}</p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>
                    Allocation Date <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FiCalendar
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      size={14}
                    />
                    <input
                      required
                      type="date"
                      name="allocationDate"
                      value={form.allocationDate || ''}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Expected Return</label>
                  <div className="relative">
                    <FiClock
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      size={14}
                    />
                    <input
                      type="date"
                      name="expectedReturnDate"
                      value={form.expectedReturnDate || ''}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label className={labelClass}>Allocation Status</label>
                <select
                  name="allocationStatus"
                  value={form.allocationStatus || 'Allocated'}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="Allocated">Allocated</option>
                  <option value="Returned">Returned</option>
                  <option value="Partially Returned">Partially Returned</option>
                  <option value="Lost">Lost</option>
                </select>
              </div>

              <div className="mt-4">
                <label className={labelClass}>
                  <FiFileText size={14} className="text-gray-500" /> Remarks
                </label>
                <textarea
                  name="remarks"
                  rows={3}
                  value={form.remarks || ''}
                  onChange={handleChange}
                  placeholder="e.g. 3 Dell laptops allocated for development work"
                  className={`${inputClass} resize-none`}
                />
              </div>
            </section>
          </div>

          {/* ───────── RIGHT: SUMMARY ───────── */}
          <aside className="lg:col-span-1">
            <div className="sticky top-4 space-y-4">
              <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-[#042e41] to-[#06445c] p-5 text-white shadow-sm">
                <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wide !text-white/70">
                  <FiCheckCircle size={14} /> Allocation Summary
                </div>

                <div className="space-y-3 text-sm">
                  <SummaryRow
                    icon={<FiTag size={13} />}
                    label="Asset"
                    value={form.assetName || '—'}
                    sub={form.assetCode}
                  />
                  <SummaryRow
                    icon={<FiCpu size={13} />}
                    label="Category"
                    value={form.categoryName || '—'}
                  />
                  <SummaryRow
                    icon={<FiUser size={13} />}
                    label="Employee"
                    value={form.employee || '—'}
                    sub={form.designation}
                  />
                  <SummaryRow
                    icon={<FiLayers size={13} />}
                    label="Department"
                    value={form.department || '—'}
                  />
                </div>

                <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="!text-white/70">Quantity</span>
                    <span className="font-semibold !text-white">{form.qty || 1}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="!text-white/70">Status</span>
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide !text-white">
                      {form.allocationStatus || 'Allocated'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="!text-white/70">Allocation Date</span>
                    <span className="font-medium !text-white">
                      {form.allocationDate ? formatDate(form.allocationDate) : '—'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="!text-white/70">Expected Return</span>
                    <span className="font-medium !text-white">
                      {form.expectedReturnDate ? formatDate(form.expectedReturnDate) : '—'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs text-blue-800">
                <FiInfo size={14} className="mt-0.5 shrink-0" />
                <p>
                  {editingAsset
                    ? 'Changes will update the existing allocation record.'
                    : 'A new allocation record will be created and the asset quantity will be reduced accordingly.'}
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* ─── Footer actions ─── */}
        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 active:scale-[0.98]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#042e41] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#06445c] active:scale-[0.98]"
          >
            {editingAsset ? 'Save Changes' : 'Allocate Asset'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ─── Small helpers ─── */

function SummaryCell({ label, value, valueClass = 'text-gray-800' }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">{label}</p>
      <p className={`mt-1 truncate text-sm font-semibold ${valueClass}`}>{value}</p>
    </div>
  );
}

function SummaryRow({ icon, label, value, sub }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 !text-white/60">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-medium uppercase tracking-wide !text-white/60">{label}</p>
        <p className="truncate text-sm font-semibold !text-white">{value}</p>
        {sub && <p className="truncate text-[11px] !text-white/60">{sub}</p>}
      </div>
    </div>
  );
}

function formatDate(value) {
  try {
    const d = new Date(value);
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return value;
  }
}