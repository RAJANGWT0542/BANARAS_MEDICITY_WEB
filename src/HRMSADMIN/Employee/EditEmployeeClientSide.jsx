// src/components/.../EditEmployeeClientSide.jsx
import React, { useState, useEffect } from 'react';
import { FiX, FiSave, FiCalendar, FiUser, FiFileText } from 'react-icons/fi';
import { FaHospital } from 'react-icons/fa';
import { updateClientSideEmployeeApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import { toast } from 'react-toastify';

function EditEmployeeClientSide({ selectedEmployee, onClose, onSave }) {
    const {refreshApp,user} = useAuth()
  const toInputDate = (val) => {
    if (!val) return '';
    const d = new Date(val);
    if (isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  console.log(user)

  const [form, setForm] = useState({
    permissionId: '',
    fromDate: '',
    toDate: '',
    hospitalName: '',
    reason: '',
    modifiedBy: '',
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Prefill from selectedEmployee
  useEffect(() => {
    if (selectedEmployee) {
      setForm({
        permissionId: selectedEmployee.PermissionId || '',
        fromDate: toInputDate(selectedEmployee.FromDate),
        toDate: toInputDate(selectedEmployee.ToDate),
        hospitalName: selectedEmployee.HospitalName || '',
        reason: selectedEmployee.Reason || '',
        modifiedBy:user?.UserId,
      });
    }
  }, [selectedEmployee]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.fromDate) errs.fromDate = 'From date is required';
    if (!form.toDate) errs.toDate = 'To date is required';
    if (form.fromDate && form.toDate && form.toDate < form.fromDate) {
      errs.toDate = 'To date cannot be before From date';
    }
    if (!form.hospitalName.trim()) errs.hospitalName = 'Hospital name is required';
    if (!form.reason.trim()) errs.reason = 'Reason is required';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    if (!validate()) return;

    const payload = {
      permissionId: Number(form.permissionId),
      fromDate: form.fromDate,
      toDate: form.toDate,
      hospitalName: form.hospitalName.trim(),
      reason: form.reason.trim(),
      modifiedBy: Number(form.modifiedBy),
    };

    try {
      setSaving(true);
      console.log('Submitting payload:', payload);
      const response = await updateClientSideEmployeeApi(payload);
      if(response?.Status===1){
        toast.success(response?.Message)
        refreshApp()
        onClose()
      }else{
        toast.error(response?.Message)
      }
    } catch (err) {
      console.error('Update failed:', err);
      toast.error("Failed to update leave!")
    } finally {
      setSaving(false);
    }
  };

  if (!selectedEmployee) {
    return (
      <div className="p-6 text-center text-sm text-gray-500">
        No employee selected.
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className=" w-full overflow-hidden"
    >
   
      {/* ---------- Employee info strip ---------- */}
      <div className=" flex flex-wrap gap-4 text-xs text-gray-600">
        <div className="flex items-center gap-1.5">
          <FiUser size={12} className="text-[#2265a8]" />
          <span className="font-medium text-gray-700">Employee:</span>
          <span>{selectedEmployee.EmployeeName || '—'}</span>
        </div>
        
        <div className="flex items-center gap-1.5">
          <span className="font-medium text-gray-700">Status:</span>
          <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
            {selectedEmployee.PermissionStatus || 'Active'}
          </span>
        </div>
      </div>

      {/* ---------- Body ---------- */}
      <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* From Date */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            From Date <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <FiCalendar
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="date"
              value={form.fromDate}
              onChange={handleChange('fromDate')}
              className={`w-full pl-9 pr-3 py-2 inputBox text-sm ${
                errors.fromDate ? 'border-red-400' : ''
              }`}
            />
          </div>
          {errors.fromDate && (
            <p className="text-[11px] text-red-500 mt-1">{errors.fromDate}</p>
          )}
        </div>

        {/* To Date */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            To Date <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <FiCalendar
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="date"
              value={form.toDate}
              onChange={handleChange('toDate')}
              className={`w-full pl-9 pr-3 py-2 inputBox text-sm ${
                errors.toDate ? 'border-red-400' : ''
              }`}
            />
          </div>
          {errors.toDate && (
            <p className="text-[11px] text-red-500 mt-1">{errors.toDate}</p>
          )}
        </div>

        {/* Hospital Name */}
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Hospital Name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <FaHospital
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={form.hospitalName}
              onChange={handleChange('hospitalName')}
              placeholder="Enter hospital name"
              className={`w-full pl-9 pr-3 py-2 inputBox text-sm ${
                errors.hospitalName ? 'border-red-400' : ''
              }`}
            />
          </div>
          {errors.hospitalName && (
            <p className="text-[11px] text-red-500 mt-1">{errors.hospitalName}</p>
          )}
        </div>

        {/* Reason */}
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Reason <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={3}
            value={form.reason}
            onChange={handleChange('reason')}
            placeholder="Enter reason for update"
            className={`w-full px-3 py-2 inputBox text-sm resize-none ${
              errors.reason ? 'border-red-400' : ''
            }`}
          />
          {errors.reason && (
            <p className="text-[11px] text-red-500 mt-1">{errors.reason}</p>
          )}
        </div>
      </div>

      {/* ---------- Footer ---------- */}
      <div className="px-6 py-4   flex items-center justify-end gap-3">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-5 py-2 rounded-xl pointer border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-100 transition disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 pointer px-5 py-2 rounded-xl bg-[#032e40] text-white text-sm font-semibold hover:bg-[#032e40]/90 transition disabled:opacity-50"
        >
          <FiSave size={16} />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

export default EditEmployeeClientSide;