import React, { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  FiCalendar,
  FiClock,
  FiFileText,
  FiBriefcase,
  FiX,
  FiCheckCircle,
  FiLoader,
} from 'react-icons/fi';
import { useAuth } from '../../../hook/AuthContext';
import { EmployeeMarkedAttendanceByAdmin } from '../../../Api/hrms';
import { toast } from 'react-toastify';

/* ---------------- helpers ---------------- */
const pad = (n) => String(n).padStart(2, '0');

const toLocalDateInput = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const toLocalTimeInput = (d = new Date()) =>
  `${pad(d.getHours())}:${pad(d.getMinutes())}`;

const getInitials = (name = '') =>
  name
    .trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('') || '?';

/* ✅ Status options — Present & Late */
const STATUS_OPTIONS = [
  {
    value: 'Present',
    label: 'Present',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
    ring: 'ring-emerald-200',
  },
  {
    value: 'Late',
    label: 'Late',
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    ring: 'ring-amber-200',
  },
];

/* ✅ Work modes — matches SP */
const WORK_MODES = [
  { value: 'Office',       label: 'Office' },
  { value: 'WorkFromHome', label: 'Work From Home' },
  { value: 'ClientSide',   label: 'Client Side' },
];

/* ---------------- component ---------------- */
function AdminAttendanceMarked({ selectedEmployee, onClose, onSubmit }) {
  const queryClient = useQueryClient();
  const { user, refreshApp } = useAuth();
  const now = useMemo(() => new Date(), []);
  const [form, setForm] = useState({
    EmployeeId: 0,
    CompanyId: 0,
    BranchId: 0,
    CreatedBy: 0,
    AttendanceDate: toLocalDateInput(now),
    CheckInTime: toLocalTimeInput(now),
    AttendanceStatus: 'Present',
    Remarks: 'admin check in',
    WorkMode: 'Office',
  });

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  /* ---------------- prefill from selectedEmployee ---------------- */
  useEffect(() => {
    if (!selectedEmployee) return;

    setForm((prev) => ({
      ...prev,
      EmployeeId: selectedEmployee.EmployeeId ?? 0,
      CompanyId: selectedEmployee.CompanyId ?? user?.CompanyId ?? 0,
      BranchId: selectedEmployee.BranchId ?? user?.BranchId ?? 0,
      CreatedBy: user?.UserId ??1,
      AttendanceStatus: 'Present',
      Remarks: selectedEmployee.Remarks || 'admin check in',
      AttendanceDate: selectedEmployee.AttendanceDate
        ? toLocalDateInput(new Date(selectedEmployee.AttendanceDate))
        : prev.AttendanceDate,
    }));
  }, [selectedEmployee, user]);

  /* ---------------- field handler ---------------- */
  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  /* ---------------- validation ---------------- */
  const validate = () => {
    const err = {};
    if (!form.EmployeeId) err.EmployeeId = 'Employee is required';
    if (!form.AttendanceDate) err.AttendanceDate = 'Date is required';
    if (!form.AttendanceStatus) err.AttendanceStatus = 'Status is required';
    if (
      ['Present', 'Late'].includes(form.AttendanceStatus) &&
      !form.CheckInTime
    )
      err.CheckInTime = 'Check-in time is required';
    if (!form.WorkMode) err.WorkMode = 'Work mode is required';
    setErrors(err);
    return Object.keys(err).length === 0;
  };



  /* ---------------- submit ---------------- */
  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = {
        EmployeeId: Number(form.EmployeeId),
        CompanyId: Number(form.CompanyId),
        BranchId: Number(form.BranchId),
        CreatedBy: Number(form.CreatedBy),
        AttendanceDate: form.AttendanceDate,
        CheckInTime: form.CheckInTime
    ? `${form.AttendanceDate}T${form.CheckInTime}:00`
    : null,
        AttendanceStatus: form.AttendanceStatus,
        Remarks: form.Remarks || '',
        WorkMode: form.WorkMode,
        latitude: null,
        longitude: null,
        deviceName: null,
        deviceIP: null,
        address: null,
      };

      console.log('Attendance payload →', payload);
      const resposne = await EmployeeMarkedAttendanceByAdmin(payload)
      console.log("Attendance Response",resposne)
      if (resposne?.status === 1) {
        queryClient.invalidateQueries({ queryKey: ['todayEmployeeDetails'] });
        queryClient.invalidateQueries({ queryKey: ['todayAbsentEmployees'] });
        queryClient.invalidateQueries({ queryKey: ['employeeList'] });
        refreshApp();
        toast.success(resposne?.message || "Attendance Marked successfully");
        onClose();
        await onSubmit?.(payload);
      } else {
        toast.error(resposne?.message||"Attendance Marked Failed")
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (!selectedEmployee) {
    return (
      <div className="p-6 text-center text-sm text-slate-500">
        No employee selected.
      </div>
    );
  }

  const statusMeta = STATUS_OPTIONS.find(
    (s) => s.value === form.AttendanceStatus
  );

  const checkInRequired = ['Present', 'Late', 'WorkFromHome'].includes(
    form.AttendanceStatus
  );

  return (
    
      <div
        className="w-full "
        onClick={(e) => e.stopPropagation()}
      >
        {/* ============== EMPLOYEE CARD ============== */}
        <div className="px-5 py-4">
          <div className="flex items-center gap-3">
            {selectedEmployee.ProfileImageBase64 ? (
              <img
                src={`data:${selectedEmployee.ProfileImageContentType};base64,${selectedEmployee.ProfileImageBase64}`}
                alt={selectedEmployee.EmployeeName}
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#042E41] text-white flex items-center justify-center text-sm font-semibold">
                {getInitials(selectedEmployee.EmployeeName)}
              </div>
            )}

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 uppercase truncate">
                {selectedEmployee.EmployeeName || '—'}
              </p>
              <p className="text-xs text-slate-500 truncate">
                {selectedEmployee.EmployeeCode} •{' '}
                {selectedEmployee.DesignationName || '—'} •{' '}
                {selectedEmployee.DepartmentName || '—'}
              </p>
            </div>

            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[11px] text-slate-500">Company</span>
              <span className="text-xs font-medium text-slate-700 truncate max-w-[220px]">
                {selectedEmployee.CompanyName || '—'}
              </span>
            </div>
          </div>
        </div>

        {/* ============== BODY ============== */}
        <div className="p-5 space-y-5 max-h-[65vh] overflow-y-auto">
          {/* --- Attendance Details --- */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
              Attendance Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Date */}
              <Field
                label="Attendance Date"
                required
                icon={<FiCalendar size={14} />}
                error={errors.AttendanceDate}
              >
                <input
                  type="date"
                  value={form.AttendanceDate}
                  max={toLocalDateInput(now)}
                  onChange={(e) =>
                    handleChange('AttendanceDate', e.target.value)
                  }
                  className="w-full bg-transparent outline-none text-sm"
                />
              </Field>

              {/* Check-in time */}
              <Field
                label="Check-in Time"
                required={checkInRequired}
                icon={<FiClock size={14} />}
                error={errors.CheckInTime}
              >
                <input
                  type="time"
                  value={form.CheckInTime}
                  onChange={(e) =>
                    handleChange('CheckInTime', e.target.value)
                  }
                  className="w-full bg-transparent outline-none text-sm"
                />
              </Field>

              {/* Work mode */}
              <Field
                label="Work Mode"
                required
                icon={<FiBriefcase size={14} />}
                error={errors.WorkMode}
              >
                <select
                  value={form.WorkMode}
                  onChange={(e) =>
                    handleChange('WorkMode', e.target.value)
                  }
                  className="w-full bg-transparent outline-none text-sm"
                >
                  {WORK_MODES.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {/* Status radio */}
            <div className="mt-4">
              <label className="block text-xs font-medium text-slate-600 mb-2">
                Attendance Status <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {STATUS_OPTIONS.map((opt) => {
                  const checked = form.AttendanceStatus === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({
                          ...prev,
                          AttendanceStatus: opt.value,
                        }));
                        if (errors.AttendanceStatus) {
                          setErrors((e) => ({
                            ...e,
                            AttendanceStatus: undefined,
                          }));
                        }
                      }}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition
                        ${
                          checked
                            ? `${opt.bg} ${opt.color} border-transparent ring-1 ${opt.ring}`
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center
                          ${checked ? 'border-current' : 'border-slate-300'}`}
                      >
                        {checked && (
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        )}
                      </span>
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {errors.AttendanceStatus && (
                <p className="mt-1 text-xs text-rose-500">
                  {errors.AttendanceStatus}
                </p>
              )}
            </div>
          </section>

          {/* --- Remarks --- */}
          <section>
            <label className="block text-xs font-medium text-slate-600 mb-2">
              Remarks
            </label>
            <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 focus-within:border-[#042E41] focus-within:ring-1 focus-within:ring-[#042E41]/20">
              <FiFileText
                size={14}
                className="text-slate-400 mt-1 shrink-0"
              />
              <textarea
                rows={3}
                value={form.Remarks}
                onChange={(e) => handleChange('Remarks', e.target.value)}
                placeholder="Add any notes…"
                className="w-full bg-transparent outline-none text-sm resize-none"
                maxLength={300}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-400 text-right">
              {form.Remarks.length} / 300
            </p>
          </section>
        </div>

        {/* ============== FOOTER ============== */}
        <div className="border-t border-slate-100 px-5 py-4 flex items-center justify-between bg-slate-50">
          <div className="text-xs text-slate-500">
            Status:{' '}
            <span className={`font-medium ${statusMeta?.color}`}>
              {statusMeta?.label || '—'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 hover:bg-white"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#042E41] text-white text-sm font-medium hover:bg-[#063a52] disabled:opacity-60"
             >
              {submitting ? (
                <>
                  <FiLoader className="animate-spin" size={14} />
                  Saving…
                </>
              ) : (
                <>
                  <FiCheckCircle size={14} />
                  Mark Attendance
                </>
              )}
            </button>
          </div>
        </div>
      </div>
  );
}

/* ============== small field wrapper ============== */
function Field({ label, required, icon, error, children }) {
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
        {icon && <span className="text-slate-400">{icon}</span>}
        {children}
      </div>
      {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
    </div>
  );
}

export default AdminAttendanceMarked;