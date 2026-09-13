import React, { useState } from 'react';
import { MapPin, FileText, CheckCircle2, Loader2 } from 'lucide-react';
import { addAttedanceApi } from '../../../Api/kaizen';
import { useKAuth } from '../../../hook/KAuthContext';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';

function AddAttendanceMarked({ onClose }) {
  const { Kuser, refreshApp, } = useKAuth();
  const [workLocation, setWorkLocation] = useState('office');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const attendanceMarked = async () => {
    // 1. Validation with SweetAlert
    if (!Kuser?.id) {
      toast.warning('Please login again')
      return;
    }

    const payload = {
      employeeId: Kuser?.id,
      workLocation: workLocation,
      reason: reason,
    };

    try {
      setLoading(true);
      const response = await addAttedanceApi(payload);
      refreshApp()
      console.log('marked response', response);
      onClose?.();
      toast.success("Attendance Marked Successfully")
    } catch (err) {
      console.log('error', err);
    } finally {
      setLoading(false);
    }
  };

  // Prevent closing modal while loading
  const handleCancel = () => {
    if (loading) return;
    onClose?.();
  };

  const locationOptions = [
    { value: 'office', label: 'Office', hint: 'On-site work' },
    { value: 'remote', label: 'Remote / Work From Home', hint: 'Working remotely' },
    { value: 'client', label: 'Client Site', hint: 'At client location' },
    { value: 'field', label: 'Field Work', hint: 'Out in the field' },
  ];

  return (
    <div className="flex flex-col gap-6 px-1 py-1">
      {/* Work Location */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <MapPin size={16} className="text-[#042E41]" />
          <label className="text-sm font-semibold text-slate-700">
            Work Location <span className="text-rose-500">*</span>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {locationOptions.map((opt) => {
            const selected = workLocation === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setWorkLocation(opt.value)}
                disabled={loading}
                className={`flex items-start gap-3 rounded-xl pointer border p-3 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:opacity-60 disabled:cursor-not-allowed ${
                  selected
                    ? 'border-[#042E41] bg-indigo-50 ring-1 ring-[#042E41]'
                    : 'border-slate-200 bg-white hover:border-[#042E41] hover:bg-slate-50'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                    selected
                      ? 'border-[#042E41] bg-[#042E41]'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {selected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </span>

                <span className="flex flex-col">
                  <span
                    className={`text-sm font-medium ${
                      selected ? 'textColor' : 'text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </span>
                  <span className="text-xs text-slate-400">{opt.hint}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Reason */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <FileText size={16} className="text-[#042E41]" />
          <label className="text-sm font-semibold text-slate-700">
            Reason{' '}
            <span className="font-normal text-slate-400">(optional)</span>
          </label>
        </div>

        <textarea
          rows={3}
          maxLength={250}
          placeholder="Add a note (optional)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          disabled={loading}
          className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 transition-colors focus:border-[#042E41] focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
        />

        <div className="flex justify-end">
          <span className="text-[11px] text-slate-400">
            {reason.length}/250
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={handleCancel}
          disabled={loading}
          className="rounded-lg border pointer cancleButton px-4 py-2 text-sm font-semibold text-gray-50 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={attendanceMarked}
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white addButton disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Marking…</span>
            </>
          ) : (
            <>
              <CheckCircle2 size={16} />
              <span>Mark Attendance</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default AddAttendanceMarked;