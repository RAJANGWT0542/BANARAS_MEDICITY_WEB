import React, { useEffect, useState, useMemo } from 'react';
import Select from 'react-select';
import { useAuth } from '../../hook/AuthContext';
import { allBranches } from '../../Api/hrms';

/**
 * Reusable BranchSelect Component
 * Automatically fetches branches for the current company and auto-selects if a single branch is returned.
 *
 * @param {string|number|array} value - Selected branch ID(s)
 * @param {function} onChange - (branchId, branchName, rawBranch) or (branchIdsString, branchNamesString, selectedArray, idsArray)
 * @param {function} onSelect - ({ branchId, branchName, branch }) or multi equivalent
 * @param {number|string} companyId - Company ID override (defaults to logged-in user)
 * @param {boolean} autoSelectSingle - Auto-selects if only 1 branch exists (default true)
 * @param {boolean} isMulti - Multi-select mode (default false)
 * @param {boolean} isClearable - Default true
 * @param {boolean} isSearchable - Default true
 * @param {string} placeholder - Placeholder text
 * @param {boolean} disabled - Whether the input is disabled
 * @param {string} className - Additional CSS class
 */
const BranchSelect = ({
  value,
  onChange,
  onSelect,
  companyId: propCompanyId,
  autoSelectSingle = true,
  isMulti = false,
  isClearable = true,
  isSearchable = true,
  placeholder = 'Select Branch...',
  disabled = false,
  className = '',
}) => {
  const { user } = useAuth();
  const companyId = propCompanyId || user?.CompanyId;
  const userBranchId = user?.BranchId;

  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!companyId) return;

    let isMounted = true;
    setLoading(true);

    allBranches({ companyId: Number(companyId) })
      .then((res) => {
        if (!isMounted) return;
        const list = res?.data ?? res?.Data ?? (Array.isArray(res) ? res : []);
        const branchArray = Array.isArray(list) ? list : [];
        setBranches(branchArray);

        // Auto-select single branch if only 1 branch is present
        if (autoSelectSingle && branchArray.length === 1) {
          const singleBranch = branchArray[0];
          const singleBranchId = String(
            singleBranch.BranchId ?? singleBranch.branchId ?? ''
          );
          const singleBranchName =
            singleBranch.BranchName || singleBranch.branchName || `Branch ${singleBranchId}`;

          if (isMulti) {
            if (typeof onChange === 'function') {
              onChange(singleBranchId, singleBranchName, [singleBranch], [singleBranchId]);
            }
            if (typeof onSelect === 'function') {
              onSelect({
                branchIds: singleBranchId,
                branchNames: singleBranchName,
                selectedArray: [singleBranch],
                idsArray: [singleBranchId],
              });
            }
          } else {
            if (typeof onChange === 'function') {
              onChange(singleBranchId, singleBranchName, singleBranch);
            }
            if (typeof onSelect === 'function') {
              onSelect({
                branchId: singleBranchId,
                branchName: singleBranchName,
                branch: singleBranch,
              });
            }
          }
        }
      })
      .catch((err) => {
        console.error('BranchSelect Error fetching branches:', err);
        if (isMounted) setBranches([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [companyId, autoSelectSingle, isMulti]);

  const branchOptions = useMemo(() => {
    if (!Array.isArray(branches)) return [];
    return branches.map((b) => {
      const id = String(b.BranchId ?? b.branchId);
      const name = b.BranchName || b.branchName || `Branch ${id}`;
      const shortName = b.BranchShortName || b.branchShortName || '';
      return {
        value: id,
        label: shortName ? `${name} (${shortName})` : name,
        name,
        shortName,
        raw: b,
      };
    });
  }, [branches]);

  const selectedValue = useMemo(() => {
    if (value === null || value === undefined || value === '') {
      return isMulti ? [] : null;
    }

    let targetIds = [];
    if (Array.isArray(value)) {
      targetIds = value.map((v) =>
        typeof v === 'object' && v !== null
          ? String(v.value ?? v.BranchId ?? v.branchId ?? '')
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
      return branchOptions.filter((opt) => targetIds.includes(opt.value));
    }
    return branchOptions.find((opt) => targetIds.includes(opt.value)) || null;
  }, [value, branchOptions, isMulti]);

  const handleChange = (selected) => {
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
          branchIds: idsString,
          branchNames: namesString,
          selectedArray,
          idsArray,
        });
      }
    } else {
      const id = selected ? selected.value : null;
      const name = selected ? selected.name || selected.label : '';
      const raw = selected ? selected.raw : null;

      if (typeof onChange === 'function') {
        onChange(id, name, raw);
      }
      if (typeof onSelect === 'function') {
        onSelect({
          branchId: id,
          branchName: name,
          branch: raw,
        });
      }
    }
  };

  const customStyles = useMemo(
    () => ({
      control: (base, state) => ({
        ...base,
        minHeight: '40px',
        borderRadius: '0.5rem',
        borderColor: state.isFocused ? '#6366f1' : '#d1d5db',
        boxShadow: state.isFocused ? '0 0 0 2px rgba(99, 102, 241, 0.2)' : 'none',
        backgroundColor: disabled ? '#f3f4f6' : '#ffffff',
        fontSize: '0.875rem',
        cursor: disabled ? 'not-allowed' : 'pointer',
        '&:hover': {
          borderColor: state.isFocused ? '#6366f1' : '#9ca3af',
        },
      }),
      valueContainer: (base) => ({
        ...base,
        padding: '2px 8px',
        gap: '4px',
      }),
      multiValue: (base) => ({
        ...base,
        backgroundColor: '#f0fdf4',
        borderRadius: '0.375rem',
        border: '1px solid #bbf7d0',
      }),
      multiValueLabel: (base) => ({
        ...base,
        color: '#166534',
        fontSize: '0.8125rem',
        fontWeight: '500',
        padding: '1px 6px',
      }),
      multiValueRemove: (base) => ({
        ...base,
        color: '#22c55e',
        borderRadius: '0 0.375rem 0.375rem 0',
        ':hover': {
          backgroundColor: '#dcfce7',
          color: '#15803d',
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
        color: '#6b7280',
        padding: '6px',
      }),
      clearIndicator: (base) => ({
        ...base,
        color: '#9ca3af',
        padding: '6px',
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

  return (
    <div className={`w-full ${className}`}>
      <Select
        isMulti={isMulti}
        options={branchOptions}
        value={selectedValue}
        onChange={handleChange}
        isClearable={isClearable}
        isSearchable={isSearchable}
        isDisabled={disabled || loading}
        isLoading={loading}
        placeholder={loading ? 'Loading branches...' : placeholder}
        noOptionsMessage={() => (loading ? 'Loading...' : 'No branches found')}
        styles={customStyles}
        menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
      />
    </div>
  );
};

export default BranchSelect;
export { BranchSelect };

