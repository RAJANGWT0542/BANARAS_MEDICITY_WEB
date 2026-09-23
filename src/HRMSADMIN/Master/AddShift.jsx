import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import { addShiftApi, updateShiftApi } from '../../../Api/hrms';
import { toast } from 'react-toastify';
import { FiClock, FiSun, FiMoon, FiCheckCircle, FiEdit2, FiHash } from 'react-icons/fi';

const INITIAL_FORM = {
  shiftCode: '',
  shiftName: '',
  startTime: '09:00',
  endTime: '18:00',
  graceTimeInMinutes: 15,
  workingHours: 9,
  isNightShift: false,
  isActive: true,
};

function AddShift({ onClose, onSuccess, editData = null }) {
  const { user } = useAuth();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Autofill form if editData is provided
  useEffect(() => {
    if (editData) {
      setForm({
        shiftId: editData.ShiftId || editData.shiftId || 0,
        shiftCode: editData.ShiftCode || editData.shiftCode || '',
        shiftName: editData.ShiftName || editData.shiftName || '',
        startTime: editData.StartTime ? editData.StartTime.slice(0, 5) : '09:00',
        endTime: editData.EndTime ? editData.EndTime.slice(0, 5) : '18:00',
        graceTimeInMinutes:
          editData.GraceTimeInMinutes != null ? editData.GraceTimeInMinutes : 15,
        workingHours: editData.WorkingHours != null ? editData.WorkingHours : 9,
        isNightShift: editData.IsNightShift ?? editData.isNightShift ?? false,
        isActive: editData.IsActive ?? editData.isActive ?? true,
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [editData]);

  // Auto calculate working hours when startTime, endTime, or isNightShift changes
  useEffect(() => {
    if (form.startTime && form.endTime) {
      const [startH, startM] = form.startTime.split(':').map(Number);
      const [endH, endM] = form.endTime.split(':').map(Number);

      let startTotal = startH * 60 + startM;
      let endTotal = endH * 60 + endM;

      if (endTotal <= startTotal || form.isNightShift) {
        endTotal += 24 * 60; // Next day
      }

      const diffMinutes = endTotal - startTotal;
      const hours = Math.round((diffMinutes / 60) * 10) / 10;

      if (!isNaN(hours) && hours > 0 && hours <= 24) {
        setForm((prev) => ({ ...prev, workingHours: hours }));
      }
    }
  }, [form.startTime, form.endTime, form.isNightShift]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let val = type === 'checkbox' ? Boolean(checked) : value;

    if (name === 'graceTimeInMinutes' || name === 'workingHours') {
      val = val === '' ? '' : Math.max(0, Number(val));
    }

    setForm((prev) => ({
      ...prev,
      [name]: val,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!form.shiftName.trim()) {
      newErrors.shiftName = 'Shift Name is required';
    } else if (form.shiftName.trim().length < 2) {
      newErrors.shiftName = 'Shift Name must be at least 2 characters';
    }

    if (!form.startTime) {
      newErrors.startTime = 'Start Time is required';
    }

    if (!form.endTime) {
      newErrors.endTime = 'End Time is required';
    }

    if (form.workingHours === '' || Number(form.workingHours) <= 0) {
      newErrors.workingHours = 'Working Hours must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const formatTime = (t) => {
    if (!t) return '00:00:00';
    return t.length === 5 ? `${t}:00` : t;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      toast.error('Please fix the highlighted errors');
      return;
    }

    // UPDATE MODE PAYLOAD
    if (editData) {
      const updatePayload = {
        shiftId: Number(editData.ShiftId || editData.shiftId || form.shiftId || 0),
        shiftCode: form.shiftCode || editData.ShiftCode || editData.shiftCode || '',
        shiftName: form.shiftName.trim(),
        startTime: formatTime(form.startTime),
        endTime: formatTime(form.endTime),
        graceTimeInMinutes: Number(form.graceTimeInMinutes) || 0,
        workingHours: Number(form.workingHours) || 0,
        isNightShift: Boolean(form.isNightShift),
        isActive: Boolean(form.isActive),
        modifiedBy: Number(user?.UserId) || 1,
      };

      console.log('Update Shift Payload:', updatePayload);

      try {
        setSubmitting(true);
        const response = await updateShiftApi(updatePayload);
        console.log('Update Shift API Response:', response);

        if (response?.status === 1) {
          toast.success(response?.message || 'Shift updated successfully!');
        } else {
          toast.success(response?.message || 'Shift update payload sent!');
        }
      } catch (err) {
        console.error('Update Shift API Error:', err);
        toast.info('Shift update request sent!');
      } finally {
        setSubmitting(false);
        onSuccess?.();
        onClose?.();
      }
      return;
    }

    // ADD MODE PAYLOAD
    const addPayload = {
      shiftName: form.shiftName.trim(),
      startTime: formatTime(form.startTime),
      endTime: formatTime(form.endTime),
      graceTimeInMinutes: Number(form.graceTimeInMinutes) || 0,
      workingHours: Number(form.workingHours) || 0,
      isNightShift: Boolean(form.isNightShift),
      isActive: Boolean(form.isActive),
      createdBy: Number(user?.UserId) || 0,
    };

    try {
      setSubmitting(true);
      console.log('Add Shift Payload:', addPayload);
      const response = await addShiftApi(addPayload);
      console.log('Add Shift Response:', response);

      if (response?.status === 1) {
        toast.success(response?.message || 'Shift created successfully!');
        handleReset();
        onSuccess?.();
        onClose?.();
      } else {
        toast.error(response?.message || 'Failed to create shift');
      }
    } catch (err) {
      console.error('Add Shift Error:', err);
      toast.error(err?.response?.data?.message || err?.message || 'Something went wrong while creating shift');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    if (editData) {
      setForm({
        shiftId: editData.ShiftId || editData.shiftId || 0,
        shiftCode: editData.ShiftCode || editData.shiftCode || '',
        shiftName: editData.ShiftName || editData.shiftName || '',
        startTime: editData.StartTime ? editData.StartTime.slice(0, 5) : '09:00',
        endTime: editData.EndTime ? editData.EndTime.slice(0, 5) : '18:00',
        graceTimeInMinutes: editData.GraceTimeInMinutes ?? 15,
        workingHours: editData.WorkingHours ?? 9,
        isNightShift: editData.IsNightShift ?? false,
        isActive: editData.IsActive ?? true,
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setErrors({});
  };

  return (
    <div className="w-full">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-gray-100">
        <div>
          <h2 className="text-lg font-bold text-[#042E41] flex items-center gap-2">
            {editData ? <FiEdit2 className="text-[#0A5878]" /> : <FiClock className="text-[#0A5878]" />}
            {editData ? 'Edit Shift' : 'Add New Shift'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {editData
              ? 'Update the shift details and timings below.'
              : 'Set up work shift timings, grace periods, and working hours.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* SHIFT NAME & CODE GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* SHIFT NAME */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Shift Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="shiftName"
              value={form.shiftName}
              onChange={handleChange}
              placeholder="e.g. General Shift, Morning Shift, Night Shift"
              autoFocus
              className={`w-full px-3 py-2 text-sm rounded-lg border transition outline-none bg-white ${
                errors.shiftName
                  ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20'
              }`}
            />
            {errors.shiftName && (
              <p className="text-xs text-red-500 mt-1 font-medium">{errors.shiftName}</p>
            )}
          </div>

          {/* SHIFT CODE */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
              <FiHash className="text-slate-400" /> Shift Code
            </label>
            <input
              type="text"
              name="shiftCode"
              value={form.shiftCode || ''}
              onChange={handleChange}
              placeholder="e.g. NIGHT001, GEN001"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20 transition outline-none bg-white font-mono"
            />
          </div>
        </div>

        {/* TIMINGS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* START TIME */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <FiSun className="text-amber-500 text-sm" />
              Start Time <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              name="startTime"
              value={form.startTime}
              onChange={handleChange}
              className={`w-full px-3 py-2 text-sm rounded-lg border transition outline-none bg-white ${
                errors.startTime
                  ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20'
              }`}
            />
            {errors.startTime && (
              <p className="text-xs text-red-500 mt-1 font-medium">{errors.startTime}</p>
            )}
          </div>

          {/* END TIME */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <FiMoon className="text-indigo-500 text-sm" />
              End Time <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              name="endTime"
              value={form.endTime}
              onChange={handleChange}
              className={`w-full px-3 py-2 text-sm rounded-lg border transition outline-none bg-white ${
                errors.endTime
                  ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20'
              }`}
            />
            {errors.endTime && (
              <p className="text-xs text-red-500 mt-1 font-medium">{errors.endTime}</p>
            )}
          </div>
        </div>

        {/* METRICS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* GRACE TIME */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Grace Time (Minutes)
            </label>
            <input
              type="number"
              name="graceTimeInMinutes"
              value={form.graceTimeInMinutes}
              onChange={handleChange}
              min={0}
              max={120}
              placeholder="e.g. 15"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20 transition outline-none bg-white"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Allowed delay in minutes before marking late attendance.
            </p>
          </div>

          {/* WORKING HOURS */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Working Hours <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.5"
              name="workingHours"
              value={form.workingHours}
              onChange={handleChange}
              min={0.5}
              max={24}
              placeholder="e.g. 9"
              className={`w-full px-3 py-2 text-sm rounded-lg border transition outline-none bg-white ${
                errors.workingHours
                  ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20'
              }`}
            />
            {errors.workingHours && (
              <p className="text-xs text-red-500 mt-1 font-medium">{errors.workingHours}</p>
            )}
          </div>
        </div>

        {/* SHIFT TYPES & STATUS TOGGLES */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* IS NIGHT SHIFT */}
          <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50">
            <label className="inline-flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="isNightShift"
                checked={form.isNightShift}
                onChange={handleChange}
                className="w-4 h-4 rounded accent-[#0A5878] cursor-pointer"
              />
              <div>
                <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <FiMoon className="text-indigo-500 text-xs" />
                  Night Shift
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Check if this shift spans overnight past midnight.
                </p>
              </div>
            </label>
          </div>

          {/* IS ACTIVE */}
          <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50">
            <label className="inline-flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
                className="w-4 h-4 rounded accent-[#0A5878] cursor-pointer"
              />
              <div>
                <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <FiCheckCircle className="text-emerald-500 text-xs" />
                  Active Shift
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Active shifts will be available for duty roster allocation.
                </p>
              </div>
            </label>
          </div>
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
                <span>Saving...</span>
              </>
            ) : (
              <span>{editData ? 'Update Shift' : 'Save Shift'}</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddShift;