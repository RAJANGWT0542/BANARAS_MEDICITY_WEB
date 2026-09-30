import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import {
  addDesignationApi,
  updateDesignationApi,
  getDepartments,
  getAllCompanyApi,
  getAllBranchbyconpanyId,
} from '../../../Api/hrms';
import { toast } from 'react-toastify';
import { FiAward, FiBriefcase, FiCheckCircle, FiFileText } from 'react-icons/fi';

const INITIAL_FORM = {
  departmentId: '',
  designationName: '',
  designationShortName: '',
  description: '',
  isActive: true,
};

function AddDesignation({ onClose, selectedDepartmentId = null, editData = null, onSuccess }) {
  const { user } = useAuth();

  // ================= CASCADING DROPDOWN STATES =================
  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [branches, setBranches] = useState([]);
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [departments, setDepartments] = useState([]);

  const [companiesLoading, setCompaniesLoading] = useState(false);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [departmentsLoading, setDepartmentsLoading] = useState(false);

  const [form, setForm] = useState(() => ({
    ...INITIAL_FORM,
    departmentId: selectedDepartmentId ? String(selectedDepartmentId) : '',
  }));

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // 1. FETCH COMPANIES ON MOUNT
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setCompaniesLoading(true);
        const res = await getAllCompanyApi();
        if (res?.data && res.data.length > 0) {
          const compList = res.data;
          setCompanies(compList);
          const initialComp = compList.find((c) => String(c.CompanyId) === String(user?.CompanyId))
            ? String(user?.CompanyId)
            : String(compList[0].CompanyId);
          setSelectedCompanyId(initialComp);
        } else {
          setCompanies([]);
        }
      } catch (err) {
        console.error('Error fetching companies in AddDesignation:', err);
      } finally {
        setCompaniesLoading(false);
      }
    };
    fetchCompanies();
  }, [user?.CompanyId]);

  // 2. FETCH BRANCHES WHEN COMPANY CHANGES
  useEffect(() => {
    if (!selectedCompanyId) {
      setBranches([]);
      setSelectedBranchId('');
      return;
    }
    const fetchBranches = async () => {
      try {
        setBranchesLoading(true);
        const res = await getAllBranchbyconpanyId({ companyId: Number(selectedCompanyId) });
        if (res?.status === 1 && res.data?.length > 0) {
          const branchList = res.data;
          setBranches(branchList);
          const initialBranch = branchList.find((b) => String(b.BranchId) === String(user?.BranchId))
            ? String(user?.BranchId)
            : String(branchList[0].BranchId);
          setSelectedBranchId(initialBranch);
        } else {
          setBranches([]);
          setSelectedBranchId('');
        }
      } catch (err) {
        console.error('Error fetching branches in AddDesignation:', err);
        setBranches([]);
        setSelectedBranchId('');
      } finally {
        setBranchesLoading(false);
      }
    };
    fetchBranches();
  }, [selectedCompanyId, user?.BranchId]);

  // 3. FETCH DEPARTMENTS WHEN COMPANY AND BRANCH CHANGE
  useEffect(() => {
    if (!selectedCompanyId || !selectedBranchId) {
      setDepartments([]);
      return;
    }
    const fetchDeptList = async () => {
      try {
        setDepartmentsLoading(true);
        const res = await getDepartments(selectedCompanyId, selectedBranchId);
        if (res?.status === 1 && res.data) {
          const deptList = res.data;
          setDepartments(deptList);
          if (deptList.length > 0) {
            setForm((prev) => ({
              ...prev,
              departmentId:
                prev.departmentId && deptList.some((d) => String(d.DepartmentId) === String(prev.departmentId))
                  ? prev.departmentId
                  : String(deptList[0].DepartmentId),
            }));
          } else {
            setForm((prev) => ({ ...prev, departmentId: '' }));
          }
        } else {
          setDepartments([]);
          setForm((prev) => ({ ...prev, departmentId: '' }));
        }
      } catch (err) {
        console.error('Error fetching departments in AddDesignation:', err);
        setDepartments([]);
      } finally {
        setDepartmentsLoading(false);
      }
    };
    fetchDeptList();
  }, [selectedCompanyId, selectedBranchId]);

  // Update selected department / editData if prop changes
  useEffect(() => {
    if (editData) {
      setForm({
        departmentId: editData.DepartmentId
          ? String(editData.DepartmentId)
          : editData.departmentId
          ? String(editData.departmentId)
          : selectedDepartmentId
          ? String(selectedDepartmentId)
          : '',
        designationName: editData.DesignationName || editData.designationName || '',
        designationShortName: editData.DesignationShortName || editData.designationShortName || editData.DesignationCode || '',
        description: editData.Description || editData.description || '',
        isActive:
          editData.IsActive !== undefined
            ? Boolean(editData.IsActive)
            : editData.isActive !== undefined
            ? Boolean(editData.isActive)
            : true,
      });
    } else if (selectedDepartmentId) {
      setForm((prev) => ({ ...prev, departmentId: String(selectedDepartmentId) }));
    }
  }, [selectedDepartmentId, editData]);

  // ================= HANDLE CHANGE =================
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? Boolean(checked) : value;

    setForm((prev) => ({
      ...prev,
      [name]: val,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // ================= VALIDATION =================
  const validate = () => {
    const newErrors = {};

    if (!form.departmentId || Number(form.departmentId) === 0) {
      newErrors.departmentId = 'Please select a department';
    }

    if (!form.designationName.trim()) {
      newErrors.designationName = 'Designation Name is required';
    } else if (form.designationName.trim().length < 2) {
      newErrors.designationName = 'Designation Name must be at least 2 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ================= SUBMIT =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      toast.error('Please fix the highlighted errors');
      return;
    }

    const isEdit = Boolean(editData);
    const payload = isEdit
      ? {
          designationId: Number(editData.DesignationId || editData.designationId),
          departmentId: Number(form.departmentId),
          designationCode: editData.DesignationCode || editData.designationCode || form.designationShortName.trim() || '',
          designationName: form.designationName.trim(),
          designationShortName: form.designationShortName.trim(),
          description: form.description.trim(),
          isActive: Boolean(form.isActive),
          modifiedBy: Number(user?.UserId) || 1,
        }
      : {
          departmentId: Number(form.departmentId),
          designationName: form.designationName.trim(),
          designationShortName: form.designationShortName.trim(),
          description: form.description.trim(),
          isActive: Boolean(form.isActive),
          createdBy: Number(user?.UserId) || 0,
        };

    try {
      setSubmitting(true);
      console.log(isEdit ? 'Update Designation Payload:' : 'Add Designation Payload:', payload);
      const response = isEdit
        ? await updateDesignationApi(payload)
        : await addDesignationApi(payload);
      console.log(isEdit ? 'Update Designation Response:' : 'Add Designation Response:', response);

      if (response?.status === 1) {
        toast.success(response?.message || (isEdit ? 'Designation updated successfully!' : 'Designation created successfully!'));
        handleReset();
        onSuccess?.();
        onClose?.();
      } else {
        toast.error(response?.message || (isEdit ? 'Failed to update designation' : 'Failed to create designation'));
      }
    } catch (error) {
      console.error('Designation API error:', error);
      toast.error(error?.response?.data?.message || (isEdit ? 'Something went wrong while updating designation' : 'Something went wrong while creating designation'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    if (editData) {
      setForm({
        departmentId: editData.DepartmentId
          ? String(editData.DepartmentId)
          : editData.departmentId
          ? String(editData.departmentId)
          : selectedDepartmentId
          ? String(selectedDepartmentId)
          : '',
        designationName: editData.DesignationName || editData.designationName || '',
        designationShortName: editData.DesignationShortName || editData.designationShortName || editData.DesignationCode || '',
        description: editData.Description || editData.description || '',
        isActive:
          editData.IsActive !== undefined
            ? Boolean(editData.IsActive)
            : editData.isActive !== undefined
            ? Boolean(editData.isActive)
            : true,
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        departmentId: selectedDepartmentId ? String(selectedDepartmentId) : '',
      });
    }
    setErrors({});
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {/* SECTION 1: COMPANY, BRANCH & DEPARTMENT SELECTION */}
        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
          <div className="bg-slate-50/80 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
            <FiBriefcase className="text-[#0A5878] text-sm" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#042E41]">
              Select Organization & Department
            </h3>
          </div>
          <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* COMPANY */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Company <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedCompanyId}
                onChange={(e) => setSelectedCompanyId(e.target.value)}
                disabled={companiesLoading}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20 transition outline-none bg-white"
              >
                <option value="">-- Select Company --</option>
                {companies.map((c) => (
                  <option key={c.CompanyId} value={c.CompanyId}>
                    {c.CompanyName} {c.CompanyShortName ? `(${c.CompanyShortName})` : ''}
                  </option>
                ))}
              </select>
              {companiesLoading && (
                <p className="text-[11px] text-slate-400 mt-1">Loading companies...</p>
              )}
            </div>

            {/* BRANCH */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Branch <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                disabled={branchesLoading || !selectedCompanyId}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20 transition outline-none bg-white disabled:bg-slate-100"
              >
                <option value="">-- Select Branch --</option>
                {branches.map((b) => (
                  <option key={b.BranchId} value={b.BranchId}>
                    {b.BranchName} {b.BranchShortName ? `(${b.BranchShortName})` : ''}
                  </option>
                ))}
              </select>
              {branchesLoading && (
                <p className="text-[11px] text-slate-400 mt-1">Loading branches...</p>
              )}
            </div>

            {/* DEPARTMENT */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Department <span className="text-red-500">*</span>
              </label>
              <select
                name="departmentId"
                value={form.departmentId}
                onChange={handleChange}
                disabled={departmentsLoading || !selectedBranchId}
                className={`w-full px-3 py-2 text-sm rounded-lg border transition outline-none bg-white disabled:bg-slate-100 ${
                  errors.departmentId
                    ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                    : 'border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20'
                }`}
              >
                <option value="">-- Select Department --</option>
                {departments.map((dept) => (
                  <option key={dept.DepartmentId} value={dept.DepartmentId}>
                    {dept.DepartmentName} {dept.DepartmentCode ? `(${dept.DepartmentCode})` : ''}
                  </option>
                ))}
              </select>
              {departmentsLoading && (
                <p className="text-[11px] text-slate-400 mt-1">Loading departments...</p>
              )}
              {errors.departmentId && (
                <p className="text-xs text-red-500 mt-1 font-medium">{errors.departmentId}</p>
              )}
            </div>
          </div>
        </div>

        {/* SECTION 2: DESIGNATION DETAILS */}
        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
          <div className="bg-slate-50/80 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
            <FiFileText className="text-[#0A5878] text-sm" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#042E41]">
              Designation Information
            </h3>
          </div>
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* DESIGNATION NAME */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Designation Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="designationName"
                value={form.designationName}
                onChange={handleChange}
                placeholder="e.g. Senior Software Engineer / HR Executive"
                className={`w-full px-3 py-2 text-sm rounded-lg border transition outline-none bg-white ${
                  errors.designationName
                    ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                    : 'border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20'
                }`}
              />
              {errors.designationName && (
                <p className="text-xs text-red-500 mt-1 font-medium">{errors.designationName}</p>
              )}
            </div>

            {/* DESIGNATION SHORT NAME */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Designation Short Name / Code
              </label>
              <input
                type="text"
                name="designationShortName"
                value={form.designationShortName}
                onChange={handleChange}
                placeholder="e.g. SSE / HRE"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20 transition outline-none bg-white"
              />
            </div>

            {/* DESCRIPTION */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Description
              </label>
              <textarea
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
                placeholder="Enter a brief description of this designation..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20 transition outline-none bg-white"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: STATUS */}
        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white p-4">
          <label className="inline-flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
              className="w-4 h-4 rounded accent-[#0A5878] cursor-pointer"
            />
            <div>
              <span className="text-sm font-semibold text-slate-800">Active Designation</span>
              <p className="text-xs text-slate-400">
                Active designations will be available when assigning employee roles and titles.
              </p>
            </div>
          </label>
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
            className="px-5 py-2 text-sm font-semibold text-white addButton"
          >
            {submitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>{editData ? 'Updating...' : 'Saving...'}</span>
              </>
            ) : (
              <span>{editData ? 'Update Designation' : 'Save Designation'}</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddDesignation;