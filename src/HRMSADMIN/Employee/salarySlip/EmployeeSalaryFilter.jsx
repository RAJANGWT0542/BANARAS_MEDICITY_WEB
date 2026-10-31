import React, { useState, useEffect, useMemo } from 'react';
import { RotateCw } from 'lucide-react';
import EmployeeSalarySlip from './EmployeeSalarySlip';
import { useAuth } from '../../../../hook/AuthContext';
import DateRangePicker from '../../../utils/DateRangePicker';
import DepartmentSelect from '../../../utils/DepartmentSelect';
import BranchSelect from '../../../utils/BranchSelect';
import EmployeeSelect from '../../../utils/EmployeeSelect';
import { getAllRoles } from '../../../../Api/hrms';

const getCurrentMonthDates = () => {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const format = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  return {
    FromDate: format(firstDay),
    ToDate: format(lastDay),
  };
};

// Helper: Do not pass roleName in payload if 'All Roles' or 'Super Admin'
const getSanitizedRoleName = (role) => {
  if (!role) return null;
  const normalized = String(role).trim().toLowerCase();
  if (
    normalized === '' ||
    normalized === 'all roles' ||
    normalized === 'all' ||
    normalized === 'super admin'
  ) {
    return null;
  }
  return role;
};

function EmployeeSalaryFilter({ onFilter, onReset, isLoading }) {
  const { user, fromDate: authFromDate, toDate: authToDate, refreshApp } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshApp = () => {
    setIsRefreshing(true);
    if (typeof refreshApp === 'function') {
      refreshApp();
    }
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const defaultDates = useMemo(() => getCurrentMonthDates(), []);

  const [roles, setRoles] = useState([]);
  const [loadingRoles, setLoadingRoles] = useState(false);

  const [filters, setFilters] = useState({
    FromDate: authFromDate || defaultDates.FromDate,
    ToDate: authToDate || defaultDates.ToDate,
    CompanyId: companyId,
    BranchIds: branchId ? String(branchId) : '',
    DepartmentIds: '',
    EmployeeId: null,
    FirstName: '',
    RoleName: '',
  });

  const [appliedFilters, setAppliedFilters] = useState({
    FromDate: authFromDate || defaultDates.FromDate,
    ToDate: authToDate || defaultDates.ToDate,
    CompanyId: companyId,
    BranchIds: branchId ? String(branchId) : '',
    DepartmentIds: '',
    EmployeeId: null,
    FirstName: '',
    RoleName: "",
  });

  // Fetch Roles via getAllRoles API
  useEffect(() => {
    let isMounted = true;
    setLoadingRoles(true);

    getAllRoles()
      .then((res) => {
        if (!isMounted) return;
        const list = res?.data ?? res?.Data ?? (Array.isArray(res) ? res : []);
        setRoles(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        console.error('Error fetching roles:', err);
        if (isMounted) setRoles([]);
      })
      .finally(() => {
        if (isMounted) setLoadingRoles(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleDateChange = (from, to) => {
    setFilters((prev) => ({ ...prev, FromDate: from, ToDate: to }));
  };

  const handleBranchChange = (newBranchId) => {
    setFilters((prev) => ({
      ...prev,
      BranchIds: newBranchId || '',
      DepartmentIds: '',
      EmployeeId: null,
    }));
    // Sync to appliedFilters if branch was not set yet
    setAppliedFilters((prev) => ({
      ...prev,
      BranchIds: newBranchId || prev.BranchIds,
    }));
  };

  const handleDepartmentChange = (deptIdsString) => {
    setFilters((prev) => ({
      ...prev,
      DepartmentIds: deptIdsString || '',
      EmployeeId: null,
    }));
  };

  const handleEmployeeChange = (empId, empName, rawEmp) => {
    const fName =
      rawEmp?.FirstName ||
      rawEmp?.firstName ||
      (empName ? empName.split(' ')[0] : '');

    setFilters((prev) => ({
      ...prev,
      EmployeeId: empId || null,
      FirstName: fName || prev.FirstName,
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setAppliedFilters(filters);
    if (onFilter) {
      onFilter({
        ...filters,
        RoleName: getSanitizedRoleName(filters.RoleName),
      });
    }
  };

  const handleReset = () => {
    const resetState = {
      FromDate: authFromDate || defaultDates.FromDate,
      ToDate: authToDate || defaultDates.ToDate,
      CompanyId: companyId,
      BranchIds: branchId ? String(branchId) : '',
      DepartmentIds: '',
      EmployeeId: null,
      FirstName: '',
      RoleName: '',
    };
    setFilters(resetState);
    setAppliedFilters(resetState);
    if (onReset) onReset();
  };

  const selectClass =
    'h-[40px] w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white disabled:bg-gray-100 disabled:cursor-not-allowed';
  const inputClass =
    'h-[40px] w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white';
  const labelClass = 'text-sm font-medium text-gray-700';

  return (
    <div className="w-full bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-6">
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {/* Date Range Picker (FromDate & ToDate) */}
          <div className="flex flex-col gap-1">
            <label className={labelClass}>
              Date Range <span className="text-xs text-gray-400 font-normal">(From - To)</span>
            </label>
            <DateRangePicker
              fromDate={filters.FromDate}
              toDate={filters.ToDate}
              onDateChange={handleDateChange}
            />
          </div>

          {/* Reusable Branch Select */}
          <div className="flex flex-col gap-1">
            <label className={labelClass}>
              Branch <span className="text-xs text-gray-400 font-normal">(auto-selects if single)</span>
            </label>
            <BranchSelect
              value={filters.BranchIds}
              companyId={companyId}
              autoSelectSingle={true}
              onChange={handleBranchChange}
            />
          </div>

          {/* Reusable Department Multi-Select */}
          <div className="flex flex-col gap-1">
            <label className={labelClass}>
              Departments <span className="text-xs text-gray-400 font-normal"></span>
            </label>
            <DepartmentSelect
              isMulti={true}
              branchId={filters.BranchIds}
              companyId={companyId}
              value={filters.DepartmentIds}
              placeholder="Select department(s)..."
              onChange={handleDepartmentChange}
            />
          </div>

          {/* Role Name Select */}
          <div className="flex flex-col gap-1">
            <label className={labelClass}>
              Role <span className="text-xs text-gray-400 font-normal">(select)</span>
            </label>
            <select
              name="RoleName"
              value={filters.RoleName || ''}
              onChange={handleChange}
              disabled={loadingRoles}
              className={selectClass}
            >
              <option value="">All Roles</option>
              {roles.map((r, idx) => {
                const rName = r.RoleName || r.roleName || r.name;
                return (
                  <option key={r.RoleId || r.roleId || idx} value={rName}>
                    {rName}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Reusable Employee Select (React Select + Dedicated Browser Dialog) */}
          <div className="flex flex-col gap-1 md:col-span-2">
            <label className={labelClass}>
              Employee <span className="text-xs text-gray-400 font-normal">(search & select)</span>
            </label>
            <EmployeeSelect
              branchIds={filters.BranchIds}
              departmentIds={filters.DepartmentIds}
              roleName={getSanitizedRoleName(filters.RoleName)}
              value={filters.EmployeeId}
              onChange={handleEmployeeChange}
              showModalPicker={true}
              placeholder="Search employee by name, code, or click icon..."
            />
          </div>

          {/* First Name (Text Search) */}
          <div className="flex flex-col gap-1 md:col-span-2">
            <label className={labelClass}>
              First Name <span className="text-xs text-gray-400 font-normal">(search text)</span>
            </label>
            <input
              type="text"
              name="FirstName"
              value={filters.FirstName || ''}
              onChange={handleChange}
              placeholder="e.g. Rajan"
              className={inputClass}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-4">
          <button
            type="button"
            onClick={handleRefreshApp}
            disabled={isRefreshing}
            className="px-3 py-2 addButton flex items-center gap-2 disabled:opacity-50"
            title="Refresh App"
          >
            <RotateCw size={15} className={isRefreshing ? 'animate-spin' : ''} />
            <span>{isRefreshing ? 'Refreshing…' : 'Refresh'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200 disabled:opacity-50"
          >
            Reset
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 addButton flex items-center gap-2"
          >
            {isLoading ? 'Applying...' : 'Apply Filters'}
          </button>
        </div>
      </form>

      {/* Salary Slip Table Component */}
      <EmployeeSalarySlip
        fromDate={appliedFilters.FromDate}
        toDate={appliedFilters.ToDate}
        companyId={appliedFilters.CompanyId}
        branchIds={appliedFilters.BranchIds}
        roleName={getSanitizedRoleName(appliedFilters.RoleName)}
        firstName={appliedFilters.FirstName || null}
        departmentIds={appliedFilters.DepartmentIds || null}
        employeeId={appliedFilters.EmployeeId || null}
      />
    </div>
  );
}

export default EmployeeSalaryFilter;
