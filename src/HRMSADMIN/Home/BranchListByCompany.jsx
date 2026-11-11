import { useMemo, useState } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import { FiSearch, FiCheck, FiMapPin, FiX, FiRefreshCw } from 'react-icons/fi';

const getBranchId = (b) => b?.BranchId ?? b?.branchId;
const getBranchName = (b) => b?.BranchName || b?.branchName || `Branch ${getBranchId(b)}`;
const getBranchShort = (b) => b?.BranchShortName || b?.branchShortName || '';

/**
 * BranchListByCompany Component
 * Multi-select branch picker modal body used in TopNav on /new-admin-dashboard.
 *
 * @param {Array} selectedBranches - Currently selected branch objects
 * @param {Function} onApply - Callback receiving the chosen branch array
 * @param {Function} onClose - Optional callback to close the modal
 */
function BranchListByCompany({
  selectedBranches = [],
  onApply,
  onClose,
}) {
  const {
    user,
    allBranchesList = [],
    loadingBranches,
    fetchCompanyBranches,
  } = useAuth();

  const [search, setSearch] = useState('');
  const [draftOverride, setDraftOverride] = useState(null);

  const baseSelected = useMemo(
    () => (Array.isArray(selectedBranches) ? selectedBranches : []),
    [selectedBranches]
  );

  const draftSelected = draftOverride ?? baseSelected;

  const filteredBranches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allBranchesList;

    return allBranchesList.filter((branch) => {
      const name = String(getBranchName(branch)).toLowerCase();
      const shortName = String(getBranchShort(branch)).toLowerCase();
      const city = String(branch?.City || branch?.Address || '').toLowerCase();
      return name.includes(q) || shortName.includes(q) || city.includes(q);
    });
  }, [allBranchesList, search]);

  const selectedIdSet = useMemo(
    () => new Set(draftSelected.map((b) => String(getBranchId(b)))),
    [draftSelected]
  );

  const allVisibleSelected =
    filteredBranches.length > 0 &&
    filteredBranches.every((b) => selectedIdSet.has(String(getBranchId(b))));

  const handleToggleBranch = (branch) => {
    const idStr = String(getBranchId(branch));
    setDraftOverride((prev) => {
      const current = prev ?? baseSelected;
      const exists = current.some((b) => String(getBranchId(b)) === idStr);
      if (exists) {
        return current.filter((b) => String(getBranchId(b)) !== idStr);
      }
      return [...current, branch];
    });
  };

  const handleToggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(filteredBranches.map((b) => String(getBranchId(b))));
      setDraftOverride((prev) =>
        (prev ?? baseSelected).filter((b) => !visibleSet.has(String(getBranchId(b))))
      );
    } else {
      setDraftOverride((prev) => {
        const current = prev ?? baseSelected;
        const existingSet = new Set(current.map((b) => String(getBranchId(b))));
        const additions = filteredBranches.filter(
          (b) => !existingSet.has(String(getBranchId(b)))
        );
        return [...current, ...additions];
      });
    }
  };

  const handleSelectAllBranches = () => {
    setDraftOverride([...allBranchesList]);
  };

  const handleApply = () => {
    if (typeof onApply === 'function') {
      onApply(draftSelected);
    }
  };

  return (
    <div className="w-full flex flex-col gap-3">
      {/* Search & Refresh */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search branch by name, short name, or city..."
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

        <button
          type="button"
          onClick={() => fetchCompanyBranches?.(user?.CompanyId)}
          disabled={loadingBranches}
          className="h-10 px-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-medium flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
          title="Reload branches"
        >
          <FiRefreshCw className={loadingBranches ? 'animate-spin' : ''} size={14} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Counter summary */}
      {!loadingBranches && allBranchesList.length > 0 && (
        <div className="flex items-center justify-between text-xs text-gray-500 px-1 gap-2 flex-wrap">
          <span>
            {search
              ? `Found ${filteredBranches.length} of ${allBranchesList.length} branches`
              : `Total Branches: ${allBranchesList.length}`}
          </span>
          <span className="text-[#042E41] font-semibold">
            {draftSelected.length === allBranchesList.length
              ? `All Branches Selected (${allBranchesList.length})`
              : draftSelected.length > 0
              ? `${draftSelected.length} selected (${draftSelected
                  .map((b) => getBranchShort(b) || getBranchName(b))
                  .join(', ')})`
              : 'No branch selected'}
          </span>
        </div>
      )}

      {/* Branch List Container */}
      <div className="w-full max-h-[55vh] overflow-y-auto border border-gray-200 rounded-xl divide-y divide-gray-100 bg-white shadow-sm">
        {/* Select All Branches */}
        {!loadingBranches && filteredBranches.length > 0 && (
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
                  {allVisibleSelected ? 'Deselect All Branches' : 'Select All Branches'}
                </p>
                <p className="text-xs text-gray-400">
                  Toggle selection across all {filteredBranches.length} visible branches
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#042E41] bg-sky-100 px-2 py-0.5 rounded-full">
              {draftSelected.length} / {allBranchesList.length}
            </span>
          </label>
        )}

        {/* Loading Spinner */}
        {loadingBranches && (
          <div className="py-12 text-center text-gray-500 text-sm">
            <div className="inline-block w-6 h-6 border-2 border-gray-200 border-t-[#042E41] rounded-full animate-spin mb-2" />
            <p>Loading branches...</p>
          </div>
        )}

        {/* Empty State */}
        {!loadingBranches && filteredBranches.length === 0 && (
          <div className="py-12 text-center text-gray-400 text-sm">
            <FiMapPin className="mx-auto text-3xl text-gray-300 mb-2" />
            <p className="text-gray-600 font-medium">No branches found</p>
          </div>
        )}

        {/* Branch Rows */}
        {!loadingBranches &&
          filteredBranches.map((branch) => {
            const branchId = getBranchId(branch);
            const isChecked = selectedIdSet.has(String(branchId));
            const shortName = getBranchShort(branch);

            return (
              <label
                key={branchId}
                className={`w-full text-left px-4 py-3 text-sm transition flex items-center justify-between hover:bg-sky-50/70 cursor-pointer ${
                  isChecked
                    ? 'bg-sky-50 text-[#042E41] font-bold border-l-4 border-l-[#042E41]'
                    : 'text-gray-700'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleToggleBranch(branch)}
                    className="w-4 h-4 shrink-0 rounded border-gray-300 text-[#042E41] focus:ring-[#042E41] cursor-pointer accent-[#042E41]"
                  />
                  <span className="w-9 h-9 shrink-0 rounded-full bg-blue-50 text-[#042E41] flex items-center justify-center text-sm font-bold shadow-xs">
                    <FiMapPin />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-800 text-sm truncate">
                        {getBranchName(branch)}
                      </p>
                      {shortName && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-gray-100 text-gray-600 border border-gray-200">
                          {shortName}
                        </span>
                      )}
                    </div>
                    {(branch?.City || branch?.Address) && (
                      <p className="text-xs text-gray-400 mt-0.5 truncate max-w-[360px]">
                        {[branch.City, branch.Address].filter(Boolean).join(' • ')}
                      </p>
                    )}
                  </div>
                </div>
                {isChecked && (
                  <span className="w-6 h-6 shrink-0 rounded-full bg-[#042E41] text-white flex items-center justify-center text-xs shadow-xs ml-2">
                    <FiCheck />
                  </span>
                )}
              </label>
            );
          })}
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between gap-3 pt-2 border-t border-gray-200 flex-wrap">
        <div className="flex items-center gap-3 text-xs text-gray-600">
          <span className={draftSelected.length === 0 ? 'font-semibold text-rose-600' : 'font-semibold text-[#042E41]'}>
            {draftSelected.length === 0
              ? 'Please select at least 1 branch'
              : `${draftSelected.length} branch${draftSelected.length > 1 ? 'es' : ''} selected`}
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
          {draftSelected.length < allBranchesList.length && (
            <button
              type="button"
              onClick={handleSelectAllBranches}
              className="text-sky-700 hover:underline font-medium cursor-pointer"
            >
              Select All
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
            disabled={draftSelected.length === 0}
            onClick={handleApply}
            className="addButton px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiCheck size={14} />
            <span>
              {draftSelected.length === allBranchesList.length && allBranchesList.length > 0
                ? `Apply All (${draftSelected.length})`
                : `Apply (${draftSelected.length})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default BranchListByCompany;

