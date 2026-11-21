import { useEffect, useState, useMemo, useRef } from 'react';
import Select, { components } from 'react-select';
import { useAuth } from '../../hook/AuthContext';
import { allDepartments, getDepartmentByEmployeeIdApi } from '../../Api/hrms';

/**
 * Custom Option with Checkbox for Department selection
 */
const CustomOption = (props) => {
  return (
    <components.Option {...props}>
      <div className="flex items-center gap-2.5 py-0.5 cursor-pointer">
        <input
          type="checkbox"
          checked={props.isSelected}
          onChange={() => null}
          className="w-4 h-4 rounded border-gray-300 pointer-events-none accent-[#042e41]"
        />
        <span
          className={`text-sm ${
            props.isSelected ? 'font-medium text-[#042e41]' : 'text-gray-700'
          }`}
        >
          {props.label}
        </span>
      </div>
    </components.Option>
  );
};

/**
 * Custom ValueContainer:
 * Shows selected departments in a single row, hides overflow if it exceeds,
 * and displays the total selected count badge (e.g. "3 Selected").
 */
const CustomValueContainer = ({ children, ...props }) => {
  const selected = props.getValue();
  const count = selected ? selected.length : 0;

  if (!props.isMulti || count === 0) {
    return (
      <components.ValueContainer {...props}>
        {children}
      </components.ValueContainer>
    );
  }

  const [values, input] = Array.isArray(children) ? children : [children, null];

  // If only 1 department is selected, display that single tag normally
  if (count === 1) {
    return (
      <components.ValueContainer {...props}>
        <div className="flex items-center overflow-hidden whitespace-nowrap max-w-full">
          {values}
        </div>
        {input}
      </components.ValueContainer>
    );
  }

  // If multiple departments are selected (overflow row):
  // Show in a single row with overflow hidden and prominent total selected count!
  const isAll =
    props.selectProps?.totalCount &&
    count === props.selectProps.totalCount;

  return (
    <components.ValueContainer {...props}>
      <div
        className="flex items-center gap-1.5 overflow-hidden whitespace-nowrap max-w-full select-none"
        title={selected.map((s) => s.label).join(', ')}
      >
        <span className="px-2 py-0.5 text-xs font-semibold rounded-md bg-[#042e41]/10 text-[#042e41] border border-[#042e41]/20 shrink-0">
          {isAll ? `All Selected (${count})` : `${count} Selected`}
        </span>
        <span className="text-xs text-gray-500 truncate">
          {selected.map((s) => s.label).join(', ')}
        </span>
      </div>
      {input}
    </components.ValueContainer>
  );
};

/**
 * Custom MenuList with sticky "Select All" Header
 */
const CustomMenuList = (props) => {
  const { onToggleSelectAll, isAllSelected, totalCount, selectedCount, isMulti } =
    props.selectProps || {};

  return (
    <components.MenuList {...props}>
      {isMulti && totalCount > 0 && (
        <div
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (typeof onToggleSelectAll === 'function') {
              onToggleSelectAll();
            }
          }}
          className="flex items-center justify-between px-3 py-2 border-b border-gray-200 bg-gray-50 hover:bg-[#042e41]/5 cursor-pointer transition-colors select-none"
        >
          <div className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={Boolean(isAllSelected)}
              onChange={() => null}
              className="w-4 h-4 rounded border-gray-300 pointer-events-none accent-[#042e41]"
            />
            <span className="text-xs font-semibold text-[#042e41]">
              {isAllSelected ? 'Deselect All' : 'Select All Departments'}
            </span>
          </div>
          <span className="text-[11px] font-medium text-[#042e41]">
            {selectedCount} of {totalCount} selected
          </span>
        </div>
      )}
      {props.children}
    </components.MenuList>
  );
};

/**
 * Reusable DepartmentSelect Component
 * Supports Multi-Select with Checkboxes, "Select All", and clean single-row overflow counter.
 *
 * @param {string|number|array} value - Selected department ID(s), e.g. "1,2", [1, 2], or single 1
 * @param {function} onChange - (departmentIds, departmentNames, selectedArray, idsArray)
 * @param {function} onSelect - ({ departmentIds, departmentNames, selectedArray, idsArray })
 * @param {number|string} branchId - Optional branch filter
 * @param {number|string} companyId - Optional company ID override
 * @param {string} roleName - Optional role name override (defaults to user?.RoleName)
 * @param {boolean} isMulti - Defaults to true (multi-select)
 * @param {boolean} isClearable - Defaults to true
 * @param {boolean} isSearchable - Defaults to true
 * @param {string} placeholder - Placeholder text
 * @param {boolean} disabled - Whether the input is disabled
 * @param {string} className - Additional CSS class for the container
 */
const DepartmentSelect = ({
  value,
  onChange,
  onSelect,
  branchId: propBranchId,
  companyId: propCompanyId,
  roleName: propRoleName,
  departments: propDepartments,
  autoSelectAll = true,
  isMulti = true,
  isClearable = true,
  isSearchable = true,
  placeholder = 'Select Department(s)...',
  disabled = false,
  className = '',
  menuPortalZIndex = 9999999,
}) => {
  const { user, selectedBranchIds } = useAuth();
  const companyId = propCompanyId || user?.CompanyId;
  // If branchId is explicitly passed, respect it and fallback to user?.BranchId or user?.branchId or selectedBranchIds
  const branchId =
    propBranchId !== undefined && propBranchId !== null && propBranchId !== ''
      ? propBranchId
      : user?.BranchId || user?.branchId || selectedBranchIds || '';
  const roleName = propRoleName || user?.RoleName;
  const isSuperAdmin = String(roleName || '').trim().toLowerCase() === 'super admin';

  const [internalDepartments, setInternalDepartments] = useState([]);
  const departments = propDepartments !== undefined ? propDepartments : internalDepartments;
  const [loading, setLoading] = useState(false);
  const autoSelectedBranchRef = useRef(null);

  // Reset autoSelectedBranchRef if branch is cleared
  useEffect(() => {
    if (!branchId) {
      autoSelectedBranchRef.current = null;
    }
  }, [branchId]);

  useEffect(() => {
    if (propDepartments !== undefined) return;
    if (!companyId && !user?.EmployeeId) {
      setInternalDepartments([]);
      return;
    }

    let isMounted = true;
    setLoading(true);

    const isSingleBranch = branchId && !String(branchId).includes(',');
    const fetchPromise = isSingleBranch
      ? allDepartments(Number(companyId), branchId)
      : user?.EmployeeId
        ? getDepartmentByEmployeeIdApi(user.EmployeeId)
        : allDepartments(Number(companyId), branchId);

    fetchPromise
      .then((res) => {
        if (!isMounted) return;
        const list = res?.data ?? res?.Data ?? (Array.isArray(res) ? res : []);
        const rawList = Array.isArray(list)
          ? list
          : Array.isArray(list?.departments)
            ? list.departments
            : [];
        setInternalDepartments(rawList);
      })
      .catch((err) => {
        console.error('DepartmentSelect Error fetching departments:', err);
        if (isMounted) setInternalDepartments([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [companyId, branchId, propDepartments, user?.EmployeeId]);

  // Transform departments into react-select options
  const departmentOptions = useMemo(() => {
    if (!Array.isArray(departments)) return [];
    return departments.map((d) => {
      const id = String(d.DepartmentId ?? d.departmentId);
      const name = d.DepartmentName || d.departmentName || `Department ${id}`;
      return {
        value: id,
        label: name,
        raw: d,
      };
    });
  }, [departments]);

  // If user is Super Admin, select all departments by default; otherwise leave empty by default.
  // User can still freely select and deselect.
  useEffect(() => {
    if (!autoSelectAll || !isSuperAdmin || !isMulti || departmentOptions.length === 0 || !branchId) {
      return;
    }

    // Only auto-select once per branchId unless branch changed
    if (autoSelectedBranchRef.current === branchId) {
      return;
    }

    const hasValue =
      value !== null &&
      value !== undefined &&
      value !== '' &&
      (!Array.isArray(value) || value.length > 0);

    if (!hasValue) {
      autoSelectedBranchRef.current = branchId;
      const idsArray = departmentOptions.map((opt) => opt.value);
      const namesArray = departmentOptions.map((opt) => opt.label);
      const idsString = idsArray.join(',');
      const namesString = namesArray.join(', ');

      if (typeof onChange === 'function') {
        onChange(idsString, namesString, departmentOptions, idsArray);
      }
      if (typeof onSelect === 'function') {
        onSelect({
          departmentIds: idsString,
          departmentNames: namesString,
          selectedArray: departmentOptions,
          idsArray,
        });
      }
    } else {
      // If a non-empty value was already provided from parent, record branchId as handled
      autoSelectedBranchRef.current = branchId;
    }
  }, [departmentOptions, branchId, isSuperAdmin, isMulti, value, onChange, onSelect]);

  // Determine current selected option(s)
  const selectedValue = useMemo(() => {
    if (value === null || value === undefined || value === '') {
      return isMulti ? [] : null;
    }

    let targetIds = [];
    if (Array.isArray(value)) {
      targetIds = value.map((v) =>
        typeof v === 'object' && v !== null
          ? String(v.value ?? v.DepartmentId ?? v.departmentId ?? '')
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
      return departmentOptions.filter((opt) => targetIds.includes(opt.value));
    }
    return departmentOptions.find((opt) => targetIds.includes(opt.value)) || null;
  }, [value, departmentOptions, isMulti]);

  const isAllSelected = useMemo(() => {
    if (!isMulti || departmentOptions.length === 0) return false;
    return (
      Array.isArray(selectedValue) &&
      selectedValue.length === departmentOptions.length
    );
  }, [isMulti, selectedValue, departmentOptions]);

  const handleChange = (selected) => {
    if (isMulti) {
      const selectedArray = Array.isArray(selected) ? selected : selected ? [selected] : [];
      const idsArray = selectedArray.map((opt) => opt.value);
      const namesArray = selectedArray.map((opt) => opt.label);
      const idsString = idsArray.join(',');
      const namesString = namesArray.join(', ');

      if (typeof onChange === 'function') {
        onChange(idsString, namesString, selectedArray, idsArray);
      }
      if (typeof onSelect === 'function') {
        onSelect({
          departmentIds: idsString,
          departmentNames: namesString,
          selectedArray,
          idsArray,
        });
      }
    } else {
      const id = selected ? selected.value : null;
      const name = selected ? selected.label : '';
      const raw = selected ? selected.raw : null;

      if (typeof onChange === 'function') {
        onChange(id, name, raw);
      }
      if (typeof onSelect === 'function') {
        onSelect({
          departmentId: id,
          departmentName: name,
          department: raw,
        });
      }
    }
  };

  // Toggle Select All Handler
  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      handleChange([]);
    } else {
      handleChange(departmentOptions);
    }
  };

  const customStyles = useMemo(
    () => ({
      control: (base, state) => ({
        ...base,
        height: '40px',
        minHeight: '40px',
        maxHeight: '40px',
        borderRadius: '0.5rem',
        borderColor: state.isFocused ? '#042e41' : '#d1d5db',
        boxShadow: state.isFocused ? '0 0 0 2px rgba(4, 46, 65, 0.15)' : 'none',
        backgroundColor: disabled || !branchId ? '#f3f4f6' : '#ffffff',
        fontSize: '0.875rem',
        overflow: 'hidden',
        cursor: disabled || !branchId ? 'not-allowed' : 'pointer',
        '&:hover': {
          borderColor: state.isFocused ? '#042e41' : '#9ca3af',
        },
      }),
      valueContainer: (base) => ({
        ...base,
        height: '38px',
        maxHeight: '38px',
        padding: '0 8px',
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        overflow: 'hidden',
        alignItems: 'center',
        gap: '4px',
      }),
      multiValue: (base) => ({
        ...base,
        backgroundColor: 'rgba(4, 46, 65, 0.08)',
        borderRadius: '0.375rem',
        border: '1px solid rgba(4, 46, 65, 0.18)',
        maxWidth: '160px',
        flexShrink: 0,
        margin: 0,
      }),
      multiValueLabel: (base) => ({
        ...base,
        color: '#042e41',
        fontSize: '0.8125rem',
        fontWeight: '500',
        padding: '1px 6px',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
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
        whiteSpace: 'nowrap',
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
      menuPortal: (base) => ({
        ...base,
        zIndex: menuPortalZIndex,
        pointerEvents: 'auto',
      }),
      menu: (base) => ({
        ...base,
        borderRadius: '0.5rem',
        boxShadow:
          '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.05)',
        border: '1px solid #e5e7eb',
        zIndex: menuPortalZIndex,
      }),
    }),
    [disabled, branchId, menuPortalZIndex]
  );

  return (
    <div className={`w-full ${className}`}>
      <Select
        isMulti={isMulti}
        options={departmentOptions}
        value={selectedValue}
        onChange={handleChange}
        isClearable={isClearable}
        isSearchable={isSearchable}
        isDisabled={
          disabled ||
          (!branchId && propDepartments === undefined && !user?.EmployeeId && !companyId) ||
          loading
        }
        isLoading={loading}
        placeholder={
          !branchId && propDepartments === undefined && !user?.EmployeeId && !companyId
            ? 'Select branch first...'
            : loading
            ? 'Loading departments...'
            : placeholder
        }
        noOptionsMessage={() =>
          !branchId && propDepartments === undefined && !user?.EmployeeId && !companyId
            ? 'Please select a branch first'
            : loading
            ? 'Loading...'
            : 'No departments found'
        }
        styles={customStyles}
        components={{
          Option: CustomOption,
          MenuList: CustomMenuList,
          ValueContainer: CustomValueContainer,
        }}
        selectProps={{
          onToggleSelectAll: handleToggleSelectAll,
          isAllSelected,
          totalCount: departmentOptions.length,
          selectedCount: Array.isArray(selectedValue) ? selectedValue.length : 0,
          isMulti,
        }}
        menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
        menuPosition="fixed"
        menuPlacement="auto"
        closeMenuOnSelect={!isMulti}
        hideSelectedOptions={false}
      />

      {/* Below Inputbox: "X of Y selected" with color #042e41 and Select All link */}
      {isMulti && departmentOptions.length > 0 && (
        <div className="flex items-center justify-between mt-1 px-1 text-xs">
          <span className="text-[#042e41] font-medium">
            {Array.isArray(selectedValue) && selectedValue.length > 0
              ? `${selectedValue.length} of ${departmentOptions.length} selected`
              : `0 of ${departmentOptions.length} selected`}
          </span>
          <button
            type="button"
            onClick={handleToggleSelectAll}
            disabled={disabled || !branchId || loading}
            className="text-xs font-semibold text-[#042e41] hover:underline cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAllSelected ? 'Deselect All' : 'Select All'}
          </button>
        </div>
      )}
    </div>
  );
};

export default DepartmentSelect;
export { DepartmentSelect };
