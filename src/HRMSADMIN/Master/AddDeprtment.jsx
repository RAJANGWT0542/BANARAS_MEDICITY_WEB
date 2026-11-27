import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import {
  addDepartmentApi,
  updateDepartmentApi,
  getAllBranchbyconpanyId,
  getAllCompanyApi,
  getAllEmployeeListApi,
} from '../../../Api/hrms';
import { toast } from 'react-toastify';
import { FiBriefcase, FiCheckCircle, FiFileText, FiMapPin, FiUser, FiHome } from 'react-icons/fi';

const toArray = (v) => {
  if (Array.isArray(v)) return v;
  if (!v || typeof v !== 'object') return [];
  if (Array.isArray(v.data)) return v.data;
  if (Array.isArray(v.employees)) return v.employees;
  if (Array.isArray(v.list)) return v.list;
  if (Array.isArray(v.records)) return v.records;
  if (Array.isArray(v.result)) return v.result;
  if (v.data && typeof v.data === 'object') return toArray(v.data);
  return [];
};

const INITIAL_FORM = {
  companyId: '',
  branchId: '',
  departmentName: '',
  departmentShortName: '',
  departmentHead: 0,
  description: '',
  isActive: true,
};

function AddDeprtment({ onClose, editData = null, onSuccess }) {
  const { user, selectedDepartmentIds } = useAuth();

  // ================= STATE =================
  const [form, setForm] = useState(() => ({
    ...INITIAL_FORM,
    companyId: user?.CompanyId ? String(user.CompanyId) : '',
    branchId: user?.BranchId ? String(user.BranchId) : '',
  }));

  const [companies, setCompanies] = useState([]);
  const [branches, setBranches] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [companiesLoading, setCompaniesLoading] = useState(false);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [employeesLoading, setEmployeesLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [errors, setErrors] = useState({});

  // ================= POPULATE FORM IN EDIT MODE =================
  useEffect(() => {
    if (editData) {
      setForm({
        companyId: editData.CompanyId ? String(editData.CompanyId) : (user?.CompanyId ? String(user.CompanyId) : ''),
        branchId: editData.BranchId ? String(editData.BranchId) : (user?.BranchId ? String(user.BranchId) : ''),
        departmentName: editData.DepartmentName || editData.departmentName || '',
        departmentShortName: editData.DepartmentShortName || editData.departmentShortName || editData.DepartmentCode || editData.departmentCode || '',
        departmentHead: editData.DepartmentHead !== undefined ? editData.DepartmentHead : (editData.departmentHead !== undefined ? editData.departmentHead : 0),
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
        companyId: user?.CompanyId ? String(user.CompanyId) : '',
        branchId: user?.BranchId ? String(user.BranchId) : '',
      });
    }
  }, [editData, user]);

  // ================= FETCH COMPANIES =================
  useEffect(() => {
    if (editData) return; // Skip fetching companies in edit mode
    const fetchCompanies = async () => {
      try {
        setCompaniesLoading(true);
        const response = await getAllCompanyApi();
        if (response?.status === 1 || response?.status === '1') {
          setCompanies(toArray(response?.data ?? response));
        } else {
          setCompanies([]);
        }
      } catch (error) {
        console.error('Error fetching companies:', error);
        setCompanies([]);
      } finally {
        setCompaniesLoading(false);
      }
    };
    fetchCompanies();
  }, [editData]);

  // ================= FETCH BRANCHES WHEN COMPANY CHANGES =================
  useEffect(() => {
    if (editData || !form.companyId) {
      if (!editData) {
        setBranches([]);
        setForm((prev) => ({ ...prev, branchId: '' }));
      }
      return;
    }

    const fetchBranches = async () => {
      try {
        setBranchesLoading(true);
        const payload = { companyId: Number(form.companyId) };
        const response = await getAllBranchbyconpanyId(payload);
        if (response?.status === 1 || response?.status === '1') {
          const list = toArray(response?.data ?? response);
          setBranches(list);
          if (list.length > 0 && !list.some((b) => String(b.BranchId) === String(form.branchId))) {
            setForm((prev) => ({ ...prev, branchId: String(list[0].BranchId) }));
          }
        } else {
          setBranches([]);
          setForm((prev) => ({ ...prev, branchId: '' }));
        }
      } catch (error) {
        console.error('Error fetching branches:', error);
        setBranches([]);
      } finally {
        setBranchesLoading(false);
      }
    };

    fetchBranches();
  }, [form.companyId, editData]);

  // ================= FETCH EMPLOYEES FOR DEPARTMENT HEAD =================
  useEffect(() => {
    const compId = form.companyId || user?.CompanyId;
    const brId = form.branchId || user?.BranchId;
    if (!compId || !brId) {
      setEmployees([]);
      return;
    }

    const fetchEmployees = async () => {
      try {
        setEmployeesLoading(true);
        const payload = {
          companyId: Number(compId),
          branchId: Number(brId),
          branchIds: String(brId),
          departmentIds: selectedDepartmentIds || null,
          roleName: user?.RoleName || null,
          pageNumber: null,
          pageSize: null,
          applyPagination: false,
        };
        const response = await getAllEmployeeListApi(payload);
        if (response?.status === 1 || response?.status === '1' || Array.isArray(response)) {
          setEmployees(toArray(response?.data ?? response));
        } else {
          setEmployees([]);
        }
      } catch (error) {
        console.error('Error fetching employees for department head:', error);
        setEmployees([]);
      } finally {
        setEmployeesLoading(false);
      }
    };

    fetchEmployees();
  }, [form.companyId, form.branchId, user?.CompanyId, user?.BranchId, user?.RoleName, selectedDepartmentIds]);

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

    if (!editData) {
      if (!form.companyId) {
        newErrors.companyId = 'Please select a company';
      }

      if (!form.branchId) {
        newErrors.branchId = 'Please select a branch';
      }
    }

    if (!form.departmentName.trim()) {
      newErrors.departmentName = 'Department Name is required';
    } else if (form.departmentName.trim().length < 2) {
      newErrors.departmentName = 'Department Name must be at least 2 characters';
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
          departmentId: Number(editData.DepartmentId || editData.departmentId),
          departmentCode: editData.DepartmentCode || editData.departmentCode || form.departmentShortName.trim() || '',
          departmentName: form.departmentName.trim(),
          departmentShortName: form.departmentShortName.trim(),
          departmentHead: String(form.departmentHead || ''),
          description: form.description.trim(),
          isActive: Boolean(form.isActive),
          modifiedBy: Number(user?.UserId) || 0,
        }
      : {
          companyId: Number(form.companyId),
          branchId: Number(form.branchId),
          departmentName: form.departmentName.trim(),
          departmentShortName: form.departmentShortName.trim(),
          departmentHead: Number(form.departmentHead) || 0,
          description: form.description.trim(),
          isActive: Boolean(form.isActive),
          createdBy: Number(user?.UserId) || 0,
        };

    try {
      setSubmitting(true);
      console.log(isEdit ? 'Update Department Payload:' : 'Add Department Payload:', payload);
      const response = isEdit
        ? await updateDepartmentApi(payload)
        : await addDepartmentApi(payload);
      console.log(isEdit ? 'Update Department Response:' : 'Add Department Response:', response);

      if (response?.status === 1) {
        toast.success(response?.message || (isEdit ? 'Department updated successfully!' : 'Department created successfully!'));
        handleReset();
        onSuccess?.();
        onClose?.();
      } else {
        toast.error(response?.message || (isEdit ? 'Failed to update department' : 'Failed to create department'));
      }
    } catch (error) {
      console.error('Department API error:', error);
      toast.error(error?.response?.data?.message || (isEdit ? 'Something went wrong while updating department' : 'Something went wrong while creating department'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    if (editData) {
      setForm({
        companyId: editData.CompanyId ? String(editData.CompanyId) : (user?.CompanyId ? String(user.CompanyId) : ''),
        branchId: editData.BranchId ? String(editData.BranchId) : (user?.BranchId ? String(user.BranchId) : ''),
        departmentName: editData.DepartmentName || editData.departmentName || '',
        departmentShortName: editData.DepartmentShortName || editData.departmentShortName || editData.DepartmentCode || editData.departmentCode || '',
        departmentHead: editData.DepartmentHead !== undefined ? editData.DepartmentHead : (editData.departmentHead !== undefined ? editData.departmentHead : 0),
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
        companyId: user?.CompanyId ? String(user.CompanyId) : '',
        branchId: user?.BranchId ? String(user.BranchId) : '',
      });
    }
    setErrors({});
  };

  return (
    <div className="w-full">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6 pb-3 border-b border-gray-100">
        <div>
          <p className="text-xs text-slate-500 mt-0.5">
            {editData
              ? 'Update the department details below.'
              : 'Fill in the details below to create a department for the selected company and branch.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* SECTION 1: ORGANIZATION SELECTION (Only in Add mode) */}
        {!editData && (
          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
            <div className="bg-slate-50/80 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
              <FiHome className="text-[#0A5878] text-sm" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#042E41]">
                Organization Details
              </h3>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* COMPANY DROPDOWN */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Company <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    name="companyId"
                    value={form.companyId}
                    onChange={handleChange}
                    disabled={companiesLoading}
                    className={`w-full px-3 py-2 text-sm rounded-lg border transition outline-none bg-white ${
                      errors.companyId
                        ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                        : 'border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20'
                    }`}
                  >
                    <option value="">-- Select Company --</option>
                    {Array.isArray(companies) &&
                      companies.map((comp) => (
                        <option key={comp.CompanyId} value={comp.CompanyId}>
                          {comp.CompanyName} {comp.CompanyShortName ? `(${comp.CompanyShortName})` : ''}
                        </option>
                      ))}
                  </select>
                </div>
                {companiesLoading && (
                  <p className="text-[11px] text-slate-400 mt-1">Loading companies...</p>
                )}
                {errors.companyId && (
                  <p className="text-xs text-red-500 mt-1 font-medium">{errors.companyId}</p>
                )}
              </div>

              {/* BRANCH DROPDOWN */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Branch <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    name="branchId"
                    value={form.branchId}
                    onChange={handleChange}
                    disabled={branchesLoading || !form.companyId}
                    className={`w-full px-3 py-2 text-sm rounded-lg border transition outline-none bg-white ${
                      errors.branchId
                        ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                        : 'border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20'
                    }`}
                  >
                    <option value="">
                      {!form.companyId
                        ? '-- Select Company First --'
                        : branchesLoading
                        ? 'Loading branches...'
                        : '-- Select Branch --'}
                    </option>
                    {Array.isArray(branches) &&
                      branches.map((b) => (
                        <option key={b.BranchId} value={b.BranchId}>
                          {b.BranchName} {b.BranchShortName ? `(${b.BranchShortName})` : ''}
                        </option>
                      ))}
                  </select>
                </div>
                {branchesLoading && (
                  <p className="text-[11px] text-slate-400 mt-1">Loading branches...</p>
                )}
                {errors.branchId && (
                  <p className="text-xs text-red-500 mt-1 font-medium">{errors.branchId}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SECTION 2: DEPARTMENT INFORMATION */}
        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
          <div className="bg-slate-50/80 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
            <FiFileText className="text-[#0A5878] text-sm" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#042E41]">
              Department Information
            </h3>
          </div>
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* DEPARTMENT NAME */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Department Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="departmentName"
                value={form.departmentName}
                onChange={handleChange}
                placeholder="e.g. Software Development / Human Resources"
                className={`w-full px-3 py-2 text-sm rounded-lg border transition outline-none bg-white ${
                  errors.departmentName
                    ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                    : 'border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20'
                }`}
              />
              {errors.departmentName && (
                <p className="text-xs text-red-500 mt-1 font-medium">{errors.departmentName}</p>
              )}
            </div>

            {/* DEPARTMENT SHORT NAME */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Department Short Name / Code
              </label>
              <input
                type="text"
                name="departmentShortName"
                value={form.departmentShortName}
                onChange={handleChange}
                placeholder="e.g. DEV / HR / MKT"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20 transition outline-none bg-white"
              />
            </div>

            {/* DEPARTMENT HEAD */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <FiUser className="text-slate-400" />
                Department Head
              </label>
              <select
                name="departmentHead"
                value={form.departmentHead}
                onChange={handleChange}
                disabled={employeesLoading}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#0A5878] focus:ring-1 focus:ring-[#0A5878]/20 transition outline-none bg-white"
              >
                <option value={0}>-- Select Department Head (Optional) --</option>
                {Array.isArray(employees) &&
                  employees.map((emp) => {
                    const empId = emp.EmployeeId || emp.employeeId || emp.UserId || emp.userId;
                    const empName = emp.EmployeeName || emp.employeeName;
                    const designation = emp.DesignationName || emp.designationName;
                    return (
                      <option key={empId} value={empId}>
                        {empName} {designation ? `(${designation})` : ''}
                      </option>
                    );
                  })}
              </select>
              {employeesLoading && (
                <p className="text-[11px] text-slate-400 mt-1">Loading employees...</p>
              )}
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
                placeholder="Enter a brief description of the department's responsibilities..."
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
              <span className="text-sm font-semibold text-slate-800">Active Department</span>
              <p className="text-xs text-slate-400">
                Active departments are visible across attendance, employee allocation, and reporting.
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
            className="px-5 py-2 text-sm font-semibold text-white bg-[#042E41] hover:bg-[#073950] rounded-lg transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
          >
            {submitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>{editData ? 'Updating...' : 'Saving...'}</span>
              </>
            ) : (
              <span>{editData ? 'Update Department' : 'Save Department'}</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddDeprtment;