// src/components/MasterPassword.jsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  getAllEmployeeListApi,
  saveEmployeePasswordApi,
  saveUpadteMasterPasswordApi,
} from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import { toast } from 'react-toastify';
import Modal from '../../components/Modal';
import { ShieldCheck, UsersRound } from 'lucide-react';

/* ---------- Reusable password input with show/hide ---------- */
const PasswordInput = ({ id, value, onChange, placeholder, maxLength = 20 }) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative w-full">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        placeholder={placeholder}
        className="
          w-full h-11
          rounded-lg
          border border-gray-300
          bg-white
          px-4 pr-12
          text-sm text-gray-800
          placeholder:text-gray-400
          outline-none
          transition-all duration-200
          hover:border-gray-400
          focus:border-[#042E41]
          focus:ring-2 focus:ring-[#042E41]/15
        "
        value={value || ''}
        onChange={onChange}
        maxLength={maxLength}
        autoComplete="new-password"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="
          absolute right-3 top-1/2
          -translate-y-1/2
          cursor-pointer
          text-gray-400
          hover:text-[#042E41]
          transition-colors duration-200
        "
        tabIndex={-1}
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? '🙈' : '👁️'}
      </button>
    </div>
  );
};

/* ---------- Safe array helper (defensive) ---------- */
const toArray = (v) => {
  if (Array.isArray(v)) return v;
  if (v && Array.isArray(v.data)) return v.data;
  if (v && Array.isArray(v.employees)) return v.employees;
  if (v && Array.isArray(v.result)) return v.result;
  return [];
};

/* ================================================================ */
function MasterPassword() {
  const { user, selectedDepartmentIds } = useAuth();

  const [password, setPassword] = useState('');
  const [confirmMasterPassword, setConfirmMasterPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const [employeePassword, setEmployeePassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [employeeModal, setEmployeeModal] = useState(false);

  const [allEmployeeList, setAllEmployeeList] = useState([]);
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  /* ---------- Fetch employees on mount / TopNav dept change ---------- */
  useEffect(() => {
    fetchAllEmployeesList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDepartmentIds]);

  const fetchAllEmployeesList = async () => {
    const payload = {
      companyId: user?.CompanyId,
      branchIds: String(user?.BranchId),
      departmentIds: selectedDepartmentIds || null,
      roleName: user?.RoleName || null,
    };
    try {
      const res = await getAllEmployeeListApi(payload);
      // ✅ guarantees an array regardless of API shape
      setAllEmployeeList(toArray(res?.data ?? res));
    } catch (error) {
      console.error('Error fetching employee list:', error);
      setAllEmployeeList([]); // ✅ never leave it undefined
      toast.error('Failed to load employee list');
    }
  };

  /* ---------- Filtered employees — ALWAYS an array ---------- */
  const filteredEmployees = useMemo(() => {
    const list = Array.isArray(allEmployeeList) ? allEmployeeList : []; // ✅ safety net
    const q = searchTerm.trim().toLowerCase();
    if (!q) return list;
    return list.filter((emp) => {
      const name = String(emp?.EmployeeName || '').toLowerCase();
      const code = String(emp?.EmployeeCode || '').toLowerCase();
      return name.includes(q) || code.includes(q);
    });
  }, [allEmployeeList, searchTerm]);

  /* ---------- Are all filtered employees selected? ---------- */
  const allFilteredSelected =
    filteredEmployees.length > 0 &&
    filteredEmployees.every((emp) => selectedEmployeeIds.includes(emp?.EmployeeId));

  /* ---------- Master password update ---------- */
  const handleUpdatePasswordApi = async () => {
    if (!password || !confirmMasterPassword) {
      return toast.error('Please fill all the fields');
    }
    if (password.length < 6) {
      return toast.error('Password must be at least 6 characters long');
    }
    if (password !== confirmMasterPassword) {
      return toast.error('Password and Confirm Password do not match');
    }

    setLoading(true);
    const payload = { password, createdBy: user?.UserId };

    try {
      const res = await saveUpadteMasterPasswordApi(payload);
      if (res?.Success) {
        toast.success(res?.Message || 'Master Password Updated');
        setPassword('');
        setConfirmMasterPassword('');
      } else {
        toast.error(res?.Message || 'Master Password Not Updated');
      }
    } catch (error) {
      console.error('Master password error:', error);
      toast.error('Master Password Not Updated');
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Employee checkbox toggle ---------- */
  const handleEmployeeCheckbox = (employeeId, checked) => {
    setSelectedEmployeeIds((prev) =>
      checked ? [...prev, employeeId] : prev.filter((id) => id !== employeeId)
    );
  };

  /* ---------- Select All / Deselect All (respects filter) ---------- */
  const handleSelectAllToggle = () => {
    const filteredIds = filteredEmployees.map((e) => e?.EmployeeId);
    if (allFilteredSelected) {
      setSelectedEmployeeIds((prev) =>
        prev.filter((id) => !filteredIds.includes(id))
      );
    } else {
      setSelectedEmployeeIds((prev) => {
        const merged = new Set([...prev, ...filteredIds]);
        return Array.from(merged);
      });
    }
  };

  /* ---------- Validate passwords before opening modal ---------- */
  const handleOpenEmployeeModal = () => {
    if (!employeePassword || !confirmPassword) {
      toast.error('Please fill all the fields');
      return;
    }
    if (employeePassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    if (employeePassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSearchTerm('');
    setEmployeeModal(true);
  };

  /* ---------- Save employee passwords ---------- */
  const handleSubmitForm = async (e) => {
    e.preventDefault();

    if (!employeePassword || !confirmPassword) {
      return toast.error('Please fill all the fields');
    }
    if (employeePassword.length < 6) {
      return toast.error('Password must be at least 6 characters long');
    }
    if (employeePassword !== confirmPassword) {
      return toast.error('Passwords do not match');
    }
    if (selectedEmployeeIds.length === 0) {
      return toast.error('Please select at least one employee');
    }

    setLoading(true);
    const payload = {
      employeeIds: selectedEmployeeIds.join(','),
      password: employeePassword,
      createdBy: user?.UserId,
    };

    try {
      const res = await saveEmployeePasswordApi(payload);
      if (res?.Success) {
        toast.success(res?.Message || 'Employee Password Updated');
        setEmployeePassword('');
        setConfirmPassword('');
        setSelectedEmployeeIds([]);
        setSearchTerm('');
        setEmployeeModal(false);
      } else {
        toast.error(res?.Message || 'Employee Password Not Updated');
      }
    } catch (error) {
      console.error('Employee password error:', error);
      toast.error('Employee Password Not Updated');
    } finally {
      setLoading(false);
    }
  };

  /* ================================================================ */
  return (
    <div className="flex w-full items-center justify-center gap-10 lg:gap-40 flex-wrap">
      {/* ---------- MASTER PASSWORD CARD ---------- */}
      <div
        className="
          w-[450px] max-w-full min-h-[350px] p-8
          rounded-xl bg-white
          border border-slate-200
          shadow-[0_1px_2px_rgba(15,23,42,0.04)]
          transition-all duration-200
          hover:border-[#042E41]/30
          hover:shadow-[0_6px_20px_-8px_rgba(4,46,65,0.25)]
          flex flex-col
        "
      >
        <div className="flex flex-col items-center">
          <ShieldCheck size={32} strokeWidth={2} className="text-[#042E41] mb-3" />
        </div>

        <h2 className="text-center text-2xl font-semibold mb-2 textColor">
          Master Access Required
        </h2>
        <p className="text-center text-gray-400 text-[10px] mb-6">
          Only authorized personnel should proceed.
        </p>

        <div className="mb-4">
          <label className="block mb-1">Password</label>
          <PasswordInput
            id="master-password-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter Master Password"
            maxLength={20}
          />
        </div>

        <div className="mb-4">
          <label className="block mb-1">Confirm Password</label>
          <PasswordInput
            id="master-confirm-password"
            value={confirmMasterPassword}
            onChange={(e) => setConfirmMasterPassword(e.target.value)}
            placeholder="Confirm Master Password"
            maxLength={20}
          />
        </div>

        <button
          disabled={loading}
          type="button"
          onClick={handleUpdatePasswordApi}
          className="w-full addButton py-2"
        >
          {loading ? 'Loading...' : 'Confirm Access'}
        </button>
      </div>

      {/* ---------- EMPLOYEE PASSWORD CARD ---------- */}
      <div
        className="
          w-[450px] max-w-full min-h-[350px] p-8
          rounded-xl bg-white
          border border-slate-200
          shadow-[0_1px_2px_rgba(15,23,42,0.04)]
          transition-all duration-200
          hover:border-[#042E41]/30
          hover:shadow-[0_6px_20px_-8px_rgba(4,46,65,0.25)]
          flex flex-col
        "
      >
        <div className="flex flex-col items-center">
          <UsersRound size={32} strokeWidth={2} className="text-[#042E41] mb-3" />
        </div>

        <h2 className="text-center text-2xl font-semibold mb-2 textColor">
          Set password for All Employees
        </h2>
        <p className="text-center text-gray-400 text-[10px] mb-6">
          Set password for All Employees for download salary slip
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleOpenEmployeeModal();
          }}
        >
          <div className="mb-4">
            <label className="block mb-1">Password</label>
            <PasswordInput
              id="employee-password"
              value={employeePassword}
              onChange={(e) => setEmployeePassword(e.target.value)}
              placeholder="Enter Password"
            />
          </div>

          <div className="mb-4">
            <label className="block mb-1">Confirm Password</label>
            <PasswordInput
              id="employee-confirm-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password"
            />
          </div>

          <button type="submit" className="w-full addButton py-2" disabled={loading}>
            Next
          </button>
        </form>
      </div>

      {/* ---------- EMPLOYEE SELECTION MODAL ---------- */}
      <Modal
        isOpen={employeeModal}
        onClose={() => {
          setEmployeeModal(false);
          setEmployeePassword('');
          setConfirmPassword('');
          setSelectedEmployeeIds([]);
          setSearchTerm('');
        }}
        title="Select Employees"
      >
        <div className="flex flex-col gap-3">
          {/* ---------- SEARCH + SELECT ALL BAR ---------- */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name or code..."
              className="inputBox flex-1 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={handleSelectAllToggle}
              disabled={filteredEmployees.length === 0}
              className="px-3 py-2 text-xs rounded-md border border-[#042E41] text-[#042E41] hover:bg-[#042E41] hover:text-white transition disabled:opacity-50"
            >
              {allFilteredSelected ? 'Deselect All' : 'Select All'}
            </button>
          </div>

          {/* ---------- SELECTED COUNT ---------- */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>
              Showing <b>{filteredEmployees.length}</b> of {allEmployeeList.length}
            </span>
            <span>
              Selected: <b>{selectedEmployeeIds.length}</b>
            </span>
          </div>

          {/* ---------- EMPLOYEE LIST ---------- */}
          <div className="max-h-[360px] overflow-y-auto rounded-lg border border-slate-200 bg-white">
            {filteredEmployees.length === 0 ? (
              <p className="text-center text-gray-500 py-6 text-sm">
                No employees match your search.
              </p>
            ) : (
              filteredEmployees.map((item, index) => {
                const id = item?.EmployeeId ?? `emp-${index}`;
                const checked = selectedEmployeeIds.includes(item?.EmployeeId);
                return (
                  <label
                    key={id}
                    className={[
                      'flex items-center justify-between py-2.5 px-3 cursor-pointer',
                      'border-b border-slate-100 last:border-b-0',
                      'transition-colors duration-150',
                      checked ? 'bg-[#042E41]/5' : 'hover:bg-slate-50',
                    ].join(' ')}
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-medium text-slate-800 truncate">
                        {item?.EmployeeName || 'Unnamed'}
                      </span>
                      {item?.EmployeeCode && (
                        <span className="text-[10px] text-gray-400">
                          Code: {item.EmployeeCode}
                        </span>
                      )}
                    </div>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        handleEmployeeCheckbox(item?.EmployeeId, e.target.checked)
                      }
                      className="accent-[#042E41]"
                    />
                  </label>
                );
              })
            )}
          </div>

          {/* ---------- SAVE BUTTON ---------- */}
          <button
            type="button"
            onClick={handleSubmitForm}
            disabled={loading || selectedEmployeeIds.length === 0}
            className="w-full addButton py-2"
          >
            {loading
              ? 'Saving...'
              : `Save for ${selectedEmployeeIds.length} Employee(s)`}
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default MasterPassword;