import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  RefreshCw,
  PenTool,
  LoaderCircle,
  AlertCircle,
  Image as ImageIcon,
} from 'lucide-react';
import Select from 'react-select';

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
  const [Loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pageError, setPageError] = useState('');

  // Modal and form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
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
          response?.data?.data ??
          response?.data?.Data ??
          response?.data ??
          response?.Data ??
          [];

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
    let ignore = false;
    if (!companyId || !branchId) return;

    handleSignaturesApi(companyId, branchId)
      .then((response) => {
        const result =
          response?.data?.data ??
          response?.data?.Data ??
          response?.data ??
          response?.Data ??
          [];
        if (!ignore) {
          setSignatures(Array.isArray(result) ? result : []);
        }
      })
      .catch((error) => {
        if (!ignore) {
          setPageError(
            error?.response?.data?.message ||
              error?.response?.data?.title ||
              error.message ||
              'Unable to load signatures.'
          );
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [companyId, branchId]);

  // Employee options for react-select
  const employeeOptions = useMemo(() => {
    if (!Array.isArray(allEmployees)) return [];
    return allEmployees.map((employee) => {
      const id = String(employee.employeeId ?? employee.EmployeeId ?? '');
      const name =
        (employee.employeeName ??
          employee.EmployeeName ??
          `${employee.firstName ?? ''} ${employee.lastName ?? ''}`.trim()) ||
        'Employee';
      const code = employee.employeeCode ?? employee.EmployeeCode ?? '';
      const designation =
        employee.designationName ??
        employee.DesignationName ??
        employee.designation ??
        '';
      const departmentName =
        employee.departmentName ?? employee.DepartmentName ?? '';
      const branchName =
        employee.branchName ?? employee.BranchName ?? '';

      return {
        value: id,
        label: code ? `${code} - ${name}` : name,
        employeeName: name,
        designation,
        departmentName,
        branchName,
        raw: employee,
      };
    });
  }, [allEmployees]);

  const selectedEmployeeOption = useMemo(() => {
    if (!formData.employeeId) return null;
    return (
      employeeOptions.find(
        (opt) => String(opt.value) === String(formData.employeeId)
      ) || null
    );
  }, [formData.employeeId, employeeOptions]);

  const handleEmployeeSelect = (selectedOption) => {
    setMessage({ type: '', text: '' });

    if (!selectedOption) {
      setFormData((previous) => ({
        ...previous,
        employeeId: '',
        personName: '',
        designation: '',
        departmentName: '',
      }));
      return;
    }

    const employee = selectedOption.raw;
    setFormData((previous) => ({
      ...previous,
      employeeId: selectedOption.value,
      personName:
        employee?.employeeName ??
        employee?.EmployeeName ??
        `${employee?.firstName ?? ''} ${employee?.lastName ?? ''}`.trim(),
      designation:
        employee?.designationName ??
        employee?.DesignationName ??
        employee?.designation ??
        '',
      departmentName:
        employee?.departmentName ?? employee?.DepartmentName ?? '',
      branchName: employee?.branchName ?? employee?.BranchName ?? '',
    }));
  };

  const selectStyles = {
    control: (base, state) => ({
      ...base,
      minHeight: '42px',
      borderRadius: '0.5rem',
      borderColor: state.isFocused ? '#042e41' : '#cbd5e1',
      boxShadow: state.isFocused ? '0 0 0 2px rgba(4, 46, 65, 0.1)' : 'none',
      backgroundColor: '#ffffff',
      fontSize: '0.875rem',
      '&:hover': { borderColor: state.isFocused ? '#042e41' : '#94a3b8' },
    }),
    valueContainer: (base) => ({ ...base, padding: '2px 10px' }),
    input: (base) => ({ ...base, margin: 0, padding: 0 }),
    placeholder: (base) => ({ ...base, color: '#94a3b8' }),
    indicatorSeparator: () => ({ display: 'none' }),
    dropdownIndicator: (base) => ({ ...base, color: '#64748b', padding: '6px' }),
    clearIndicator: (base) => ({ ...base, color: '#94a3b8', padding: '6px' }),
    menuPortal: (base) => ({ ...base, zIndex: 999999 }),
    menu: (base) => ({
      ...base,
      borderRadius: '0.5rem',
      boxShadow:
        '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.05)',
      border: '1px solid #e2e8f0',
      zIndex: 999999,
      overflow: 'hidden',
    }),
    menuList: (base) => ({ ...base, padding: '4px' }),
    option: (base, state) => ({
      ...base,
      fontSize: '0.875rem',
      borderRadius: '0.375rem',
      backgroundColor: state.isSelected
        ? '#042e41'
        : state.isFocused
        ? '#f1f5f9'
        : 'transparent',
      color: state.isSelected ? '#ffffff' : '#1e293b',
      cursor: 'pointer',
      padding: '8px 10px',
      '&:active': { backgroundColor: '#042e41', color: '#ffffff' },
    }),
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setMessage({ type: '', text: '' });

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
      const mimeType =
        getValue(item, 'signatureMimeType', 'SignatureMimeType') || 'image/png';

      return `data:${mimeType};base64,${base64}`;
    }

    return '';
  };

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-[#042e41] focus:ring-2 focus:ring-[#042e41]/10';

  const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700';

  return (
    <div className="min-h-screen space-y-4 bg-slate-50">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#042e41] text-white">
            <PenTool size={16} />
          </div>

          <div>
            <h1 className="text-md font-bold text-slate-800">Signature Master</h1>
            <p className="mt-1 text-xs text-slate-500">
              Manage trainer, HR head, and authorized signatures.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => fetchSignatures(true)}
            disabled={Loading || refreshing}
            className="inline-flex items-center pointer gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={Loading || refreshing ? 'animate-spin' : ''}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openModal}
            className="inline-flex items-center gap-2 addButton px-2"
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
          <p className="mt-1 text-xs text-slate-500">
            Saved signatures for your organization.
          </p>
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
                  const id = getValue(
                    item,
                    'signatureId',
                    'SignatureId',
                    'id',
                    'Id'
                  );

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

      {/* ================= ADD SIGNATURE MODAL ================= */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title="Add Signature"
        subtitle="Enter signature details and upload the signature image"
        maxWidth="max-w-4xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          {/* ROW 1: Signature Type + Employee ID */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                className={inputClass}
              >
                <option value="">Select signature type</option>
                <option value="Trainer">Trainer</option>
                <option value="HRHead">HR Head</option>
                <option value="AuthorizedSignatory">Authorized Signatory</option>
              </select>
            </div>

            {/* Employee */}
            <div>
              <label className={labelClass}>Employee (Optional)</label>

              <Select
                options={employeeOptions}
                value={selectedEmployeeOption}
                onChange={handleEmployeeSelect}
                isClearable
                isSearchable
                isLoading={loading}
                placeholder={
                  loading
                    ? 'Loading employees...'
                    : 'Search employee by name, code...'
                }
                noOptionsMessage={() =>
                  loading ? 'Loading...' : 'No employees found'
                }
                styles={selectStyles}
                menuPortalTarget={
                  typeof document !== 'undefined' ? document.body : null
                }
                filterOption={(option, inputValue) => {
                  if (!inputValue) return true;
                  const search = inputValue.toLowerCase().trim();
                  const labelMatch = option.label.toLowerCase().includes(search);
                  const deptMatch = option.data.departmentName
                    ?.toLowerCase()
                    .includes(search);
                  const desigMatch = option.data.designation
                    ?.toLowerCase()
                    .includes(search);
                  return Boolean(labelMatch || deptMatch || desigMatch);
                }}
                formatOptionLabel={(option) => (
                  <div className="flex flex-col py-0.5">
                    <span className="text-sm font-medium text-slate-800">
                      {option.label}
                    </span>
                    {(option.designation || option.departmentName) && (
                      <span className="text-xs text-slate-400">
                        {[option.designation, option.departmentName]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    )}
                  </div>
                )}
              />
            </div>
          </div>

          {/* ROW 2: Person Name + Designation + Department */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
            />

            {formData.signatureBase64 && (
              <div className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3">
                <p className="text-sm text-green-700">
                  Signature image selected successfully.
                </p>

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