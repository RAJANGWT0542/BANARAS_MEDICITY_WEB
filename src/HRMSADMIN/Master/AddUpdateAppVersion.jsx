import React, { useEffect, useState } from 'react';
import { getAppVersionApi, createUpdateAppVersionApi } from '../../../Api/hrms';
import { toast } from 'react-toastify';
import { formatDateTime } from '../../utils/dateUtils';
import { Edit } from 'lucide-react';

const PLATFORMS = [
  { key: 'android', label: 'Android', icon: '🤖' },
  { key: 'ios', label: 'IOS', icon: '🍎' },
];

function AddUpdateAppVersion() {
  const [platform, setPlatform] = useState('android');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    versionCode: '',
    versionName: '',
    downloadUrl: '',
    releaseNotes: '',
    isMandatory: false,
    isActive: true,
  });
  const [saving, setSaving] = useState(false);

  // ---------- Fetch ----------
  useEffect(() => {
    getCurrentAppVersion();
  }, [platform]);

  const getCurrentAppVersion = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAppVersionApi(platform);
      console.log('app version:', res);

      if (res?.status === 1 && res?.data) {
        setData(res.data);
      } else {
        setData(null);
      }
    } catch (err) {
      console.log('getAppVersionApi error:', err);
      setError('Failed to load app version');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  // ---------- Open Edit ----------
  const openEdit = () => {
    setForm({
      versionCode: data?.VersionCode ?? '',
      versionName: data?.VersionName ?? '',
      downloadUrl: data?.DownloadUrl ?? '',
      releaseNotes: data?.ReleaseNotes ?? '',
      isMandatory: data?.IsMandatory ?? false,
      isActive: data?.IsActive ?? true,
    });
    setShowModal(true);
  };

  // ---------- Submit ----------
  const handleSave = async () => {
    try {
      setSaving(true);

      const payload = {
        platform: platform.charAt(0).toUpperCase() + platform.slice(1), // "Android" / "Ios"
        versionCode: Number(form.versionCode) || 0,
        versionName: form.versionName?.trim() || '',
        downloadUrl: form.downloadUrl?.trim() || '',
        releaseNotes: form.releaseNotes?.trim() || '',
        isMandatory: Boolean(form.isMandatory),
        isActive: Boolean(form.isActive),
      };

      const res = await createUpdateAppVersionApi(payload);
      console.log('save response:', res);

      if (res?.status === 1) {
        // alert(res.message || 'Saved successfully');
        toast.success(res.message || 'Saved successfully');
        setShowModal(false);
        getCurrentAppVersion(); // refresh
      } else {
        // alert(res?.message || 'Save failed');
        toast.error(res?.message || 'Save failed');
      }
    } catch (err) {
      console.log('save error:', err);
      alert('Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  // ---------- Render ----------
  return (
    <div className="p-5">
      {/* Platform switcher */}
      <div className="flex gap-2 mb-5">
        {PLATFORMS.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => setPlatform(p.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 border ${
              platform === p.key
                ? 'bg-[#042e41] text-white border-[#042e41]'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            <span>{p.icon}</span>
            {p.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-[3px] border-slate-200 border-t-[#042e41]" />
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="text-center py-12 text-sm text-red-600 font-medium">
          {error}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && !data && (
        <div className="flex flex-col items-center justify-center py-16 border border-dashed border-slate-300 rounded-xl">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-2xl mb-3">
            📱
          </div>
          <p className="text-sm text-slate-500 font-medium">
            No app version configured
          </p>
          <button
            type="button"
            onClick={() => {
              setForm({
                versionCode: '',
                versionName: '',
                downloadUrl: '',
                releaseNotes: '',
                isMandatory: false,
                isActive: true,
              });
              setShowModal(true);
            }}
            className="mt-4 px-4 py-2 text-sm font-medium rounded-lg bg-[#042e41] text-white hover:bg-[#03212f] transition"
          >
            + Add Version
          </button>
        </div>
      )}

      {/* Data card */}
      {!loading && !error && data && (
        <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
          {/* Header */}
          <div className="px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center !text-white justify-center text-xl border border-white/25">
                {platform === 'android' ? '🤖' : '🍎'}
              </div>
              <div>
                <p className="text-xs text-white/70 uppercase tracking-wide">
                  {data.Platform}
                </p>
                <p className="text-lg font-bold">
                  v{data.VersionName}{' '}
                  <span className="text-xs font-normal text-white/70">
                    (code {data.VersionCode})
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openEdit}
              className="p-2 addButton "
            >
              <Edit size={16}/>
            </button>
          </div>

          {/* Body */}
          <div className="p-5 space-y-4">
            {/* Status badges */}
            <div className="flex flex-wrap gap-2">
              <span
                className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                  data.IsActive
                    ? 'bg-green-100 text-green-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {data.IsActive ? '● Active' : '○ Inactive'}
              </span>

              <span
                className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                  data.IsMandatory
                    ? 'bg-red-100 text-red-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {data.IsMandatory ? '⚠ Mandatory' : 'Optional'}
              </span>
            </div>

            {/* Download URL */}
            <div>
              <p className="text-[11px] text-slate-500 font-medium uppercase tracking-wide mb-1">
                Download URL
              </p>
              <a
                href={data.DownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:underline break-all"
              >
                {data.DownloadUrl}
              </a>
            </div>

            {/* Release Notes */}
            <div>
              <p className="text-[11px] text-slate-500 font-medium uppercase tracking-wide mb-1">
                Release Notes
              </p>
              <p className="text-sm text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-100 whitespace-pre-wrap">
                {data.ReleaseNotes || '—'}
              </p>
            </div>

            {/* Created */}
            <div className="pt-3 border-t border-slate-100 text-xs text-slate-500">
              Last updated: {formatDateTime(data.CreatedDate)}
            </div>
          </div>
        </div>
      )}

      {/* ============ EDIT MODAL ============ */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => !saving && setShowModal(false)}
        >
          <div
            className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="px-5 py-4 bg-[#042e41] text-white flex items-center justify-between shrink-0">
              <h2 className="text-base font-semibold">
                {data ? 'Edit App Version' : 'Add App Version'}
              </h2>
              <button
                type="button"
                onClick={() => !saving && setShowModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/15 transition"
              >
                ✕
              </button>
            </div>

            {/* Modal body */}
            <div className="p-5 space-y-4 overflow-y-auto flex-1 min-h-0">
              <Field label="Platform">
                <input
                  type="text"
                  value={platform === 'android' ? 'Android' : 'iOS'}
                  disabled
                  className="w-full rounded-md border border-slate-300 bg-slate-100 px-3 py-2 text-sm text-slate-500"
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Version Code" required>
                  <input
                    type="number"
                    value={form.versionCode}
                    onChange={(e) =>
                      setForm({ ...form, versionCode: e.target.value })
                    }
                    placeholder="e.g. 15"
                    className="w-full inputBox px-2"
                  />
                </Field>

                <Field label="Version Name" required>
                  <input
                    type="text"
                    value={form.versionName}
                    onChange={(e) =>
                      setForm({ ...form, versionName: e.target.value })
                    }
                    placeholder="e.g. 15.0"
                    className="w-full inputBox px-2"
                  />
                </Field>
              </div>

              <Field label="Download URL" required>
                <input
                readOnly
                  type="url"
                  value={form.downloadUrl}
                  onChange={(e) =>
                    setForm({ ...form, downloadUrl: e.target.value })
                  }
                  placeholder="https://play.google.com/store/apps/details?id=..."
                  className="w-full inputBox px-2"
                />
              </Field>

              <Field label="Release Notes">
                <textarea
                  rows={4}
                  value={form.releaseNotes}
                  onChange={(e) =>
                    setForm({ ...form, releaseNotes: e.target.value })
                  }
                  placeholder="What's new in this version..."
                  className="w-full textarea px-2 resize-none"
                />
              </Field>

              {/* Toggles */}
              <div className="flex flex-col gap-3 pt-1">
                <Toggle
                  label="Mandatory"
                  hint="Force users to update"
                  checked={form.isMandatory}
                  onChange={(v) => setForm({ ...form, isMandatory: v })}
                />
                <Toggle
                  label="Active"
                  hint="Visible to app users"
                  checked={form.isActive}
                  onChange={(v) => setForm({ ...form, isActive: v })}
                />
              </div>
            </div>

            {/* Modal footer */}
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                disabled={saving}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#042e41] text-white hover:bg-[#03212f] transition disabled:opacity-50 flex items-center gap-2"
              >
                {saving && (
                  <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                )}
                {data ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AddUpdateAppVersion;

/* =====================================================
   HELPERS
===================================================== */

const Field = ({ label, required, children }) => (
  <div>
    <label className="mb-1 block text-xs font-medium text-slate-700">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
  </div>
);

const Toggle = ({ label, hint, checked, onChange }) => (
  <label className="flex items-center justify-between gap-3 cursor-pointer">
    <div>
      <p className="text-sm font-medium text-slate-800">{label}</p>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
        checked ? 'bg-[#042e41]' : 'bg-slate-300'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : ''
        }`}
      />
    </button>
  </label>
);

