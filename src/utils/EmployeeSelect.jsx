import React, { useEffect, useState, useMemo } from 'react';
import Select from 'react-select';
import { useAuth } from '../../hook/AuthContext';
import { getAllEmployeeListApi, allemployeesForAllocateLeaveApi } from '../../Api/hrms';
import { User, Search, Check, Briefcase, Building, X } from 'lucide-react';

/**
 * Reusable EmployeeSelect Component
 * Shows only employees, enables easy search & select, and exports employeeName and employeeId.
 *
 * @param {string|number|array} value - Selected employee ID(s)
 * @param {function} onChange - (employeeId, employeeName, rawEmployee) or multi equivalent
 * @param {function} onSelect - ({ employeeId, employeeName, employeeCode, employee })
 * @param {number|string} companyId - Optional company ID override
 * @param {string|number} branchIds - Optional branch filter
 * @param {string|number} departmentIds - Optional department filter (single or comma-separated)
 * @param {string} roleName - Optional role filter
 * @param {boolean} isMulti - Multi-select mode (default false)
 * @param {boolean} isClearable - Default true
 * @param {boolean} isSearchable - Default true
 * @param {string} placeholder - Default "Search & select employee..."
 * @param {boolean} disabled - Whether the input is disabled
 * @param {boolean} showModalPicker - Shows a button next to dropdown to open full Employee Modal (default true)
 * @param {string} className - Additional CSS class
 */
const EmployeeSelect = ({
  value,
  onChange,
  onSelect,
  companyId: propCompanyId,
  branchIds,
  departmentIds,
  roleName,
  isMulti = false,
  isClearable = true,
  isSearchable = true,
  placeholder = 'Search & select employee...',
  disabled = false,
  showModalPicker = true,
  className = '',
}) => {
  const { user } = useAuth();
  const companyId = propCompanyId || user?.CompanyId;

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSearch, setModalSearch] = useState('');

  // Fetch employees strictly when department is selected by branchId
  useEffect(() => {
    // If no branch or no department is selected, do not load or show employees
    if (!companyId || !branchIds || !departmentIds) {
      setEmployees([]);
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);

    // Call GetEmployeesByBranchIds (allemployeesForAllocateLeaveApi)
    allemployeesForAllocateLeaveApi(branchIds)
      .then((res) => {
        if (!isMounted) return;
        const list = res?.data ?? res?.Data ?? (Array.isArray(res) ? res : []);
        if (Array.isArray(list) && list.length > 0) {
          setEmployees(list);
        } else {
          // Fallback to getAllEmployeeListApi
          getAllEmployeeListApi({
            companyId: Number(companyId),
            branchIds: String(branchIds),
            departmentIds: String(departmentIds),
            roleName: roleName || null,
          }).then((fallbackRes) => {
            if (!isMounted) return;
            const fallbackList =
              fallbackRes?.data ?? fallbackRes?.Data ?? (Array.isArray(fallbackRes) ? fallbackRes : []);
            setEmployees(Array.isArray(fallbackList) ? fallbackList : []);
          });
        }
      })
      .catch((err) => {
        console.warn('allemployeesForAllocateLeaveApi error, trying getAllEmployeeListApi:', err);
        getAllEmployeeListApi({
          companyId: Number(companyId),
          branchIds: String(branchIds),
          departmentIds: String(departmentIds),
          roleName: roleName || null,
        })
          .then((res) => {
            if (!isMounted) return;
            const list = res?.data ?? res?.Data ?? (Array.isArray(res) ? res : []);
            setEmployees(Array.isArray(list) ? list : []);
          })
          .catch((finalErr) => {
            console.error('EmployeeSelect Error fetching employees:', finalErr);
            if (isMounted) setEmployees([]);
          });
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [companyId, branchIds, departmentIds, roleName]);

  // Format options for react-select
  const employeeOptions = useMemo(() => {
    if (!Array.isArray(employees)) return [];
    return employees.map((emp) => {
      const id = String(emp.EmployeeId ?? emp.employeeId ?? emp.UserId ?? emp.userId ?? '');
      const code = emp.EmployeeCode ?? emp.employeeCode ?? '';
      const fullName = `${emp.FirstName || emp.firstName || ''} ${
        emp.LastName || emp.lastName || ''
      }`.trim();
      const name = emp.EmployeeName || emp.employeeName || fullName || `Employee #${id}`;
      const departmentName = emp.DepartmentName || emp.departmentName || '';
      const designation =
        emp.DesignationName ||
        emp.designationName ||
        emp.RoleName ||
        emp.roleName ||
        '';

      return {
        value: id,
        label: code ? `${code} - ${name}` : name,
        name,
        code,
        departmentName,
        designation,
        raw: emp,
      };
    });
  }, [employees]);

  // Selected value resolver
  const selectedValue = useMemo(() => {
    if (value === null || value === undefined || value === '') {
      return isMulti ? [] : null;
    }

    let targetIds = [];
    if (Array.isArray(value)) {
      targetIds = value.map((v) =>
        typeof v === 'object' && v !== null
          ? String(v.value ?? v.EmployeeId ?? v.employeeId ?? '')
          : String(v)
      );
    } else if (typeof value === 'string') {
      targetIds = value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (typeof value === 'number') {
      targetIds = [String(value)];
    }

    if (isMulti) {
      return employeeOptions.filter((opt) => targetIds.includes(opt.value));
    }
    return employeeOptions.find((opt) => targetIds.includes(opt.value)) || null;
  }, [value, employeeOptions, isMulti]);

  const emitSelection = (selected) => {
    if (isMulti) {
      const selectedArray = Array.isArray(selected) ? selected : selected ? [selected] : [];
      const idsArray = selectedArray.map((opt) => opt.value);
      const namesArray = selectedArray.map((opt) => opt.name || opt.label);
      const idsString = idsArray.join(',');
      const namesString = namesArray.join(', ');

      if (typeof onChange === 'function') {
        onChange(idsString, namesString, selectedArray, idsArray);
      }
      if (typeof onSelect === 'function') {
        onSelect({
          employeeIds: idsString,
          employeeNames: namesString,
          selectedArray,
          idsArray,
        });
      }
    } else {
      const id = selected ? selected.value : null;
      const name = selected ? selected.name || selected.label : '';
      const code = selected ? selected.code : '';
      const raw = selected ? selected.raw : null;

      if (typeof onChange === 'function') {
        onChange(id, name, raw);
      }
      if (typeof onSelect === 'function') {
        onSelect({
          employeeId: id,
          employeeName: name,
          employeeCode: code,
          employee: raw,
        });
      }
    }
  };

  const handleSelectChange = (selected) => {
    emitSelection(selected);
  };

  // Filtered employees for Modal View
  const filteredModalEmployees = useMemo(() => {
    if (!modalSearch.trim()) return employeeOptions;
    const q = modalSearch.toLowerCase().trim();
    return employeeOptions.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.departmentName?.toLowerCase().includes(q) ||
        opt.designation?.toLowerCase().includes(q)
    );
  }, [employeeOptions, modalSearch]);

  const customStyles = useMemo(
    () => ({
      control: (base, state) => ({
        ...base,
        minHeight: '40px',
        borderRadius: '0.5rem',
        borderColor: state.isFocused ? '#042e41' : '#d1d5db',
        boxShadow: state.isFocused ? '0 0 0 2px rgba(4, 46, 65, 0.15)' : 'none',
        backgroundColor: disabled ? '#f3f4f6' : '#ffffff',
        fontSize: '0.875rem',
        cursor: disabled ? 'not-allowed' : 'pointer',
        '&:hover': {
          borderColor: state.isFocused ? '#042e41' : '#9ca3af',
        },
      }),
      valueContainer: (base) => ({
        ...base,
        padding: '2px 8px',
        gap: '4px',
      }),
      multiValue: (base) => ({
        ...base,
        backgroundColor: 'rgba(4, 46, 65, 0.08)',
        borderRadius: '0.375rem',
        border: '1px solid rgba(4, 46, 65, 0.18)',
      }),
      multiValueLabel: (base) => ({
        ...base,
        color: '#042e41',
        fontSize: '0.8125rem',
        fontWeight: '500',
        padding: '1px 6px',
      }),
      multiValueRemove: (base) => ({
        ...base,
        color: '#042e41',
        borderRadius: '0 0.375rem 0.375rem 0',
        ':hover': {
          backgroundColor: '#042e41',
          color: '#ffffff',
        },
      }),
      option: (base, state) => ({
        ...base,
        backgroundColor: state.isSelected
          ? 'rgba(4, 46, 65, 0.08)'
          : state.isFocused
          ? '#f8fafc'
          : '#ffffff',
        color: state.isSelected ? '#042e41' : '#1e293b',
        cursor: 'pointer',
        padding: '8px 12px',
        '&:active': {
          backgroundColor: 'rgba(4, 46, 65, 0.15)',
        },
      }),
      placeholder: (base) => ({
        ...base,
        color: '#9ca3af',
        fontSize: '0.875rem',
      }),
      indicatorSeparator: () => ({ display: 'none' }),
      dropdownIndicator: (base) => ({
        ...base,
        color: '#042e41',
        padding: '6px',
      }),
      clearIndicator: (base) => ({
        ...base,
        color: '#9ca3af',
        padding: '6px',
        ':hover': {
          color: '#042e41',
        },
      }),
      menuPortal: (base) => ({ ...base, zIndex: 99999 }),
      menu: (base) => ({
        ...base,
        borderRadius: '0.5rem',
        boxShadow:
          '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.05)',
        border: '1px solid #e5e7eb',
        zIndex: 99999,
      }),
    }),
    [disabled]
  );

  const isSelectDisabled = disabled || !branchIds || !departmentIds || loading;

  const effectivePlaceholder = !branchIds
    ? 'Select branch first...'
    : !departmentIds
    ? 'Select department(s) first to view employees...'
    : loading
    ? 'Loading employees...'
    : placeholder;

  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <Select
            isMulti={isMulti}
            options={employeeOptions}
            value={selectedValue}
            onChange={handleSelectChange}
            isClearable={isClearable}
            isSearchable={isSearchable}
            isDisabled={isSelectDisabled}
            isLoading={loading}
            placeholder={effectivePlaceholder}
            noOptionsMessage={() =>
              !branchIds
                ? 'Please select a branch first'
                : !departmentIds
                ? 'Please select department(s) first to view employees'
                : loading
                ? 'Loading...'
                : 'No employees found in selected department(s)'
            }
            styles={customStyles}
            menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
            filterOption={(option, inputValue) => {
              if (!inputValue) return true;
              const q = inputValue.toLowerCase().trim();
              return (
                option.label.toLowerCase().includes(q) ||
                option.data?.departmentName?.toLowerCase().includes(q) ||
                option.data?.designation?.toLowerCase().includes(q)
              );
            }}
            formatOptionLabel={(option) => (
              <div className="flex flex-col py-0.5">
                <span className="text-sm font-medium text-[#042e41]">{option.label}</span>
                {(option.designation || option.departmentName) && (
                  <span className="text-xs text-gray-500">
                    {[option.designation, option.departmentName].filter(Boolean).join(' · ')}
                  </span>
                )}
              </div>
            )}
          />
        </div>

        {/* Modal Viewer Trigger (optional button to see all employees on a dedicated dialog) */}
        {showModalPicker && (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            disabled={isSelectDisabled}
            title={
              !departmentIds
                ? 'Select department(s) first'
                : 'Browse employees'
            }
            className="h-[40px] px-3 flex items-center justify-center rounded-lg border border-[#042e41]/30 bg-white hover:bg-[#042e41]/5 text-[#042e41] transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <User size={16} />
          </button>
        )}
      </div>

      {/* Standalone Employee Selection Modal Dialog */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-gray-100 bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-[#042e41]/10 text-[#042e41]">
                  <User size={20} />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#042e41]">Select Employee</h3>
                  <p className="text-xs text-gray-500">
                    Showing {filteredModalEmployees.length} employee(s)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Search Bar */}
            <div className="p-4 border-b border-gray-100 bg-white">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={modalSearch}
                  onChange={(e) => setModalSearch(e.target.value)}
                  placeholder="Search by name, employee code, department, or designation..."
                  className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#042e41] focus:border-[#042e41]"
                  autoFocus
                />
              </div>
            </div>

            {/* Employee List */}
            <div className="overflow-y-auto p-4 space-y-2 flex-1">
              {filteredModalEmployees.length === 0 ? (
                <div className="py-12 text-center text-sm text-gray-500">
                  No employees found matching &quot;{modalSearch}&quot;
                </div>
              ) : (
                filteredModalEmployees.map((opt) => {
                  const isSelected = isMulti
                    ? Array.isArray(selectedValue) &&
                      selectedValue.some((s) => s.value === opt.value)
                    : selectedValue?.value === opt.value;

                  return (
                    <div
                      key={opt.value}
                      onClick={() => {
                        if (isMulti) {
                          const currentArr = Array.isArray(selectedValue)
                            ? selectedValue
                            : [];
                          const exists = currentArr.some((s) => s.value === opt.value);
                          const nextArr = exists
                            ? currentArr.filter((s) => s.value !== opt.value)
                            : [...currentArr, opt];
                          emitSelection(nextArr);
                        } else {
                          emitSelection(opt);
                          setIsModalOpen(false);
                        }
                      }}
                      className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#042e41] bg-[#042e41]/5 shadow-xs'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/80'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold ${
                            isSelected
                              ? 'bg-[#042e41] text-white'
                              : 'bg-[#042e41]/10 text-[#042e41]'
                          }`}
                        >
                          {opt.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-sm font-medium ${
                                isSelected ? 'text-[#042e41] font-semibold' : 'text-gray-900'
                              }`}
                            >
                              {opt.name}
                            </span>
                            {opt.code && (
                              <span className="text-xs px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 font-mono">
                                {opt.code}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500">
                            {opt.designation && (
                              <span className="flex items-center gap-1">
                                <Briefcase size={12} />
                                {opt.designation}
                              </span>
                            )}
                            {opt.departmentName && (
                              <span className="flex items-center gap-1">
                                <Building size={12} />
                                {opt.departmentName}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center">
                        {isSelected && (
                          <div className="w-6 h-6 rounded-full bg-[#042e41] text-white flex items-center justify-center">
                            <Check size={14} />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-100 flex items-center justify-end gap-2 bg-gray-50">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-white bg-[#042e41] rounded-lg hover:bg-[#042e41]/90 transition-colors shadow-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeSelect;
export { EmployeeSelect };

