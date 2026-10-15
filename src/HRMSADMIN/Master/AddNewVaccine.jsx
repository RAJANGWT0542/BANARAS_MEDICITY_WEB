import React, { useState, useEffect } from 'react';
import { Plus, Syringe, Check, AlertCircle } from 'lucide-react';
import { saveVaccineApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';

function AddNewVaccine({ editData = null, onClose, onSuccess }) {
  const { user } = useAuth();

  const [vaccineName, setVaccineName] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isEdit = Boolean(editData && (editData.VaccineId || editData.vaccineId));

  useEffect(() => {
    if (editData) {
      setVaccineName(editData.VaccineName || editData.vaccineName || '');
      setDescription(editData.Description || editData.description || '');
      setIsActive(editData.IsActive ?? editData.isActive ?? true);
    } else {
      resetForm();
    }
  }, [editData]);

  const resetForm = () => {
    setVaccineName('');
    setDescription('');
    setIsActive(true);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedName = vaccineName.trim();
    if (!trimmedName) {
      setError('Please enter the vaccine name.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const userId = Number(user?.UserId ?? user?.userId ?? 1);
      const vaccineId = Number(editData?.VaccineId ?? editData?.vaccineId ?? 0);

      const payload = {
        vaccineId,
        vaccineName: trimmedName,
        description: description.trim(),
        isActive,
        createdBy: userId,
      };

      console.log('Save Vaccine Payload:', payload);
      const response = await saveVaccineApi(payload);
      console.log('Save Vaccine Response:', response);

      const isSuccess =
        response?.Status === 1 ||
        response?.status === 1 ||
        response?.Status === 200 ||
        response?.status === 200 ||
        response?.isSuccess === true ||
        response?.success === true;

      if (isSuccess) {
        const msg =
          response?.message ||
          response?.Message ||
          (isEdit ? 'Vaccine updated successfully.' : 'Vaccine saved successfully.');
        setSuccess(msg);

        setTimeout(() => {
          if (typeof onSuccess === 'function') onSuccess(response);
          if (typeof onClose === 'function') onClose();
        }, 900);
      } else {
        setError(
          response?.message ||
          response?.Message ||
          'Unable to save vaccine. Please try again.'
        );
      }
    } catch (err) {
      console.error('Save vaccine error:', err);
      setError(
        err?.response?.data?.message ||
        err?.response?.data?.Message ||
        err?.message ||
        'Unable to save vaccine. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-1">
      {/* Alert Messages */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
        >
          <AlertCircle size={15} className="shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700"
        >
          <Check size={15} className="shrink-0 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Vaccine Name */}
        <div>
          <label
            htmlFor="vaccineName"
            className="mb-1.5 block text-xs font-semibold text-slate-700 flex items-center gap-1.5"
          >
            <Syringe size={13} className="text-[#042e41]" />
            Vaccine Name <span className="text-red-500">*</span>
          </label>
          <input
            id="vaccineName"
            type="text"
            value={vaccineName}
            onChange={(event) => setVaccineName(event.target.value)}
            placeholder="e.g. Hepatitis B, COVID-19, Tetanus"
            maxLength={100}
            required
            autoFocus
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm outline-none transition focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
          />
        </div>

        {/* Status */}
        <div>
          <label
            htmlFor="isActive"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Status
          </label>
          <select
            id="isActive"
            value={String(isActive)}
            onChange={(event) => setIsActive(event.target.value === 'true')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41] cursor-pointer"
          >
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        {/* Description */}
        <div className="sm:col-span-2">
          <label
            htmlFor="description"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Description <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Enter vaccine purpose, dosage instructions, or notes..."
            rows={3}
            maxLength={250}
            className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm outline-none transition focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
          />
          <p className="mt-1 text-[11px] text-slate-400 text-right">
            {description.length}/250 characters
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-3">
        {typeof onClose === 'function' && (
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
        )}

        <button
          type="button"
          onClick={resetForm}
          disabled={saving}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 cursor-pointer disabled:opacity-50"
        >
          Reset
        </button>

        <button
          type="submit"
          disabled={saving}
          className="addButton inline-flex items-center gap-1.5 rounded-lg px-5 py-2 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
        >
          {saving ? (
            <>
              <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Plus size={14} />
              {isEdit ? 'Update Vaccine' : 'Save Vaccine'}
            </>
          )}
        </button>
      </div>
    </form>
  );
}

export default AddNewVaccine;
