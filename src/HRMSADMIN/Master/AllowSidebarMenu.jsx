import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  RefreshCw,
  X,
  Layers,
  CheckCircle2,
  XCircle,
  AlertCircle,
  CheckSquare,
  Square,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { getSideBarMenuApi, setAllowSidebarMenuApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';

export default function AllowSidebarMenu({
  selectedEmployee,
  employee,
  onClose,
  onSuccess,
}) {
  const { refreshApp } = useAuth();
  const currentEmployee = selectedEmployee || employee;

  // Extract ID & details
  const targetUserId =
    currentEmployee?.UserId ??
    currentEmployee?.userId ??
    currentEmployee?.EmployeeId ??
    currentEmployee?.employeeId ??
    null;

  const employeeName =
    currentEmployee?.EmployeeName ||
    currentEmployee?.employeeName ||
    `${currentEmployee?.firstName || ''} ${currentEmployee?.lastName || ''}`.trim() ||
    'Selected Admin';

  const employeeCode =
    currentEmployee?.EmployeeCode || currentEmployee?.employeeCode || '';
  const department =
    currentEmployee?.DepartmentName ||
    currentEmployee?.departmentName ||
    'Administration';
  const designation =
    currentEmployee?.DesignationName ||
    currentEmployee?.designationName ||
    currentEmployee?.RoleName ||
    'Admin';
  const roleName =
    currentEmployee?.RoleName || currentEmployee?.roleName || 'Admin';

  // Local State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState('ALL'); // 'ALL' | 'ALLOWED' | 'DENIED'
  const [failedIcons, setFailedIcons] = useState({});
  const [selectedIds, setSelectedIds] = useState(new Set()); // For multi-select checkboxes

  // Loading states
  const [updatingMenuId, setUpdatingMenuId] = useState(null); // Menu ID currently being updated
  const [batchActionLoading, setBatchActionLoading] = useState(null); // 'ALLOW_ALL' | 'DENY_ALL' | 'ALLOW_SELECTED' | 'DENY_SELECTED'

  // Fetch menus for this user
  const {
    data: menuList = [],
    isLoading,
    isFetching,
    refetch,
    isError,
  } = useQuery({
    queryKey: ['allowSidebarMenuPermissions', targetUserId],
    queryFn: async () => {
      if (!targetUserId) return [];
      const response = await getSideBarMenuApi(targetUserId);
      const rows = response?.data ?? response?.Data ?? response ?? [];
      return Array.isArray(rows) ? rows : [];
    },
    enabled: !!targetUserId,
    staleTime: 0,
  });

  // Fallback image helper
  const handleImageError = (menuId) => {
    setFailedIcons((prev) => ({ ...prev, [menuId]: true }));
  };

  // Helper to execute setAllowSidebarMenuApi with exact payload schema:
  // { "userId": 0, "menuIds": "string", "isAllowed": true }
  const executeSetPermission = async (menuIdsString, isAllowed, successMsg) => {
    if (!targetUserId) {
      toast.error('Target User ID is missing');
      return false;
    }

    if (!menuIdsString || String(menuIdsString).trim() === '') {
      toast.warning('No menus selected');
      return false;
    }

    const payload = {
      userId: Number(targetUserId),
      UserId: Number(targetUserId),
      menuIds: String(menuIdsString),
      MenuIds: String(menuIdsString),
      isAllowed: Boolean(isAllowed),
      IsAllowed: Boolean(isAllowed),
    };

    try {
      const response = await setAllowSidebarMenuApi(payload);

      if (
        response?.status === 1 ||
        response?.success === true ||
        response?.status === 200 ||
        response?.isSuccess === true ||
        !response?.isError
      ) {
        toast.success(response?.message || successMsg || 'Permissions updated successfully!');
        // Refresh local table
        await refetch();
        // Refresh parent PageMenuMaster table
        if (onSuccess) {
          onSuccess();
        }
        // Refresh sidebar for active session
        if (refreshApp) {
          refreshApp();
        }
        return true;
      } else {
        toast.warning(response?.message || 'Failed to update permissions');
        return false;
      }
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        'Error occurred while updating permissions';
      toast.error(msg);
      return false;
    }
  };

  // 1. Single Menu Toggle
  const handleSingleToggle = async (menu) => {
    const menuId = menu?.MenuId ?? menu?.menuId;
    if (menuId == null) return;

    const currentAllowed =
      menu?.IsAllowed === true ||
      String(menu?.PermissionStatus || '').toLowerCase() === 'allowed';
    const newAllowed = !currentAllowed;

    setUpdatingMenuId(menuId);
    try {
      const menuName = menu?.MenuName || `Menu #${menuId}`;
      const actionText = newAllowed ? 'allowed' : 'denied';
      await executeSetPermission(
        String(menuId),
        newAllowed,
        `"${menuName}" has been ${actionText}!`
      );
    } finally {
      setUpdatingMenuId(null);
    }
  };

  // 2. Allow All Menus
  const handleAllowAll = async () => {
    const allIds = menuList
      .map((m) => m?.MenuId ?? m?.menuId)
      .filter((id) => id != null)
      .join(',');

    if (!allIds) {
      toast.info('No menus available to allow');
      return;
    }

    setBatchActionLoading('ALLOW_ALL');
    try {
      const ok = await executeSetPermission(allIds, true, 'All menus marked as Allowed!');
      if (ok) {
        setSelectedIds(new Set());
      }
    } finally {
      setBatchActionLoading(null);
    }
  };

  // 3. Deny All Menus
  const handleDenyAll = async () => {
    const allIds = menuList
      .map((m) => m?.MenuId ?? m?.menuId)
      .filter((id) => id != null)
      .join(',');

    if (!allIds) {
      toast.info('No menus available to deny');
      return;
    }

    setBatchActionLoading('DENY_ALL');
    try {
      const ok = await executeSetPermission(allIds, false, 'All menus marked as Denied!');
      if (ok) {
        setSelectedIds(new Set());
      }
    } finally {
      setBatchActionLoading(null);
    }
  };

  // 4. Multi-Select Batch Actions (Allow / Deny Selected)
  const handleAllowSelected = async () => {
    if (selectedIds.size === 0) return;
    const idsString = Array.from(selectedIds).join(',');
    setBatchActionLoading('ALLOW_SELECTED');
    try {
      const ok = await executeSetPermission(
        idsString,
        true,
        `${selectedIds.size} selected menu(s) marked as Allowed!`
      );
      if (ok) {
        setSelectedIds(new Set());
      }
    } finally {
      setBatchActionLoading(null);
    }
  };

  const handleDenySelected = async () => {
    if (selectedIds.size === 0) return;
    const idsString = Array.from(selectedIds).join(',');
    setBatchActionLoading('DENY_SELECTED');
    try {
      const ok = await executeSetPermission(
        idsString,
        false,
        `${selectedIds.size} selected menu(s) marked as Denied!`
      );
      if (ok) {
        setSelectedIds(new Set());
      }
    } finally {
      setBatchActionLoading(null);
    }
  };

  // Checkbox Selection Helpers
  const toggleSelect = (menuId) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(menuId)) {
        next.delete(menuId);
      } else {
        next.add(menuId);
      }
      return next;
    });
  };

  const handleSelectAllVisible = () => {
    const visibleIds = displayedMenus
      .map((m) => m?.MenuId ?? m?.menuId)
      .filter((id) => id != null);

    const allSelected = visibleIds.every((id) => selectedIds.has(id));

    if (allSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        visibleIds.forEach((id) => next.delete(id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        visibleIds.forEach((id) => next.add(id));
        return next;
      });
    }
  };

  // Statistics
  const totalCount = menuList.length;
  const allowedCount = useMemo(() => {
    return menuList.filter(
      (m) =>
        m?.IsAllowed === true ||
        String(m?.PermissionStatus || '').toLowerCase() === 'allowed'
    ).length;
  }, [menuList]);
  const deniedCount = totalCount - allowedCount;

  // Filtered menu list for display
  const displayedMenus = menuList.filter((m) => {
    const isAllowed =
      m?.IsAllowed === true ||
      String(m?.PermissionStatus || '').toLowerCase() === 'allowed';

    // Filter by mode
    if (filterMode === 'ALLOWED' && !isAllowed) return false;
    if (filterMode === 'DENIED' && isAllowed) return false;

    // Filter by search
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase().trim();
    const name = String(m?.MenuName || '').toLowerCase();
    const key = String(m?.MenuKey || '').toLowerCase();
    const path = String(m?.MenuPath || '').toLowerCase();

    return name.includes(term) || key.includes(term) || path.includes(term);
  });

  // Is all visible items selected
  const isAllVisibleSelected =
    displayedMenus.length > 0 &&
    displayedMenus.every((m) => {
      const id = m?.MenuId ?? m?.menuId;
      return selectedIds.has(id);
    });

  // If no employee provided
  if (!currentEmployee) {
    return (
      <div className="p-8 text-center">
        <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-3">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">
          No Employee Selected
        </h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Please select an Admin employee from the master page before managing
          sidebar menu access.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-300 transition-colors"
        >
          Close
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* ============================================================
          EMPLOYEE INFO HEADER STRIP
          ============================================================ */}
      <div className="bg-gradient-to-r from-slate-50 via-white to-slate-50 rounded-xl p-4 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#073950] to-[#022231] text-white flex items-center justify-center font-bold text-base shadow-sm shrink-0">
            {employeeName?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">{employeeName}</h3>
              <span className="bg-[#042e41]/10 text-[#042e41] text-[10px] font-bold px-2 py-0.5 rounded-full">
                {roleName}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-0.5">
              {employeeCode && (
                <span>
                  Code: <strong className="text-slate-700">{employeeCode}</strong>
                </span>
              )}
              {department && (
                <span>
                  Dept: <strong className="text-slate-700">{department}</strong>
                </span>
              )}
              {designation && (
                <span>
                  Designation:{' '}
                  <strong className="text-slate-700">{designation}</strong>
                </span>
              )}
              {targetUserId && (
                <span>
                  User ID:{' '}
                  <strong className="text-[#042e41]">#{targetUserId}</strong>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Permission Counter Badges */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          <div className="bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-center shadow-xs">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">
              Total
            </span>
            <span className="text-xs font-bold text-slate-800">
              {isLoading ? '—' : totalCount}
            </span>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg text-center shadow-xs">
            <span className="text-[10px] uppercase font-bold text-emerald-600 block">
              Allowed
            </span>
            <span className="text-xs font-bold text-emerald-700">
              {isLoading ? '—' : allowedCount}
            </span>
          </div>
          <div className="bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg text-center shadow-xs">
            <span className="text-[10px] uppercase font-bold text-rose-500 block">
              Denied
            </span>
            <span className="text-xs font-bold text-rose-700">
              {isLoading ? '—' : deniedCount}
            </span>
          </div>
        </div>
      </div>

      {/* ============================================================
          TOOLBAR & BATCH ACTIONS
          ============================================================ */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search menu name, key or path..."
            className="w-full pl-9 pr-8 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41] transition-colors"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Pills & Batch Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Tabs */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-semibold">
            <button
              type="button"
              onClick={() => setFilterMode('ALL')}
              className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                filterMode === 'ALL'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({totalCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('ALLOWED')}
              className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                filterMode === 'ALLOWED'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-emerald-700'
              }`}
            >
              Allowed ({allowedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('DENIED')}
              className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                filterMode === 'DENIED'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-rose-700'
              }`}
            >
              Denied ({deniedCount})
            </button>
          </div>

          {/* Bulk Allow All */}
          <button
            type="button"
            onClick={handleAllowAll}
            disabled={isLoading || isFetching || !!batchActionLoading || menuList.length === 0}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            title="Allow all menus for this user"
          >
            {batchActionLoading === 'ALLOW_ALL' ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CheckSquare className="w-3.5 h-3.5" />
            )}
            <span>Allow All</span>
          </button>

          {/* Bulk Deny All */}
          <button
            type="button"
            onClick={handleDenyAll}
            disabled={isLoading || isFetching || !!batchActionLoading || menuList.length === 0}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            title="Deny all menus for this user"
          >
            {batchActionLoading === 'DENY_ALL' ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Square className="w-3.5 h-3.5" />
            )}
            <span>Deny All</span>
          </button>
        </div>
      </div>

      {/* Multi-Selection Bar (When 1 or more checkboxes are selected) */}
      {selectedIds.size > 0 && (
        <div className="bg-[#042e41]/5 border border-[#042e41]/20 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 animate-in fade-in duration-150">
          <div className="flex items-center gap-2 text-xs text-[#042e41] font-semibold">
            <span className="w-6 h-6 rounded-full bg-[#042e41] text-white flex items-center justify-center text-[11px] font-bold">
              {selectedIds.size}
            </span>
            <span>Menu{selectedIds.size === 1 ? '' : 's'} selected</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAllowSelected}
              disabled={!!batchActionLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs cursor-pointer disabled:opacity-50"
            >
              {batchActionLoading === 'ALLOW_SELECTED' ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              <span>Allow Selected ({selectedIds.size})</span>
            </button>

            <button
              type="button"
              onClick={handleDenySelected}
              disabled={!!batchActionLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-xs cursor-pointer disabled:opacity-50"
            >
              {batchActionLoading === 'DENY_SELECTED' ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <X className="w-3.5 h-3.5" />
              )}
              <span>Deny Selected ({selectedIds.size})</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* ============================================================
          MENUS LIST TABLE
          ============================================================ */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
        {isLoading ? (
          <div className="py-16 text-center">
            <RefreshCw className="w-6 h-6 text-[#042e41] animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500 font-medium">
              Loading menu permissions for {employeeName}...
            </p>
          </div>
        ) : isError ? (
          <div className="py-12 text-center">
            <AlertCircle className="w-6 h-6 text-rose-500 mx-auto mb-2" />
            <p className="text-xs text-slate-700 font-semibold">
              Failed to load menu permissions
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 px-3 py-1.5 text-xs bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : displayedMenus.length === 0 ? (
          <div className="py-12 text-center">
            <Layers className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-700">
              No menu items match your criteria
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Try adjusting your search query or filter selection.
            </p>
          </div>
        ) : (
          <div className="max-h-[380px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-xs z-10 border-b border-slate-200 text-slate-600 uppercase text-[10px] tracking-wider font-bold">
                <tr>
                  <th className="py-2.5 px-3.5 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={isAllVisibleSelected}
                      onChange={handleSelectAllVisible}
                      className="w-4 h-4 rounded border-slate-300 text-[#042e41] focus:ring-[#042e41] cursor-pointer"
                      title="Select all visible menus"
                    />
                  </th>
                  <th className="py-2.5 px-3.5">Menu Name & Icon</th>
                  <th className="py-2.5 px-3.5 hidden sm:table-cell">Menu Key</th>
                  <th className="py-2.5 px-3.5 hidden md:table-cell">Path</th>
                  <th className="py-2.5 px-3.5 text-center">Status</th>
                  <th className="py-2.5 px-3.5 text-center w-28">Permission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {displayedMenus.map((menu) => {
                  const menuId = menu?.MenuId ?? menu?.menuId;
                  const isAllowed =
                    menu?.IsAllowed === true ||
                    String(menu?.PermissionStatus || '').toLowerCase() === 'allowed';
                  const iconUrl = menu?.Icon || menu?.icon;
                  const hasFailed = failedIcons[menuId];
                  const isUpdating = updatingMenuId === menuId;
                  const isSelected = selectedIds.has(menuId);

                  return (
                    <tr
                      key={menuId}
                      className={`transition-colors ${
                        isSelected
                          ? 'bg-blue-50/40'
                          : isAllowed
                          ? 'hover:bg-slate-50/80'
                          : 'bg-slate-50/40 hover:bg-slate-100/60 opacity-85 hover:opacity-100'
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-3 px-3.5 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(menuId)}
                          className="w-4 h-4 rounded border-slate-300 text-[#042e41] focus:ring-[#042e41] cursor-pointer"
                        />
                      </td>

                      {/* Menu Name & Icon */}
                      <td className="py-3 px-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center p-1.5 shrink-0 transition-colors ${
                              isAllowed
                                ? 'bg-[#042e41]/10 text-[#042e41] border border-[#042e41]/15'
                                : 'bg-slate-100 text-slate-400 border border-slate-200'
                            }`}
                          >
                            {iconUrl && !hasFailed ? (
                              <img
                                src={iconUrl}
                                alt={menu?.MenuName || 'Menu Icon'}
                                className="w-full h-full object-contain"
                                onError={() => handleImageError(menuId)}
                              />
                            ) : (
                              <Layers className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-slate-900 block truncate">
                              {menu?.MenuName || 'Untitled Menu'}
                            </span>
                            <span className="text-[10px] text-slate-400 sm:hidden font-mono truncate block">
                              {menu?.MenuPath || '/'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Menu Key */}
                      <td className="py-3 px-3.5 hidden sm:table-cell">
                        <code className="text-[11px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded font-mono">
                          {menu?.MenuKey || 'key'}
                        </code>
                      </td>

                      {/* Menu Path */}
                      <td className="py-3 px-3.5 hidden md:table-cell text-[11px] font-mono text-slate-500">
                        {menu?.MenuPath || '/'}
                      </td>

                      {/* Permission Badge */}
                      <td className="py-3 px-3.5 text-center">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full transition-colors ${
                            isAllowed
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {isAllowed ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Allowed</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 text-rose-500" />
                              <span>Denied</span>
                            </>
                          )}
                        </span>
                      </td>

                      {/* Single Toggle Switch */}
                      <td className="py-3 px-3.5 text-center">
                        <div className="flex items-center justify-center">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isAllowed}
                            disabled={isUpdating || !!batchActionLoading}
                            onClick={() => handleSingleToggle(menu)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                              isAllowed ? 'bg-emerald-600' : 'bg-slate-300'
                            }`}
                            title={`Click to ${isAllowed ? 'Deny' : 'Allow'} this menu`}
                          >
                            <span
                              aria-hidden="true"
                              className={`pointer-events-none inline-flex items-center justify-center h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                isAllowed ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            >
                              {isUpdating ? (
                                <RefreshCw className="w-3 h-3 text-[#042e41] animate-spin" />
                              ) : null}
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* List Footer */}
        {displayedMenus.length > 0 && (
          <div className="py-2.5 px-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>
              Showing <strong>{displayedMenus.length}</strong> of{' '}
              <strong>{totalCount}</strong> menus
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              Payload: <code className="text-[#042e41]">setAllowSidebarMenuApi({'{'} userId, menuIds, isAllowed {'}'})</code>
            </span>
          </div>
        )}
      </div>

      {/* ============================================================
          MODAL FOOTER ACTIONS
          ============================================================ */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-200">
        <div className="text-xs text-slate-500">
          Target Admin:{' '}
          <strong className="text-slate-800">{employeeName}</strong>{' '}
          <span className="text-[#042e41] font-mono">(User ID: #{targetUserId})</span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 addButton cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Done</span>
          </button>
        </div>
      </div>
    </div>
  );
}