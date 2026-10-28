import React, { useState, useEffect } from 'react';
import {
  getAllRoles,
  UpdateEmployeeRoleByEmployeeId,
  UpdateUserRoleByEmployeeId,
} from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import {
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  CheckCircle2,
  Users,
  RefreshCw,
  Sparkles,
  ArrowRight,
  UserCog,
  Briefcase,
  Building2,
  Mail,
  Hash,
  AlertCircle,
  AlertTriangle,
  X,
} from 'lucide-react';

function EmployeeSettingRoleModal({ employee, onClose, allemployeeData }) {
  const { user, refreshApp } = useAuth();
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [updatingUserRole, setUpdatingUserRole] = useState(false);
  const [updatingEmployeeRole, setUpdatingEmployeeRole] = useState(false);
  const [updatingBoth, setUpdatingBoth] = useState(false);
  const [feedback, setFeedback] = useState({
    type: null, // 'success' | 'error' | 'warning'
    message: '',
  });

  // Fetch all roles
  const fetchAllRoles = async () => {
    const response = await getAllRoles();
    return Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response)
      ? response
      : [];
  };

  const {
    data: roles = [],
    isLoading: rolesLoading,
    isError: rolesError,
    error,
    refetch: refetchRoles,
  } = useQuery({
    queryKey: ['allRoles'],
    queryFn: fetchAllRoles,
  });

  // When roles load or employee changes, pre-select the employee's existing role if found
  useEffect(() => {
    if (roles && roles.length > 0 && employee) {
      const empRoleName = String(
        employee?.RoleName ?? employee?.roleName ?? employee?.Role ?? employee?.role ?? ''
      ).trim().toLowerCase();

      const empRoleId = Number(employee?.RoleId ?? employee?.roleId);

      // Match by RoleId first, then by RoleName
      const matchedRole = roles.find(
        (r) =>
          (empRoleId > 0 && Number(r.RoleId) === empRoleId) ||
          (empRoleName && String(r.RoleName || '').trim().toLowerCase() === empRoleName)
      );

      if (matchedRole) {
        setSelectedRoleId(String(matchedRole.RoleId));
      } else if (!selectedRoleId && roles[0]?.RoleId) {
        setSelectedRoleId(String(roles[0].RoleId));
      }
    }
  }, [roles, employee]);

  const selectedRole = roles.find(
    (r) => String(r.RoleId) === String(selectedRoleId)
  );

  // Helper to get role icons and badge colors
  const getRoleIcon = (roleName = '') => {
    const normalized = roleName.trim().toLowerCase();
    if (normalized.includes('super')) {
      return <ShieldAlert className="text-amber-500" size={24} />;
    }
    if (normalized.includes('admin')) {
      return <ShieldCheck className="text-blue-600" size={24} />;
    }
    return <Users className="text-emerald-600" size={24} />;
  };

  const getRoleBadgeStyle = (roleName = '') => {
    const normalized = roleName.trim().toLowerCase();
    if (normalized.includes('super')) {
      return 'bg-amber-100 text-amber-800 border-amber-200';
    }
    if (normalized.includes('admin')) {
      return 'bg-blue-100 text-blue-800 border-blue-200';
    }
    return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  };

  // 1. Update User Role (passes only roleId, employeeId, modifiedBy)
  const handleUserUpdateRole = async (customRoleId = null, silent = false) => {
    const roleIdToUse = Number(customRoleId || selectedRoleId);

    if (!roleIdToUse) {
      const msg = 'Please select a role to update.';
      toast.error(msg);
      setFeedback({ type: 'error', message: msg });
      return false;
    }
    if (!employee?.EmployeeId) {
      const msg = 'Employee ID is missing.';
      toast.error(msg);
      setFeedback({ type: 'error', message: msg });
      return false;
    }

    try {
      if (!silent) setUpdatingUserRole(true);

      const payload = {
        employeeId: Number(employee.EmployeeId),
        roleId: roleIdToUse,
        modifiedBy: user?.UserId || user?.userId || null,
      };

      console.log('UpdateUserRoleByEmployeeId payload:', payload);
      const response = await UpdateUserRoleByEmployeeId(payload);
      console.log('UpdateUserRoleByEmployeeId response:', response);

      const isSuccess =
        response?.Status === 1 ||
        response?.status === 1 ||
        response?.status === true ||
        response?.Status === true;

      if (isSuccess) {
        const msg =
          response?.Message ||
          response?.message ||
          `User role updated to "${selectedRole?.RoleName || 'selected role'}" successfully!`;

        if (!silent) {
          setFeedback({ type: 'success', message: msg });
        }
        if (typeof refreshApp === 'function') refreshApp();
        return true;
      } else {
        const msg =
          response?.Message || response?.message || 'Failed to update user role.';
        setFeedback({ type: 'error', message: msg });
        return false;
      }
    } catch (err) {
      console.error('UpdateUserRoleByEmployeeId error:', err);
      const msg =
        err?.response?.data?.Message ||
        err?.response?.data?.message ||
        err?.message ||
        'Error updating user role.';
      setFeedback({ type: 'error', message: msg });
      return false;
    } finally {
      if (!silent) setUpdatingUserRole(false);
    }
  };

  // 2. Update Employee Role (passes roleId AND roleName, employeeId, modifiedBy)
  const handleUpdateEmployeeRole = async (
    customRoleId = null,
    customRoleName = null,
    silent = false
  ) => {
    const roleIdToUse = Number(customRoleId || selectedRoleId);
    const roleToUse = roles.find((r) => Number(r.RoleId) === roleIdToUse);
    const roleNameToUse =
      customRoleName || roleToUse?.RoleName || selectedRole?.RoleName || '';

    if (!roleIdToUse || !roleNameToUse) {
      const msg = 'Please select a valid role with RoleName.';
      setFeedback({ type: 'error', message: msg });
      return false;
    }
    if (!employee?.EmployeeId) {
      const msg = 'Employee ID is missing.';
      setFeedback({ type: 'error', message: msg });
      return false;
    }

    try {
      if (!silent) setUpdatingEmployeeRole(true);

      const payload = {
        employeeId: Number(employee.EmployeeId),
        roleId: roleIdToUse,
        roleName: roleNameToUse,
        modifiedBy: user?.UserId || user?.userId || null,
      };

      console.log('UpdateEmployeeRole payload:', payload);
      const response = await UpdateEmployeeRoleByEmployeeId(payload);
      const isSuccess =
        response?.Status === 1 ||
        response?.status === 1 ||
        response?.status === true ||
        response?.Status === true;

      if (isSuccess) {
        const msg =
          response?.Message ||
          response?.message ||
          `Employee role updated to "${roleNameToUse}" successfully!`;

        if (!silent) {
          setFeedback({ type: 'success', message: msg });
        }
        if (typeof refreshApp === 'function') refreshApp();
        return true;
      } else {
        const msg =
          response?.Message ||
          response?.message ||
          'Failed to update employee role.';
        setFeedback({ type: 'error', message: msg });
        return false;
      }
    } catch (err) {
      console.error('UpdateEmployeeRole error:', err);
      const msg =
        err?.response?.data?.Message ||
        err?.response?.data?.message ||
        err?.message ||
        'Error updating employee role.';
      setFeedback({ type: 'error', message: msg });
      return false;
    } finally {
      if (!silent) setUpdatingEmployeeRole(false);
    }
  };

  // 3. Update Both User & Employee Roles together
  const handleUpdateBoth = async () => {
    if (!selectedRoleId || !selectedRole) {
      const msg = 'Please select a role to update.';
      toast.error(msg);
      setFeedback({ type: 'error', message: msg });
      return;
    }

    setUpdatingBoth(true);
    setFeedback({ type: null, message: '' });

    try {
      const userRes = await handleUserUpdateRole(selectedRoleId, true);
      const empRes = await handleUpdateEmployeeRole(
        selectedRoleId,
        selectedRole?.RoleName,
        true
      );

      if (userRes && empRes) {
        const msg = `Successfully updated both User and Employee roles to "${selectedRole?.RoleName}"!`;
        setFeedback({ type: 'success', message: msg });
        if (typeof refreshApp === 'function') refreshApp();
        if (typeof onClose === 'function') {
          setTimeout(() => {
            onClose();
          }, 1200);
        }
      } else if (userRes || empRes) {
        const msg = `Partial update completed: ${
          userRes ? 'User role updated successfully.' : 'User role failed.'
        } ${
          empRes ? 'Employee role updated successfully.' : 'Employee role failed.'
        }`;
        setFeedback({ type: 'warning', message: msg });
        if (typeof refreshApp === 'function') refreshApp();
      } else {
        const msg = 'Failed to update both User and Employee roles. Please try again.';
        setFeedback({ type: 'error', message: msg });
      }
    } finally {
      setUpdatingBoth(false);
    }
  };

  const isBusy = updatingUserRole || updatingEmployeeRole || updatingBoth;

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto">
      {/* In-Modal Alert Banner for Success / Error / Warning */}
      {feedback?.message && (
        <div
          className={`p-3.5 sm:p-4 rounded-xl border flex items-start justify-between gap-3 transition-all duration-300 shadow-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50/95 border-emerald-300 text-emerald-900 ring-1 ring-emerald-200'
              : feedback.type === 'warning'
              ? 'bg-amber-50/95 border-amber-300 text-amber-900 ring-1 ring-amber-200'
              : 'bg-rose-50/95 border-rose-300 text-rose-900 ring-1 ring-rose-200'
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="p-1 rounded-full bg-white shadow-xs shrink-0 mt-0.5">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="text-emerald-600" size={18} />
              ) : feedback.type === 'warning' ? (
                <AlertTriangle className="text-amber-600" size={18} />
              ) : (
                <AlertCircle className="text-rose-600" size={18} />
              )}
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold tracking-tight">
                {feedback.type === 'success'
                  ? 'Success'
                  : feedback.type === 'warning'
                  ? 'Warning'
                  : 'Error'}
              </p>
              <p className="text-xs mt-0.5 opacity-90 leading-relaxed font-medium">
                {feedback.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFeedback({ type: null, message: '' })}
            className="text-slate-400 hover:text-slate-700 transition p-1 rounded-md hover:bg-black/5 shrink-0"
            title="Dismiss"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Employee Profile Summary Card */}
      <div className="bg-gradient-to-r from-slate-50 via-slate-100 to-sky-50 rounded-xl p-4 sm:p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#042e41] text-white flex items-center justify-center font-bold text-lg shadow-md shrink-0">
            {employee?.EmployeeName?.charAt(0)?.toUpperCase() || 'E'}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                {employee?.EmployeeName || 'N/A'}
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-slate-200 text-slate-800 px-2 py-0.5 rounded-full">
                <Hash size={11} /> {employee?.EmployeeCode || 'N/A'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 mt-1">
              {employee?.Email && (
                <span className="flex items-center gap-1">
                  <Mail size={12} className="text-slate-400" />
                  {employee.Email}
                </span>
              )}
              {employee?.DepartmentName && (
                <span className="flex items-center gap-1">
                  <Building2 size={12} className="text-slate-400" />
                  {employee.DepartmentName}
                </span>
              )}
              {employee?.DesignationName && (
                <span className="flex items-center gap-1">
                  <Briefcase size={12} className="text-slate-400" />
                  {employee.DesignationName}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Current Assigned Role Badge */}
        <div className="bg-white/80 backdrop-blur-sm border border-slate-200 rounded-lg px-4 py-2 text-right self-stretch md:self-auto flex md:flex-col justify-between items-center md:items-end">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
            Current Assigned Role
          </span>
          <span
            className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border mt-0.5 ${getRoleBadgeStyle(
              employee?.RoleName || employee?.roleName || 'None'
            )}`}
          >
            <UserCog size={13} />
            {employee?.RoleName || employee?.roleName || 'No Role Assigned'}
          </span>
        </div>
      </div>

      {/* Role Selection Section */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-sm sm:text-base font-bold text-[#042e41] flex items-center gap-2">
              <ShieldCheck size={18} className="text-[#042e41]" />
              Select Role to Assign
            </h4>
            <p className="text-xs text-slate-500">
              Pick one of the system roles below. You can update User Login Role, Employee Master Role, or both.
            </p>
          </div>

          {/* Quick Select Dropdown */}
          {roles.length > 0 && (
            <div className="flex items-center gap-2">
              <label htmlFor="quickRoleSelect" className="text-xs font-semibold text-slate-600 shrink-0">
                Quick Select:
              </label>
              <select
                id="quickRoleSelect"
                value={selectedRoleId}
                onChange={(e) => {
                  setSelectedRoleId(e.target.value);
                  setFeedback({ type: null, message: '' });
                }}
                disabled={isBusy}
                className="text-xs border border-slate-300 rounded-lg px-3 py-1.5 bg-white text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#042e41]/20 focus:border-[#042e41]"
              >
                <option value="">-- Choose Role --</option>
                {roles.map((r) => (
                  <option key={r.RoleId} value={r.RoleId}>
                    {r.RoleName} (ID: {r.RoleId})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Roles List Loading or Error */}
        {rolesLoading ? (
          <div className="flex items-center justify-center p-12 bg-white rounded-xl border border-slate-200">
            <RefreshCw className="animate-spin text-[#042e41] mr-2" size={20} />
            <span className="text-sm text-slate-600 font-medium">Loading available roles...</span>
          </div>
        ) : rolesError ? (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center justify-between">
            <span>Failed to load roles: {error?.message || 'Unknown error'}</span>
            <button
              onClick={() => refetchRoles()}
              className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-xs font-semibold"
            >
              Retry
            </button>
          </div>
        ) : roles.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-xl border border-slate-200 text-slate-500 text-sm">
            No roles found in the system.
          </div>
        ) : (
          /* Modern Interactive Role Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
            {roles.map((r) => {
              const isSelected = String(r.RoleId) === String(selectedRoleId);
              const isCurrent =
                String(employee?.RoleName ?? employee?.roleName ?? '').trim().toLowerCase() ===
                String(r.RoleName).trim().toLowerCase();

              return (
                <div
                  key={r.RoleId}
                  onClick={() => {
                    if (!isBusy) {
                      setSelectedRoleId(String(r.RoleId));
                      setFeedback({ type: null, message: '' });
                    }
                  }}
                  className={`
                    relative rounded-xl border-2 p-4 cursor-pointer transition-all duration-200 flex flex-col justify-between
                    ${
                      isSelected
                        ? 'border-[#042e41] bg-sky-50/50 shadow-md ring-2 ring-[#042e41]/15'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                    }
                    ${isBusy ? 'pointer-events-none opacity-60' : ''}
                  `}
                >
                  {/* Top Bar with Icon and Checkmark */}
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                          {getRoleIcon(r.RoleName)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-sm text-slate-900">
                              {r.RoleName}
                            </span>
                            {isCurrent && (
                              <span className="text-[10px] font-bold bg-gray-200 text-gray-700 px-1.5 py-0.2 rounded">
                                Current
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-medium text-slate-400">
                            Role ID: #{r.RoleId}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 mt-0.5">
                        {isSelected ? (
                          <CheckCircle2 className="text-[#042e41] fill-[#042e41]/10" size={20} />
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-slate-300" />
                        )}
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mt-2">
                      {r.Description || 'No description provided for this role.'}
                    </p>
                  </div>

                  {/* Bottom Active Status Indicator */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Status</span>
                    <span
                      className={`font-semibold px-2 py-0.5 rounded-full text-[10px] ${
                        r.IsActive !== false
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {r.IsActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Role Summary Bar */}
      {selectedRole && (
        <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <Sparkles size={16} className="text-[#042e41] shrink-0" />
            <div>
              <span className="font-semibold text-slate-800">Target Role: </span>
              <span className="font-bold text-[#042e41] text-sm underline decoration-[#042e41]/30">
                {selectedRole.RoleName}
              </span>{' '}
              <span className="text-slate-500 font-mono">(RoleId: {selectedRole.RoleId})</span>
            </div>
          </div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <span>Passes to API:</span>
            <span className="bg-white px-2 py-0.5 rounded border border-slate-200 font-mono text-[10px] text-slate-700">
              Role ID: {selectedRole.RoleId}
            </span>
            <span className="bg-white px-2 py-0.5 rounded border border-slate-200 font-mono text-[10px] text-slate-700">
              Role Name: "{selectedRole.RoleName}"
            </span>
          </div>
        </div>
      )}

      {/* Actions Section */}
      <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
        {/* Cancel Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={isBusy}
          className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-medium text-xs hover:bg-slate-100 transition disabled:opacity-50 text-center cursor-pointer"
        >
          Cancel
        </button>

        {/* 1. Update User Role Only */}
        <button
          type="button"
          onClick={() => handleUserUpdateRole()}
          disabled={isBusy || !selectedRoleId}
          title="Updates role in Users table (passes only roleId)"
          className="px-3.5 py-2.5 rounded-lg cursor-pointer bg-slate-700 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition disabled:opacity-50 shadow-sm"
        >
          {updatingUserRole ? (
            <RefreshCw className="animate-spin text-white" size={14} />
          ) : (
            <UserCheck className="text-white" size={14} />
          )}
          <span className="text-white">Make User {selectedRole?.RoleName || 'Role'}</span>
        </button>

        {/* 2. Update Employee Role Only */}
        <button
          type="button"
          onClick={() => handleUpdateEmployeeRole()}
          disabled={isBusy || !selectedRoleId}
          title="Updates role in Employee table (passes roleId and roleName)"
          className="px-3.5 py-2.5 rounded-lg bg-teal-700 cursor-pointer hover:bg-teal-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition disabled:opacity-50 shadow-sm"
        >
          {updatingEmployeeRole ? (
            <RefreshCw size={14} className="animate-spin text-white" />
          ) : (
            <Briefcase size={14} className="text-white" />
          )}
          <span className="text-white">Make Employee {selectedRole?.RoleName || 'Role'}</span>
        </button>

        {/* 3. Primary Action: Update Both Roles */}
        <button
          type="button"
          onClick={handleUpdateBoth}
          disabled={isBusy || !selectedRoleId}
          title="Updates both User Role and Employee Role simultaneously"
          className="px-4 py-2.5 rounded-lg bg-[#042e41] cursor-pointer hover:bg-[#063b67] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition disabled:opacity-50 shadow-md shadow-[#042e41]/20 hover:shadow-lg"
        >
          {updatingBoth ? (
            <RefreshCw size={14} className="animate-spin text-white" />
          ) : (
            <ArrowRight size={14} className="text-white" />
          )}
          <span className="text-white">Make Both {selectedRole?.RoleName || 'Role'}</span>
        </button>
      </div>
    </div>
  );
}

export default EmployeeSettingRoleModal;
