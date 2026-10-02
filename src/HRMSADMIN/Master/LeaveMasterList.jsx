import React, { useEffect, useMemo, useState } from 'react';
import {
  FiRefreshCw,
  FiPlus,
  FiEdit2,
  FiSearch,
  FiX,
  FiSave,
  FiLoader,
  FiCheckCircle,
  FiXCircle,
  FiCalendar,
} from 'react-icons/fi';
import { getAllLeaveTypesApi, saveUpdateLeaveApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import { toast } from 'react-toastify';

/* ---------------- constants ---------------- */
const GENDER_OPTIONS = ['All', 'Male', 'Female'];

/* ---------------- helpers ---------------- */
const toBool = (v) => v === true || v === 'true' || v === 1;

/* =====================================================
   MAIN PAGE
===================================================== */
function LeaveMasterList() {
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const { globalSearch } = useAuth();

  // modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' | 'edit'
  const [form, setForm] = useState(getEmptyForm());
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  /* ---------------- fetch ---------------- */
  useEffect(() => {
    fetchAllLeaveTypes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchAllLeaveTypes = async () => {
    try {
      setLoading(true);
      const response = await getAllLeaveTypesApi();
      console.log('All leave type data', response);

      if (response?.status === 1 && Array.isArray(response.data)) {
        setLeaveTypes(response.data);
      } else {
        setLeaveTypes([]);
      }
    } catch (error) {
      console.error('Error fetching leave types:', error);
      setLeaveTypes([]);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- filtered ---------------- */
  const filteredLeaveTypes = useMemo(() => {
    const q = globalSearch?.trim().toLowerCase();
    if (!q) return leaveTypes;
    return leaveTypes.filter(
      (l) =>
        l.LeaveCode?.toLowerCase().includes(q) ||
        l.LeaveName?.toLowerCase().includes(q) ||
        l.Description?.toLowerCase().includes(q)
    );
  }, [leaveTypes, globalSearch]);

  /* ---------------- handlers ---------------- */
  const handleOpenAdd = () => {
    setForm(getEmptyForm());
    setErrors({});
    setModalMode('add');
    setModalOpen(true);
  };

  const handleOpenEdit = (leave) => {
    setForm({
      LeaveTypeId: leave.LeaveTypeId ?? 0,
      LeaveCode: leave.LeaveCode || '',
      LeaveName: leave.LeaveName || '',
      Description: leave.Description || '',
      IsPaid: toBool(leave.IsPaid),
      IsActive: toBool(leave.IsActive),
      GenderApplicable: leave.GenderApplicable || 'All',
      MaxDaysPerYear: leave.MaxDaysPerYear ?? 0,
      CanCarryForward: toBool(leave.CanCarryForward),
      MaxCarryForwardDays: leave.MaxCarryForwardDays ?? 0,
    });
    setErrors({});
    setModalMode('edit');
    setModalOpen(true);
  };

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  /* ---------------- validation: ALL fields required ---------------- */
  const validate = () => {
    const err = {};

    if (!form.LeaveCode?.trim()) err.LeaveCode = 'Leave code is required';
    if (!form.LeaveName?.trim()) err.LeaveName = 'Leave name is required';
    if (!form.Description?.trim()) err.Description = 'Description is required';
    if (!form.GenderApplicable) err.GenderApplicable = 'Gender is required';

    if (
      form.MaxDaysPerYear === '' ||
      form.MaxDaysPerYear === null ||
      form.MaxDaysPerYear === undefined
    ) {
      err.MaxDaysPerYear = 'Max days per year is required';
    } else if (Number(form.MaxDaysPerYear) <= 0) {
      err.MaxDaysPerYear = 'Must be greater than 0';
    }

    if (typeof form.IsPaid !== 'boolean') err.IsPaid = 'Is Paid is required';
    if (typeof form.IsActive !== 'boolean') err.IsActive = 'Is Active is required';
    if (typeof form.CanCarryForward !== 'boolean')
      err.CanCarryForward = 'Can Carry Forward is required';

    if (form.CanCarryForward) {
      if (
        form.MaxCarryForwardDays === '' ||
        form.MaxCarryForwardDays === null ||
        form.MaxCarryForwardDays === undefined
      ) {
        err.MaxCarryForwardDays = 'Max carry forward days is required';
      } else if (Number(form.MaxCarryForwardDays) < 0) {
        err.MaxCarryForwardDays = 'Cannot be negative';
      }
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        MaxDaysPerYear: Number(form.MaxDaysPerYear) || 0,
        MaxCarryForwardDays: Number(form.MaxCarryForwardDays) || 0,
      };

      console.log(`${modalMode === 'add' ? 'Create' : 'Update'} payload →`, payload);

      const response = await saveUpdateLeaveApi(payload);
      console.log('leave api called successfully', response);

      if (response?.Status === 1) {
        await fetchAllLeaveTypes();
        toast.success(
          response?.Message ||
            `${modalMode === 'add' ? 'Created' : 'Updated'} successfully!`
        );
        setModalOpen(false);
      } else {
        toast.error(
          response?.Message ||
            `${modalMode === 'add' ? 'Failed to create' : 'Failed to update'}!`
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  /* =====================================================
     RENDER
  ===================================================== */
  return (
    <div className="min-h-screen ">
      <div className="mx-auto ">
        {/* ============== HEADER ============== */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100">
            <div>
              <h1 className="text-base font-semibold text-slate-800">
                Leave Master
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Total Leave Types: {leaveTypes.length}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Refresh */}
              <button
                type="button"
                onClick={fetchAllLeaveTypes}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                <FiRefreshCw
                  size={14}
                  className={loading ? 'animate-spin' : ''}
                />
                Refresh
              </button>

              {/* Add */}
              <button
                type="button"
                onClick={handleOpenAdd}
                className="inline-flex items-center gap-1.5 px-3 py-2 addButton"
              >
                <FiPlus size={14} />
                Add Leave
              </button>
            </div>
          </div>

          {/* ============== TABLE ============== */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="py-16 text-center text-sm text-slate-500">
                <FiLoader
                  size={20}
                  className="inline animate-spin text-slate-400 mb-2"
                />
                <p>Loading leave types…</p>
              </div>
            ) : filteredLeaveTypes.length === 0 ? (
              <div className="py-16 text-center text-sm text-slate-500">
                No leave types found
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-left">
                    <th className="px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">
                      #
                    </th>
                    <th className="px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">
                      Code
                    </th>
                    <th className="px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">
                      Leave Name
                    </th>
                    <th className="px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">
                      Description
                    </th>
                    <th className="px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">
                      Gender
                    </th>
                    <th className="px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide text-center">
                      Max Days
                    </th>
                    <th className="px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide text-center">
                      Paid
                    </th>
                    <th className="px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide text-center">
                      Status
                    </th>
                    <th className="px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide text-center">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeaveTypes.map((leave, idx) => (
                    <tr
                      key={leave.LeaveTypeId}
                      className="border-b border-slate-50 hover:bg-slate-50/60 transition"
                    >
                      <td className="px-4 py-3 text-slate-500 text-xs">
                        {idx + 1}
                      </td>

                      <td className="px-4 py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#042E41]/8 text-[#042E41] text-xs font-semibold">
                          {leave.LeaveCode}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800">
                          {leave.LeaveName}
                        </p>
                      </td>

                      <td className="px-4 py-3 text-slate-600 max-w-[260px]">
                        <p className="truncate" title={leave.Description}>
                          {leave.Description || '—'}
                        </p>
                      </td>

                      <td className="px-4 py-3 text-slate-600 text-xs">
                        {leave.GenderApplicable || 'All'}
                      </td>

                      <td className="px-4 py-3 text-center text-slate-700 font-medium">
                        {leave.MaxDaysPerYear ?? 0}
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            leave.IsPaid
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {leave.IsPaid ? (
                            <FiCheckCircle size={10} />
                          ) : (
                            <FiXCircle size={10} />
                          )}
                          {leave.IsPaid ? 'Paid' : 'Unpaid'}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            leave.IsActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {leave.IsActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(leave)}
                          className="p-2 rounded-lg text-slate-500 hover:text-[#042E41] hover:bg-[#042E41]/8 transition"
                          title="Edit"
                        >
                          <FiEdit2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* ============== FOOTER ============== */}
          {!loading && filteredLeaveTypes.length > 0 && (
            <div className="px-4 py-3 border-t border-slate-100 text-xs text-slate-500">
              Showing {filteredLeaveTypes.length} of {leaveTypes.length} leave types
            </div>
          )}
        </div>
      </div>

      {/* ============== MODAL ============== */}
      {modalOpen && (
        <LeaveTypeModal
          mode={modalMode}
          form={form}
          errors={errors}
          saving={saving}
          onChange={handleChange}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

/* =====================================================
   EMPTY FORM
===================================================== */
function getEmptyForm() {
  return {
    LeaveTypeId: 0,
    LeaveCode: '',
    LeaveName: '',
    Description: '',
    IsPaid: true,
    IsActive: true,
    GenderApplicable: 'All',
    MaxDaysPerYear: 0,
    CanCarryForward: false,
    MaxCarryForwardDays: 0,
  };
}

/* =====================================================
   MODAL
===================================================== */
function LeaveTypeModal({
  mode,
  form,
  errors,
  saving,
  onChange,
  onClose,
  onSave,
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#042E41] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
              <FiCalendar className="text-white" size={16} />
            </div>
            <div>
              <h2 className="text-white text-sm font-semibold">
                {mode === 'add' ? 'Add Leave Type' : 'Edit Leave Type'}
              </h2>
              <p className="text-white/70 text-xs">
                {mode === 'add'
                  ? 'Create a new leave type'
                  : 'Update leave type details'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-white/80 hover:bg-white/10"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Leave Code" required error={errors.LeaveCode}>
              <input
                type="text"
                value={form.LeaveCode}
                onChange={(e) =>
                  onChange('LeaveCode', e.target.value.toUpperCase())
                }
                placeholder="e.g. CL"
                maxLength={10}
                className="w-full bg-transparent outline-none text-sm"
              />
            </Field>

            <Field label="Leave Name" required error={errors.LeaveName}>
              <input
                type="text"
                value={form.LeaveName}
                onChange={(e) => onChange('LeaveName', e.target.value)}
                placeholder="e.g. Casual Leave"
                className="w-full bg-transparent outline-none text-sm"
              />
            </Field>

            <Field
              label="Gender Applicable"
              required
              error={errors.GenderApplicable}
            >
              <select
                value={form.GenderApplicable}
                onChange={(e) =>
                  onChange('GenderApplicable', e.target.value)
                }
                className="w-full bg-transparent outline-none text-sm"
              >
                {GENDER_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label="Max Days Per Year"
              required
              error={errors.MaxDaysPerYear}
            >
              <input
                type="number"
                min={1}
                value={form.MaxDaysPerYear}
                onChange={(e) =>
                  onChange('MaxDaysPerYear', e.target.value)
                }
                className="w-full bg-transparent outline-none text-sm"
              />
            </Field>
          </div>

          <Field
            label="Description"
            required
            error={errors.Description}
          >
            <textarea
              rows={2}
              value={form.Description}
              onChange={(e) => onChange('Description', e.target.value)}
              placeholder="Short description…"
              maxLength={200}
              className="w-full bg-transparent outline-none text-sm resize-none"
            />
          </Field>

          {/* Toggles */}
          <div className="pt-2">
            <label className="block text-xs font-medium text-slate-600 mb-2">
              Flags <span className="text-rose-500">*</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Toggle
                label="Is Paid"
                checked={form.IsPaid}
                onChange={(v) => onChange('IsPaid', v)}
                required
                error={errors.IsPaid}
              />
              <Toggle
                label="Is Active"
                checked={form.IsActive}
                onChange={(v) => onChange('IsActive', v)}
                required
                error={errors.IsActive}
              />
              <Toggle
                label="Can Carry Forward"
                checked={form.CanCarryForward}
                onChange={(v) => onChange('CanCarryForward', v)}
                required
                error={errors.CanCarryForward}
              />
            </div>
          </div>

          {form.CanCarryForward && (
            <Field
              label="Max Carry Forward Days"
              required
              error={errors.MaxCarryForwardDays}
            >
              <input
                type="number"
                min={0}
                value={form.MaxCarryForwardDays}
                onChange={(e) =>
                  onChange('MaxCarryForwardDays', e.target.value)
                }
                className="w-full bg-transparent outline-none text-sm"
              />
            </Field>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 px-5 py-4 flex items-center justify-end gap-2 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 hover:bg-white"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 addButton"
          >
            {saving ? (
              <>
                <FiLoader className="animate-spin" size={14} />
                Saving…
              </>
            ) : (
              <>
                <FiSave size={14} />
                {mode === 'add' ? 'Create' : 'Update'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* =====================================================
   SMALL FIELD WRAPPER
===================================================== */
function Field({ label, required, error, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1.5">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <div
        className={`flex items-center gap-2 rounded-lg border bg-white px-3 py-2 transition
          ${
            error
              ? 'border-rose-300 ring-1 ring-rose-100'
              : 'border-slate-200 focus-within:border-[#042E41] focus-within:ring-1 focus-within:ring-[#042E41]/20'
          }`}
      >
        {children}
      </div>
      {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
    </div>
  );
}

/* =====================================================
   TOGGLE
===================================================== */
function Toggle({ label, checked, onChange, required, error }) {
  return (
    <div>
      <label
        className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg border cursor-pointer transition
          ${
            error
              ? 'border-rose-300 ring-1 ring-rose-100'
              : 'border-slate-200 hover:border-slate-300'
          }`}
      >
        <span className="text-xs font-medium text-slate-700">
          {label} {required && <span className="text-rose-500">*</span>}
        </span>
        <button
          type="button"
          onClick={() => onChange(!checked)}
          className={`relative w-9 h-5 rounded-full transition ${
            checked ? 'bg-[#042E41]' : 'bg-slate-300'
          }`}
        >
          <span
            className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
              checked ? 'translate-x-4' : 'translate-x-0.5'
            }`}
          />
        </button>
      </label>
      {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
    </div>
  );
}

export default LeaveMasterList;