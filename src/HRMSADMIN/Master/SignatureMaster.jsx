import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  RefreshCw,
  X,
  PenTool,
  LoaderCircle,
  AlertCircle,
  Image as ImageIcon,
} from 'lucide-react';

import { useAuth } from '../../../hook/AuthContext.jsx';
import { handleSignaturesApi, saveSignatureApi } from '../../../Api/hrms.js';
import Modal from '../../components/Modal.jsx';
import { useDispatch, useSelector } from 'react-redux';
import { getEmployeesByBranchIds } from '../../app/features/adminHrSlice';

const initialFormData = {
  signatureType: '',
  employeeId: '',
  personName: '',
  designation: '',
  departmentName: '',
  branchName: '',
  signatureBase64: '',
  signatureMimeType: '',
};

const SignatureMaster = () => {
  const dispatch = useDispatch();
  const { user } = useAuth();

  const { allEmployees, loading } = useSelector((state) => state.adminHr);

  const companyId = Number(user?.CompanyId);
  const branchId = Number(user?.BranchId);
  const createdBy = Number(user?.UserId);

  useEffect(() => {
    if (branchId) {
      dispatch(getEmployeesByBranchIds([branchId]));
    }
  }, [dispatch, branchId]);

  // Master page state
  const [signatures, setSignatures] = useState([]);
  const [Loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pageError, setPageError] = useState('');

  // Modal and form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({
    type: '',
    text: '',
  });

  // =========================
  // GET SIGNATURE LIST
  // =========================
  const fetchSignatures = useCallback(
    async (isRefresh = false) => {
      if (!companyId || !branchId) {
        setPageError('Company ID or Branch ID is missing.');
        return;
      }

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setPageError('');

        const response = await handleSignaturesApi(companyId, branchId);

        console.log('GET API Response:', response);

        const result =
          response?.data?.data ?? response?.data?.Data ?? response?.data ?? response?.Data ?? [];

        console.log('Records received:', result);

        if (!Array.isArray(result)) {
          throw new Error('Unexpected signature API response format.');
        }

        setSignatures(result);
      } catch (error) {
        console.error('Fetch Signatures Error:', error);
        setPageError(
          error?.response?.data?.message ||
            error?.response?.data?.title ||
            error.message ||
            'Unable to load signatures.'
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [companyId, branchId]
  );

  useEffect(() => {
    fetchSignatures();
  }, [fetchSignatures]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setMessage({ type: '', text: '' });

    if (name === 'employeeId') {
      if (!value) {
        setFormData((previous) => ({
          ...previous,
          employeeId: '',
          personName: '',
          designation: '',
          departmentName: '',
        }));
        return;
      }

      const employee = allEmployees.find(
        (item) => String(item.employeeId ?? item.EmployeeId) === String(value)
      );

      setFormData((previous) => ({
        ...previous,
        employeeId: value,
        personName:
          employee?.employeeName ??
          employee?.EmployeeName ??
          `${employee?.firstName ?? ''} ${employee?.lastName ?? ''}`.trim(),
        designation:
          employee?.designationName ?? employee?.DesignationName ?? employee?.designation ?? '',
        departmentName: employee?.departmentName ?? employee?.DepartmentName ?? '',
        branchName: employee?.branchName ?? employee?.BranchName ?? '',
      }));

      return;
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSignatureUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      setMessage({
        type: 'error',
        text: 'Please select a PNG, JPG, or WEBP image.',
      });

      event.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage({
        type: 'error',
        text: 'Signature image must be smaller than 2 MB.',
      });

      event.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setMessage({
          type: 'error',
          text: 'Unable to read the signature image.',
        });
        return;
      }

      setFormData((previous) => ({
        ...previous,
        signatureBase64: reader.result.split(',')[1],
        signatureMimeType: file.type,
      }));

      setMessage({ type: '', text: '' });
    };

    reader.onerror = () => {
      setMessage({
        type: 'error',
        text: 'Failed to read the signature image.',
      });
    };

    reader.readAsDataURL(file);
  };

  // =========================
  // OPEN / CLOSE MODAL
  // =========================
  const openModal = () => {
    setFormData(initialFormData);
    setMessage({ type: '', text: '' });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;

    setIsModalOpen(false);
    setFormData(initialFormData);
    setMessage({ type: '', text: '' });
  };

  // =========================
  // SAVE SIGNATURE - POST API
  // =========================
  const handleSave = async (event) => {
    event.preventDefault();

    if (!companyId || !branchId) {
      setMessage({
        type: 'error',
        text: 'Company ID or Branch ID is missing.',
      });
      return;
    }

    if (!formData.personName.trim()) {
      setMessage({
        type: 'error',
        text: "Please enter the person's name.",
      });
      return;
    }

    if (!formData.signatureBase64) {
      setMessage({
        type: 'error',
        text: 'Please upload a signature image.',
      });
      return;
    }

    const payload = {
      signatureId: 0,
      signatureType: formData.signatureType,
      employeeId: formData.employeeId ? Number(formData.employeeId) : null,
      personName: formData.personName.trim(),
      designation: formData.designation.trim(),
      departmentName: formData.departmentName.trim(),
      companyId,
      branchId,
      organizationName: formData.branchName.trim(),
      signatureBase64: formData.signatureBase64,
      signatureMimeType: formData.signatureMimeType,
      createdBy,
    };

    try {
      setIsSaving(true);
      setMessage({ type: '', text: '' });

      const response = await saveSignatureApi(payload);

      if (response?.status === false || response?.status === 0) {
        setMessage({
          type: 'error',
          text: response?.message || 'Failed to save signature.',
        });
        return;
      }

      // Refresh the master list after a successful save.
      await fetchSignatures(true);

      setIsModalOpen(false);
      setFormData(initialFormData);
      setMessage({ type: '', text: '' });
    } catch (error) {
      console.error('Save Signature Error:', error);

      setMessage({
        type: 'error',
        text:
          error?.response?.data?.message ||
          error?.response?.data?.title ||
          'Failed to save signature. Please check the API response.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  // =========================
  // TABLE HELPERS
  // =========================
  const getValue = (item, ...keys) => {
    for (const key of keys) {
      if (item?.[key] !== undefined && item?.[key] !== null) {
        return item[key];
      }
    }

    return '';
  };

  const getSignatureImage = (item) => {
    const image = getValue(
      item,
      'signatureImageUrl',
      'SignatureImageUrl',
      'signatureUrl',
      'SignatureUrl',
      'signatureImage',
      'SignatureImage'
    );

    if (
      typeof image === 'string' &&
      (image.startsWith('data:image/') ||
        image.startsWith('http://') ||
        image.startsWith('https://') ||
        image.startsWith('/'))
    ) {
      return image;
    }

    const base64 = getValue(item, 'signatureBase64', 'SignatureBase64');

    if (base64) {
      const mimeType = getValue(item, 'signatureMimeType', 'SignatureMimeType') || 'image/png';

      return `data:${mimeType};base64,${base64}`;
    }

    return '';
  };

  const inputClass ='w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-[#042e41] focus:ring-2 focus:ring-[#042e41]/10';

  const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700';

  
  return (
    <div className="min-h-screen space-y-4 bg-slate-50">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#042e41] text-white">
            <PenTool size={23} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">Signature Master</h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage trainer, HR head, and authorized signatures.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => fetchSignatures(true)}
            disabled={Loading || refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
          >
            <RefreshCw size={16} className={Loading || refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openModal}
            className="inline-flex items-center gap-2 rounded-lg bg-[#042e41] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#06435c]"
          >
            <Plus size={18} />
            Add Signature
          </button>
        </div>
      </div>

      {/* Summary Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm font-medium text-slate-500">Total Signatures</p>
        <p className="mt-1 text-2xl font-bold text-slate-800">{signatures.length}</p>
      </div>

      {/* Error */}
      {pageError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={18} />
          <span className="flex-1">{pageError}</span>
          <button
            type="button"
            onClick={() => fetchSignatures(true)}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Signature Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-800">Signature Records</h2>
          <p className="mt-1 text-xs text-slate-500">Saved signatures for your organization.</p>
        </div>

        {Loading ? (
          <div className="flex min-h-52 flex-col items-center justify-center gap-3 text-slate-500">
            <LoaderCircle size={28} className="animate-spin text-[#042e41]" />
            Loading signatures...
          </div>
        ) : signatures.length === 0 ? (
          <div className="flex min-h-60 flex-col items-center justify-center px-4 text-center">
            <PenTool size={32} className="mb-3 text-slate-300" />
            <h3 className="font-semibold text-slate-800">No signatures found</h3>
            <p className="mt-1 text-sm text-slate-500">
              Click Add Signature to create your first record.
            </p>
          </div>
        ) : (
          <div className="max-h-[600px] overflow-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="sticky top-0 z-10 bg-[#042e41] text-white">
                <tr>
                  <th className="px-5 py-4">S.No.</th>
                  <th className="px-5 py-4">Signature</th>
                  <th className="px-5 py-4">Person Name</th>
                  <th className="px-5 py-4">Signature Type</th>
                  <th className="px-5 py-4">Designation</th>
                  <th className="px-5 py-4">Department</th>
                  <th className="px-5 py-4">Organization</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {signatures.map((item, index) => {
                  const id = getValue(item, 'signatureId', 'SignatureId', 'id', 'Id');

                  const image = getSignatureImage(item);

                  return (
                    <tr key={id || index} className="transition hover:bg-slate-50">
                      <td className="px-5 py-4 text-slate-500">{index + 1}</td>

                      <td className="px-5 py-4">
                        {image ? (
                          <img
                            src={image}
                            alt="Signature"
                            className="h-12 w-24 rounded border border-slate-200 bg-white object-contain p-1"
                          />
                        ) : (
                          <ImageIcon size={22} className="text-slate-300" />
                        )}
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-800">
                        {getValue(item, 'personName', 'PersonName') || '—'}
                      </td>

                      <td className="px-5 py-4">
                        {getValue(item, 'signatureType', 'SignatureType') || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {getValue(item, 'designation', 'Designation') || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {getValue(item, 'departmentName', 'DepartmentName') || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {getValue(
                          item,
                          'branchName',
                          'BranchName',
                          'organizationName',
                          'OrganizationName'
                        ) || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD SIGNATURE MODAL - FORM IS INSIDE THIS FILE */}

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title="Add Signature"
        subtitle="Enter signature details and upload the signature image"
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          {/* Signature Type */}
          <div>
            <label className={labelClass}>
              Signature Type <span className="text-red-500">*</span>
            </label>

            <select
              name="signatureType"
              value={formData.signatureType}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            >
              <option value="Trainer">Trainer</option>
              <option value="HRHead">HR Head</option>
              <option value="AuthorizedSignatory">Authorized Signatory</option>
            </select>
          </div>

          {/* Employee */}
          <div>
            <label className={labelClass}>Employee ID</label>

            <select
              name="employeeId"
              value={formData.employeeId}
              onChange={handleChange}
              className={inputClass}
              disabled={loading}
            >
              <option value="">
                {loading ? 'Loading employees...' : 'New person (no employee ID)'}
              </option>

              {allEmployees.map((employee) => {
                const id = employee.employeeId ?? employee.EmployeeId;

                const name = employee.employeeName ?? employee.EmployeeName ?? 'Employee';

                const code = employee.employeeCode ?? employee.EmployeeCode;

                return (
                  <option key={id} value={id}>
                    {code ? `${code} - ` : ''}
                    {name}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Person Name */}
          <div>
            <label className={labelClass}>
              Person Name <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              name="personName"
              value={formData.personName}
              onChange={handleChange}
              placeholder="Enter person's name"
              maxLength={150}
              className={inputClass}
              required
            />
          </div>

          {/* Designation */}
          <div>
            <label className={labelClass}>Designation</label>
            <input
              type="text"
              name="designation"
              value={formData.designation}
              onChange={handleChange}
              placeholder="Enter designation"
              className={inputClass}
            />
          </div>

          {/* Department */}
          <div>
            <label className={labelClass}>Department</label>
            <input
              type="text"
              name="departmentName"
              value={formData.departmentName}
              onChange={handleChange}
              placeholder="Enter department"
              className={inputClass}
            />
          </div>

          {/* Organization */}
          <div>
            <label className={labelClass}>Organization Name</label>
            <input
              type="text"
              name="branchName"
              value={formData.branchName}
              onChange={handleChange}
              placeholder="Enter branch name"
              className={inputClass}
            />
          </div>

          {/* Signature Image */}
          <div>
            <label className={labelClass}>
              Upload Signature Image <span className="text-red-500">*</span>
            </label>

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleSignatureUpload}
              className={inputClass}
              required
            />

            {formData.signatureBase64 && (
              <div className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3">
                <p className="text-sm text-green-700">Signature image selected successfully.</p>

                <img
                  src={`data:${formData.signatureMimeType};base64,${formData.signatureBase64}`}
                  alt="Signature preview"
                  className="mt-2 h-20 max-w-full object-contain"
                />
              </div>
            )}
          </div>

          {/* Error Message */}
          {message.text && (
            <div
              role="alert"
              className={`rounded-lg border px-4 py-3 text-sm ${
                message.type === 'success'
                  ? 'border-green-200 bg-green-50 text-green-700'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={closeModal}
              disabled={isSaving}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#042e41] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#06435c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Plus size={16} />
                  Save Signature
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SignatureMaster;
