import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDepartmentByEmployeeIdApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import { FiSearch, FiCheck, FiBriefcase, FiX, FiRefreshCw, FiAlertCircle } from 'react-icons/fi';

const normalizeSelectedArray = (deptsArr, singleDept) => {
  if (Array.isArray(deptsArr) && deptsArr.length > 0) {
    return deptsArr;
  }
  if (singleDept?.isMulti && Array.isArray(singleDept.departments)) {
    return singleDept.departments;
  }
  if (singleDept && singleDept.DepartmentId != null) {
    return [singleDept];
  }
  return [];
};

/**
 * DepartmentListByEmployee Component
 * Fetches and displays departments assigned to an employee using getDepartmentByEmployeeIdApi
 * Supports single-select (default) and a toggle switch for multi-select checkboxes.
 *
 * @param {Function} onSelect - Callback in single-select mode: (departmentObj | null) => void
 * @param {Function} onMultiSelect - Callback in multi-select mode: (departmentObj[]) => void
 * @param {Function} onClose - Optional callback to close modal
 * @param {Object|null} selectedDepartment - Currently selected department object
 * @param {Array} selectedDepartments - Currently selected department objects array
 * @param {boolean} [isMultiMode] - Optional controlled multi-select mode flag
 * @param {Function} [onToggleMultiMode] - Optional callback when toggling multi-select switch
 * @param {number|string} [employeeId] - Optional explicit employeeId (defaults to logged-in user.EmployeeId)
 * @param {string} [placeholder] - Search input placeholder
 * @param {string} [className] - Additional wrapper CSS class
 * @param {boolean} [showAllOption=true] - Whether to show the "All Departments" option at top
 */
function DepartmentListByEmployee({
  onSelect,
  onMultiSelect,
  onClose,
  selectedDepartment = null,
  selectedDepartments = [],
  isMultiMode: controlledMultiMode,
  onToggleMultiMode,
  employeeId = null,
  placeholder = 'Search department by name, code or short name...',
  className = '',
  showAllOption = true,
}) {
  const { user } = useAuth();
  const effectiveEmployeeId = employeeId || user?.EmployeeId || user?.employeeId;

  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(Boolean(effectiveEmployeeId));
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [internalMultiMode, setInternalMultiMode] = useState(false);

  const isMultiMode =
    typeof controlledMultiMode === 'boolean' ? controlledMultiMode : internalMultiMode;

  const baseSelected = useMemo(
    () => normalizeSelectedArray(selectedDepartments, selectedDepartment),
    [selectedDepartments, selectedDepartment]
  );

  const [draftOverride, setDraftOverride] = useState(null);
  const draftSelected = draftOverride ?? baseSelected;

  const runFetch = useCallback(
    async (isActiveCheck = () => true) => {
      if (!effectiveEmployeeId) {
        if (!isActiveCheck()) return;
        setError('Employee information is not available.');
        setDepartments([]);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const response = await getDepartmentByEmployeeIdApi(effectiveEmployeeId);
        if (!isActiveCheck()) return;
        console.log('GetDepartmentsByEmployeeId response:', response);

        if (response?.status === 1 || response?.status === '1') {
          const list = Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response?.data?.departments)
            ? response.data.departments
            : [];
          setDepartments(list);
        } else {
          setError(response?.message || 'Failed to fetch departments.');
          setDepartments([]);
        }
      } catch (err) {
        if (!isActiveCheck()) return;
        console.error('GetDepartmentByEmployeeId error:', err);
        setError(
          err?.response?.data?.message ||
            err?.message ||
            'Failed to load employee departments.'
        );
        setDepartments([]);
      } finally {
        if (isActiveCheck()) setIsLoading(false);
      }
    },
    [effectiveEmployeeId]
  );

  const loadDepartments = useCallback(() => runFetch(), [runFetch]);

  useEffect(() => {
    if (!effectiveEmployeeId) return;
    let active = true;
    Promise.resolve().then(() => {
      if (active) runFetch(() => active);
    });
    return () => {
      active = false;
    };
  }, [effectiveEmployeeId, runFetch]);

  const filteredDepartments = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return departments;

    return departments.filter((dept) => {
      const name = String(dept?.DepartmentName || '').toLowerCase();
      const code = String(dept?.DepartmentCode || '').toLowerCase();
      const shortName = String(dept?.DepartmentShortName || '').toLowerCase();
      const desc = String(dept?.Description || '').toLowerCase();
      return (
        name.includes(q) ||
        code.includes(q) ||
        shortName.includes(q) ||
        desc.includes(q)
      );
    });
  }, [departments, search]);

  const selectedIdSet = useMemo(
    () => new Set(draftSelected.map((d) => String(d?.DepartmentId))),
    [draftSelected]
  );

  const allVisibleSelected =
    filteredDepartments.length > 0 &&
    filteredDepartments.every((dept) => selectedIdSet.has(String(dept?.DepartmentId)));

  const handleToggleSwitch = () => {
    const nextMode = !isMultiMode;
    if (typeof onToggleMultiMode === 'function') {
      onToggleMultiMode(nextMode);
    } else {
      setInternalMultiMode(nextMode);
    }

    // When switching back to single-select with multiple checked, keep at most the first item
    if (!nextMode && draftSelected.length > 1) {
      const single = draftSelected[0];
      setDraftOverride([single]);
      if (typeof onSelect === 'function') {
        onSelect(single);
      }
    }
  };

  const handleSingleSelect = (dept) => {
    setDraftOverride(null);
    if (typeof onSelect === 'function') {
      onSelect(dept);
    }
  };

  const handleToggleCheckbox = (dept) => {
    const idStr = String(dept?.DepartmentId);
    setDraftOverride((prev) => {
      const current = prev ?? baseSelected;
      const exists = current.some((d) => String(d?.DepartmentId) === idStr);
      if (exists) {
        return current.filter((d) => String(d?.DepartmentId) !== idStr);
      }
      return [...current, dept];
    });
  };

  const handleToggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(filteredDepartments.map((d) => String(d?.DepartmentId)));
      setDraftOverride((prev) =>
        (prev ?? baseSelected).filter((d) => !visibleSet.has(String(d?.DepartmentId)))
      );
    } else {
      setDraftOverride((prev) => {
        const current = prev ?? baseSelected;
        const existingSet = new Set(current.map((d) => String(d?.DepartmentId)));
        const additions = filteredDepartments.filter(
          (d) => !existingSet.has(String(d?.DepartmentId))
        );
        return [...current, ...additions];
      });
    }
  };

  const handleApplyMultiSelect = () => {
    if (typeof onMultiSelect === 'function') {
      onMultiSelect(draftSelected);
    } else if (typeof onSelect === 'function') {
      if (draftSelected.length === 0) {
        onSelect(null);
      } else if (draftSelected.length === 1) {
        onSelect(draftSelected[0]);
      } else {
        onSelect({
          DepartmentId: draftSelected.map((d) => d.DepartmentId).join(','),
          DepartmentName: draftSelected.map((d) => d.DepartmentName).join(', '),
          DepartmentShortName: `${draftSelected.length} Depts`,
          isMulti: true,
          departments: draftSelected,
        });
      }
    }
  };

  return (
    <div className={`w-full flex flex-col gap-3 ${className}`}>
      {/* Search Input, Multi-Select Switch & Refresh */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={placeholder}
            className="w-full h-10 pl-10 pr-9 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#042E41] focus:bg-white transition"
            autoFocus
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
              title="Clear search"
            >
              <FiX size={15} />
            </button>
          )}
        </div>

        {/* Toggle Switch: Single Select (Default) vs Multi-Select Checkboxes */}
        <div className="flex items-center gap-2.5 h-10 px-3 bg-slate-50 border border-slate-200 rounded-lg">
          <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">
            Multiple Select
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={isMultiMode}
            onClick={handleToggleSwitch}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              isMultiMode ? 'bg-[#042E41]' : 'bg-slate-300'
            }`}
            title={
              isMultiMode
                ? 'Multi-select checkboxes enabled (Click to switch to Single toggle)'
                : 'Single select active (Click to enable Multiple checkboxes)'
            }
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                isMultiMode ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={loadDepartments}
          disabled={isLoading}
          className="h-10 px-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-medium flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
          title="Reload departments"
        >
          <FiRefreshCw className={isLoading ? 'animate-spin' : ''} size={14} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Counter summary */}
      {!isLoading && !error && departments.length > 0 && (
        <div className="flex items-center justify-between text-xs text-gray-500 px-1 gap-2 flex-wrap">
          <span>
            {search
              ? `Found ${filteredDepartments.length} of ${departments.length} departments`
              : `Total Assigned Departments: ${departments.length}`}
          </span>
          <span className="text-[#042E41] font-semibold">
            {isMultiMode
              ? draftSelected.length > 0
                ? `${draftSelected.length} selected (${draftSelected
                    .map((d) => d.DepartmentShortName || d.DepartmentName)
                    .join(', ')})`
                : 'All Departments (No filter)'
              : selectedDepartment?.DepartmentName
              ? `Active: ${selectedDepartment.DepartmentName}`
              : 'Active: All Departments'}
          </span>
        </div>
      )}

      {/* Departments List Container */}
      <div className="w-full max-h-[55vh] overflow-y-auto border border-gray-200 rounded-xl divide-y divide-gray-100 bg-white shadow-sm">
        {/* Select All / All Departments Header Option */}
        {isMultiMode ? (
          filteredDepartments.length > 0 && (
            <label className="w-full text-left px-4 py-3 text-sm font-medium transition flex items-center justify-between bg-slate-50/80 hover:bg-sky-50/70 cursor-pointer">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={handleToggleSelectAllVisible}
                  className="w-4 h-4 rounded border-gray-300 text-[#042E41] focus:ring-[#042E41] cursor-pointer accent-[#042E41]"
                />
                <div>
                  <p className="font-semibold text-[#042E41] text-sm">
                    {allVisibleSelected ? 'Deselect All Departments' : 'Select All Departments'}
                  </p>
                  <p className="text-xs text-gray-400">
                    Toggle selection across all {filteredDepartments.length} visible departments
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#042E41] bg-sky-100 px-2 py-0.5 rounded-full">
                {draftSelected.length} / {departments.length}
              </span>
            </label>
          )
        ) : (
          showAllOption && (
            <button
              type="button"
              onClick={() => handleSingleSelect(null)}
              className={`w-full text-left px-4 py-3 text-sm font-medium transition flex items-center justify-between hover:bg-sky-50/70 cursor-pointer ${
                !selectedDepartment
                  ? 'bg-sky-50 text-[#042E41] font-bold border-l-4 border-l-[#042E41]'
                  : 'text-gray-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center text-sm font-bold shadow-xs">
                  🏢
                </span>
                <div>
                  <p className="font-semibold text-gray-800 text-sm">All Departments</p>
                  <p className="text-xs text-gray-400">
                    View records across all departments
                  </p>
                </div>
              </div>
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors ${
                  !selectedDepartment ? 'bg-[#042E41]' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                    !selectedDepartment ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>
          )
        )}

        {/* Loading Spinner */}
        {isLoading && (
          <div className="py-12 text-center text-gray-500 text-sm">
            <div className="inline-block w-6 h-6 border-2 border-gray-200 border-t-[#042E41] rounded-full animate-spin mb-2" />
            <p>Loading departments...</p>
          </div>
        )}

        {/* Error Alert */}
        {!isLoading && error && (
          <div className="p-4 m-3 text-sm text-red-700 bg-red-50 rounded-lg flex items-start gap-2 border border-red-200">
            <FiAlertCircle className="text-red-500 shrink-0 mt-0.5" size={16} />
            <div className="flex-1">
              <p className="font-semibold">Unable to load departments</p>
              <p className="text-xs text-red-600 mt-0.5">{error}</p>
              <button
                type="button"
                onClick={loadDepartments}
                className="mt-2 text-xs font-semibold text-red-800 underline hover:text-red-950 cursor-pointer"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && filteredDepartments.length === 0 && (
          <div className="py-12 text-center text-gray-400 text-sm">
            <FiBriefcase className="mx-auto text-3xl text-gray-300 mb-2" />
            <p className="text-gray-600 font-medium">No departments found</p>
            {search ? (
              <p className="text-xs text-gray-400 mt-1">
                No department matched &ldquo;{search}&rdquo;. Try another term.
              </p>
            ) : (
              <p className="text-xs text-gray-400 mt-1">
                No departments are assigned to this employee.
              </p>
            )}
          </div>
        )}

        {/* Department List Items */}
        {!isLoading &&
          !error &&
          filteredDepartments.map((dept) => {
            const deptIdStr = String(dept?.DepartmentId);
            const isChecked = selectedIdSet.has(deptIdStr);
            const isSingleSelected =
              !selectedDepartment?.isMulti &&
              selectedDepartment?.DepartmentId != null &&
              String(selectedDepartment.DepartmentId) === deptIdStr;
            const isRowActive = isMultiMode ? isChecked : isSingleSelected;

            const rowContent = (
              <>
                <div className="flex items-center gap-3 min-w-0">
                  {isMultiMode && (
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleToggleCheckbox(dept)}
                      className="w-4 h-4 shrink-0 rounded border-gray-300 text-[#042E41] focus:ring-[#042E41] cursor-pointer accent-[#042E41]"
                    />
                  )}
                  <span className="w-9 h-9 shrink-0 rounded-full bg-blue-50 text-[#042E41] flex items-center justify-center text-sm font-bold shadow-xs">
                    <FiBriefcase />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-800 text-sm truncate">
                        {dept.DepartmentName}
                      </p>
                      {dept.DepartmentShortName && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-gray-100 text-gray-600 border border-gray-200">
                          {dept.DepartmentShortName}
                        </span>
                      )}
                      {dept.IsActive === false && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-red-100 text-red-700">
                          Inactive
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5 flex-wrap">
                      {dept.DepartmentCode && (
                        <span>
                          Code:{' '}
                          <strong className="text-gray-600 font-medium">
                            {dept.DepartmentCode}
                          </strong>
                        </span>
                      )}
                      {dept.Description && (
                        <>
                          <span>•</span>
                          <span className="truncate max-w-[250px] sm:max-w-[400px]">
                            {dept.Description}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                {isMultiMode ? (
                  isChecked && (
                    <span className="w-6 h-6 shrink-0 rounded-full bg-[#042E41] text-white flex items-center justify-center text-xs shadow-xs ml-2">
                      <FiCheck />
                    </span>
                  )
                ) : (
                  <span
                    className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors ml-2 ${
                      isSingleSelected ? 'bg-[#042E41]' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                        isSingleSelected ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </span>
                )}
              </>
            );

            const rowClasses = `w-full text-left px-4 py-3 text-sm transition flex items-center justify-between hover:bg-sky-50/70 cursor-pointer ${
              isRowActive
                ? 'bg-sky-50 text-[#042E41] font-bold border-l-4 border-l-[#042E41]'
                : 'text-gray-700'
            }`;

            return isMultiMode ? (
              <label key={dept.DepartmentId} className={rowClasses}>
                {rowContent}
              </label>
            ) : (
              <button
                key={dept.DepartmentId}
                type="button"
                onClick={() => handleSingleSelect(isSingleSelected ? null : dept)}
                className={rowClasses}
              >
                {rowContent}
              </button>
            );
          })}
      </div>

      {/* Footer Actions in Multi-Select Mode */}
      {isMultiMode && (
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-gray-200">
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <span className="font-semibold text-[#042E41]">
              {draftSelected.length === 0
                ? 'All Departments selected'
                : `${draftSelected.length} department${draftSelected.length > 1 ? 's' : ''} selected`}
            </span>
            {draftSelected.length > 0 && (
              <button
                type="button"
                onClick={() => setDraftOverride([])}
                className="text-rose-600 hover:underline font-medium cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {typeof onClose === 'function' && (
              <button
                type="button"
                onClick={onClose}
                className="cancelButton px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
            )}
            <button
              type="button"
              onClick={handleApplyMultiSelect}
              className="addButton px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <FiCheck size={14} />
              <span>
                {draftSelected.length > 0
                  ? `Apply (${draftSelected.length})`
                  : 'Apply All Departments'}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DepartmentListByEmployee;
