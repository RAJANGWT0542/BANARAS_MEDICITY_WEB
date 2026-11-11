import { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import Select from 'react-select';
import {
  ShieldCheck,
  Search,
  RefreshCw,
  X,
  Layers,
  CheckCircle2,
  XCircle,
  FileText,
  Copy,
  Check,
  Calendar,
  AlertCircle,
  User,
  Plus,
  Edit,
  Sliders,
  ChevronDown,
  Trash2,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';
import { useAuth } from '../../../hook/AuthContext.jsx';
import {
  getAllEmployeeListApi,
  getSideBarMenuApi,
  setAllowSidebarMenuApi,
  saveMenuMasterApi,
  deleteMenuMasterApi,
} from '../../../Api/hrms.js';
import { formatDateTime } from '../../utils/dateUtils.js';
import Modal from '../../components/Modal';
import CreateSideBarmenu from './CreateSideBarmenu';
import AllowSidebarMenu from './AllowSidebarMenu';
import { normalizeRole } from '../../utils/employeeUtils.js';

function PageMenuMaster() {
  const { user, allEmployees, refreshApp, selectedDepartmentIds } = useAuth();
  const departmentId = user?.DepartmentId;
  const roleName = user?.RoleName;

  const [chosenAdminId, setChosenAdminId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'INACTIVE' | 'ALLOWED'
  const [copiedPath, setCopiedPath] = useState('');

  // Dropdown submenu state for permission change
  const [openPermissionMenuId, setOpenPermissionMenuId] = useState(null);
  const [updatingPermissionMenuId, setUpdatingPermissionMenuId] = useState(null);
  const [togglingActiveMenuId, setTogglingActiveMenuId] = useState(null);
  const [deletingMenuId, setDeletingMenuId] = useState(null);

  // Assigned users warning modal state with 15s auto-close
  const [assignedUsersModalData, setAssignedUsersModalData] = useState(null);
  const [countdownSeconds, setCountdownSeconds] = useState(15);
  const ADMIN_ROLES = ['admin', 'super admin', 'superadmin'];

  // Auto-close assigned users modal after 15 seconds
  useEffect(() => {
    if (!assignedUsersModalData) return;

    const timer = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setAssignedUsersModalData(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [assignedUsersModalData]);

  // Close permission dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.permission-dropdown-container')) {
        setOpenPermissionMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Modal and editing state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState(null);
  const [isManageSidebarOpen, setIsManageSidebarOpen] = useState(false);

  const handleOpenAddModal = () => {
    setEditingMenu(null);
    setIsModalOpen(true);
  };

  const handleEditMenu = (menu) => {
    setEditingMenu(menu);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingMenu(null);
  };

  // ============================================================
  // 1. FETCH ALL EMPLOYEES
  // ============================================================
  const {
    data: employeeApiList = [],
    isLoading: isEmployeesLoading,
    refetch: refetchEmployees,
    isFetching: isEmployeesFetching,
  } = useQuery({
    queryKey: ['allEmployeesForPageMenu', user?.CompanyId, user?.BranchId, selectedDepartmentIds],
    queryFn: async () => {
      const payload = {
        companyId: user?.CompanyId,
        branchId: user?.BranchId,
        branchIds: user?.BranchId ? String(user?.BranchId) : '',
        departmentIds: selectedDepartmentIds || null,
        roleName: user?.RoleName || null,
        pageNumber: null,
        pageSize: null,
        applyPagination: false,
      };
      const response = await getAllEmployeeListApi(payload);
      let list = [];
      if (Array.isArray(response?.data?.employees)) {
        list = response.data.employees;
      } else if (Array.isArray(response?.data)) {
        list = response.data;
      } else if (Array.isArray(response?.data?.list)) {
        list = response.data.list;
      } else if (Array.isArray(response?.data?.records)) {
        list = response.data.records;
      } else if (Array.isArray(response?.employees)) {
        list = response.employees;
      } else if (Array.isArray(response?.data?.data)) {
        list = response.data.data;
      } else if (Array.isArray(response)) {
        list = response;
      }
      console.log('employeeApiList for PageMenuMaster:', list);
      return list;
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });

  // Filter where RoleName is "Admin" or "Super Admin" only
  const adminEmployees = useMemo(() => {
    const sourceList =
      Array.isArray(employeeApiList) && employeeApiList.length > 0
        ? employeeApiList
        : Array.isArray(allEmployees)
          ? allEmployees
          : [];

    return sourceList.filter((emp) => {
      const role = String(
        emp?.RoleName ??
        emp?.roleName ??
        emp?.Role ??
        emp?.role ??
        emp?.UserRole ??
        emp?.userRole ??
        ''
      )
        .trim()
        .toLowerCase();

      return ADMIN_ROLES.includes(role);
    });
  }, [employeeApiList, allEmployees]);

  // Active selected admin (falls back to current logged-in admin or first admin)
  const selectedAdmin = useMemo(() => {
    if (chosenAdminId) {
      return (
        adminEmployees.find((emp) => {
          const id = String(emp?.UserId ?? emp?.userId ?? emp?.EmployeeId ?? emp?.employeeId ?? '');
          return id === String(chosenAdminId);
        }) || null
      );
    }
    if (adminEmployees.length > 0) {
      const currentLoggedInAdmin = adminEmployees.find(
        (emp) => String(emp?.UserId ?? emp?.userId ?? emp?.EmployeeId) === String(user?.UserId)
      );
      return currentLoggedInAdmin || adminEmployees[0];
    }
    return null;
  }, [adminEmployees, chosenAdminId, user?.UserId]);

  // Admin options for react-select (showing Admin and Super Admin only)
  const adminOptions = useMemo(() => {
    const list = Array.isArray(adminEmployees) ? adminEmployees : [];

    return list.map((emp) => {
      const id = String(emp?.UserId ?? emp?.userId ?? emp?.EmployeeId ?? emp?.employeeId ?? '');
      const code = emp?.EmployeeCode ?? emp?.employeeCode ?? '';
      const fullName = `${emp?.firstName || ''} ${emp?.lastName || ''}`.trim();
      const name = emp?.EmployeeName || emp?.employeeName || fullName || 'Admin Employee';
      const department = emp?.DepartmentName ?? emp?.departmentName ?? 'Administration';
      const designation = emp?.DesignationName ?? emp?.designationName ?? emp?.RoleName ?? 'Admin';

      // 👇 Resolve role — checks every common field name your API might return
      const rawRole =
        emp?.RoleName ??
        emp?.roleName ??
        emp?.Role ??
        emp?.role ??
        emp?.UserRole ??
        emp?.userRole ??
        emp?.DesignationName ??
        emp?.designationName ??
        '';

      const isSuperAdmin = String(rawRole).trim().toLowerCase().includes('super');
      const role = isSuperAdmin ? 'Super Admin' : 'Admin';

      return {
        value: id,
        label: code ? `${code} - ${name} (${role})` : `${name} (${role})`,
        name,
        code,
        department,
        designation,
        role,
        isSuperAdmin,
        isAdmin: !isSuperAdmin,
        raw: emp,
      };
    });
  }, [adminEmployees]);

  // Selected Option for react-select
  const selectedOption = useMemo(() => {
    if (!selectedAdmin) return null;
    const targetId = String(
      selectedAdmin?.UserId ??
        selectedAdmin?.userId ??
        selectedAdmin?.EmployeeId ??
        selectedAdmin?.employeeId ??
        ''
    );
    return adminOptions.find((opt) => opt.value === targetId) || null;
  }, [selectedAdmin, adminOptions]);

  // Extract selected admin's UserId
  const selectedUserId = useMemo(() => {
    if (!selectedAdmin) return null;
    return (
      selectedAdmin?.UserId ??
      selectedAdmin?.userId ??
      selectedAdmin?.EmployeeId ??
      selectedAdmin?.employeeId ??
      null
    );
  }, [selectedAdmin]);

  // ============================================================
  // 2. FETCH MENU PERMISSIONS FOR SELECTED ADMIN USER
  // ============================================================
  const {
    data: menuPermissions = [],
    isLoading: isMenusLoading,
    isFetching: isMenusFetching,
    refetch: refetchMenus,
  } = useQuery({
    queryKey: ['adminUserMenuPermissions', selectedUserId],
    queryFn: async () => {
      if (!selectedUserId) return [];
      const response = await getSideBarMenuApi(selectedUserId);
      const rows = response?.data ?? response?.Data ?? response ?? [];
      return Array.isArray(rows) ? rows : [];
    },
    enabled: !!selectedUserId,
    staleTime: 2 * 60 * 1000,
  });

  // Filtered menu items
  const filteredMenus = useMemo(() => {
    if (!Array.isArray(menuPermissions)) return [];

    return menuPermissions.filter((menu) => {
      // Status filter
      if (statusFilter === 'ACTIVE' && menu?.IsActive === false) return false;
      if (statusFilter === 'INACTIVE' && menu?.IsActive !== false) return false;
      if (statusFilter === 'ALLOWED' && menu?.IsAllowed === false) return false;

      // Search term
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase().trim();
      const name = String(menu?.MenuName || '').toLowerCase();
      const key = String(menu?.MenuKey || '').toLowerCase();
      const path = String(menu?.MenuPath || '').toLowerCase();

      return name.includes(term) || key.includes(term) || path.includes(term);
    });
  }, [menuPermissions, searchTerm, statusFilter]);

  // Statistics
  const stats = useMemo(() => {
    const total = menuPermissions.length;
    const active = menuPermissions.filter((m) => m?.IsActive !== false).length;
    const allowed = menuPermissions.filter((m) => m?.IsAllowed !== false).length;
    const inactive = total - active;
    return { total, active, allowed, inactive };
  }, [menuPermissions]);

  const handleCopyPath = (path) => {
    if (!path) return;
    navigator.clipboard.writeText(path);
    setCopiedPath(path);
    toast.success(`Copied path: ${path}`);
    setTimeout(() => {
      setCopiedPath('');
    }, 2000);
  };

  // Handler to toggle / update permission directly from table submenu
  const handleUpdatePermissionStatus = async (menu, newAllowed) => {
    const menuId = menu?.MenuId ?? menu?.menuId;
    if (!menuId || !selectedUserId) {
      toast.error('Required user ID or menu ID is missing');
      return;
    }

    setUpdatingPermissionMenuId(menuId);
    setOpenPermissionMenuId(null);

    try {
      const payload = {
        userId: Number(selectedUserId),
        UserId: Number(selectedUserId),
        menuIds: String(menuId),
        MenuIds: String(menuId),
        isAllowed: Boolean(newAllowed),
        IsAllowed: Boolean(newAllowed),
      };

      const response = await setAllowSidebarMenuApi(payload);

      if (
        response?.status === 1 ||
        response?.success === true ||
        response?.status === 200 ||
        response?.isSuccess === true ||
        !response?.isError
      ) {
        toast.success(
          response?.message ||
            `"${menu?.MenuName || 'Menu'}" set to ${newAllowed ? 'Allowed' : 'Not Allowed'}`
        );
        await refetchMenus();
        if (refreshApp) {
          refreshApp();
        }
      } else {
        toast.warning(response?.message || 'Failed to update permission');
      }
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        'Error occurred while updating permission';
      toast.error(msg);
    } finally {
      setUpdatingPermissionMenuId(null);
    }
  };

  // Handler to toggle IsActive directly from table switch
  const handleToggleIsActive = async (menu) => {
    const menuId = menu?.MenuId ?? menu?.menuId;
    if (!menuId) {
      toast.error('Menu ID is missing');
      return;
    }

    const currentActive = menu?.IsActive !== false && menu?.isActive !== false;
    const newActive = !currentActive;

    setTogglingActiveMenuId(menuId);

    try {
      const payload = {
        menuId: Number(menuId),
        menuKey: String(menu?.MenuKey || '').trim(),
        menuName: String(menu?.MenuName || '').trim(),
        menuPath: String(menu?.MenuPath || '').trim(),
        icon: String(menu?.Icon || menu?.icon || '').trim(),
        isActive: newActive,
      };

      const response = await saveMenuMasterApi(payload);

      if (
        response?.status === 1 ||
        response?.Status === 1 ||
        response?.success === true ||
        !response?.isError
      ) {
        toast.success(
          response?.message ||
            response?.Message ||
            `"${menu?.MenuName || 'Menu'}" marked as ${newActive ? 'Active' : 'Inactive'}!`
        );
        await refetchMenus();
        if (refreshApp) {
          refreshApp();
        }
      } else {
        toast.error(response?.message || response?.Message || 'Failed to update menu status');
      }
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        'Error updating menu active status';
      toast.error(msg);
    } finally {
      setTogglingActiveMenuId(null);
    }
  };

  // Handler to delete menu master with SweetAlert and assigned users modal
  const handleDeleteMenu = async (menu) => {
    const menuId = menu?.MenuId ?? menu?.menuId;
    if (!menuId) {
      toast.error('Menu ID is missing');
      return;
    }

    const menuName = menu?.MenuName || 'this menu';

    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Do you really want to delete menu "${menuName}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    setDeletingMenuId(menuId);

    try {
      const response = await deleteMenuMasterApi(menuId);

      if (response?.status === 1 || response?.Status === 1 || response?.success === true) {
        toast.success(
          response?.message || response?.Message || `Menu "${menuName}" deleted successfully!`
        );
        await refetchMenus();
        if (refreshApp) {
          refreshApp();
        }
      } else {
        // Check if assigned users are returned
        const assignedUsers =
          response?.data?.assignedUsers ||
          response?.Data?.assignedUsers ||
          response?.assignedUsers ||
          [];

        if (Array.isArray(assignedUsers) && assignedUsers.length > 0) {
          setCountdownSeconds(15);
          setAssignedUsersModalData({
            menuId: Number(menuId),
            menuName: menuName,
            message:
              response?.message ||
              response?.Message ||
              'Cannot delete this menu because it is assigned to users.',
            assignedUsers,
          });
        } else {
          toast.error(response?.message || response?.Message || 'Failed to delete menu');
        }
      }
    } catch (error) {
      const errorData = error?.response?.data;
      const assignedUsers =
        errorData?.data?.assignedUsers ||
        errorData?.Data?.assignedUsers ||
        errorData?.assignedUsers ||
        [];

      if (Array.isArray(assignedUsers) && assignedUsers.length > 0) {
        setCountdownSeconds(15);
        setAssignedUsersModalData({
          menuId: Number(menuId),
          menuName: menuName,
          message:
            errorData?.message ||
            errorData?.Message ||
            'Cannot delete this menu because it is assigned to users.',
          assignedUsers,
        });
      } else {
        const msg =
          errorData?.message ||
          errorData?.Message ||
          error?.message ||
          'Error deleting menu master';
        toast.error(msg);
      }
    } finally {
      setDeletingMenuId(null);
    }
  };

  const selectStyles = {
    control: (base, state) => ({
      ...base,
      minHeight: '44px',
      borderRadius: '0.75rem',
      borderColor: state.isFocused ? '#042e41' : '#cbd5e1',
      boxShadow: state.isFocused ? '0 0 0 2px rgba(4, 46, 65, 0.12)' : 'none',
      backgroundColor: '#ffffff',
      fontSize: '0.875rem',
      '&:hover': { borderColor: state.isFocused ? '#042e41' : '#94a3b8' },
    }),
    valueContainer: (base) => ({ ...base, padding: '4px 12px' }),
    placeholder: (base) => ({ ...base, color: '#94a3b8' }),
    indicatorSeparator: () => ({ display: 'none' }),
    dropdownIndicator: (base) => ({ ...base, color: '#042e41', padding: '6px 8px' }),
    clearIndicator: (base) => ({ ...base, color: '#94a3b8', padding: '6px' }),
    menuPortal: (base) => ({ ...base, zIndex: 99999 }),
    menu: (base) => ({
      ...base,
      borderRadius: '0.75rem',
      boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.05)',
      border: '1px solid #e2e8f0',
      zIndex: 99999,
      overflow: 'hidden',
    }),
    option: (base, state) => ({
      ...base,
      fontSize: '0.875rem',
      backgroundColor: state.isSelected ? '#042e41' : state.isFocused ? '#f0f9ff' : 'transparent',
      color: state.isSelected ? '#ffffff' : '#1e293b',
      cursor: 'pointer',
      padding: '10px 14px',
      '&:active': { backgroundColor: '#042e41', color: '#ffffff' },
    }),
  };

  return (
    <div className="space-y-6">
      {/* ============================================================
          HEADER & SELECTOR BAR
          ============================================================ */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          {/* Title & Description */}
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#042e41]/10 flex items-center justify-center text-[#042e41]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                  Page Menu Master
                </h2>
                <p className="text-xs text-slate-500">
                  Inspect and manage dynamic menu permissions assigned to Admin users.
                </p>
              </div>
            </div>
          </div>

          {/* Admin Employee Selector */}
          <div className="w-full lg:w-96">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Select Admin Employee <span className="text-rose-500">*</span>
              <span className="ml-2 text-[10px] font-normal normal-case text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                {adminEmployees.length} Admin & Super Admin available
              </span>
            </label>

            <Select
              value={selectedOption}
              onChange={(opt) => setChosenAdminId(opt?.value || null)}
              options={adminOptions}
              isLoading={isEmployeesLoading}
              isClearable={false}
              isSearchable
              placeholder={
                isEmployeesLoading ? 'Loading admin employees...' : 'Search admin / super admin...'
              }
              styles={selectStyles}
              noOptionsMessage={() => 'No employees with Role "Admin" or "Super Admin" found'}
              formatOptionLabel={(opt, { context, selectValue }) => {
                const isSelected =
                  (Array.isArray(selectValue) &&
                    selectValue.some((v) => String(v?.value) === String(opt?.value))) ||
                  String(selectedOption?.value) === String(opt?.value);
                const isSelectedInMenu = context === 'menu' && isSelected;

                return (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          isSelectedInMenu
                            ? 'bg-white/20 !text-white border border-white/40'
                            : opt.isSuperAdmin
                            ? 'bg-purple-100 text-purple-900 border border-purple-200'
                            : 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                        }`}
                      >
                        {opt.name?.charAt(0)?.toUpperCase() || 'A'}
                      </div>
                      <div className="truncate">
                        <p
                          className={`font-medium text-xs truncate ${
                            isSelectedInMenu ? '!text-white font-semibold' : 'text-slate-800'
                          }`}
                        >
                          {opt.name}
                        </p>
                        <p
                          className={`text-[10px] ${
                            isSelectedInMenu ? '!text-slate-200' : 'text-slate-400'
                          }`}
                        >
                          {opt.code ? `${opt.code} • ` : ''}
                          {opt.department}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded-full shrink-0 border ${
                        isSelectedInMenu
                          ? 'bg-white/20 !text-white border-white/30'
                          : opt.isSuperAdmin
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}
                    >
                      {opt.isSuperAdmin ? 'Super Admin' : 'Admin'}
                    </span>
                  </div>
                );
              }}
            />
          </div>
        </div>

        {/* Selected Admin Info Strip */}
        {selectedAdmin && (
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center !text-white font-bold text-sm shadow-sm shrink-0 ${
                  String(selectedAdmin?.RoleName || '').toLowerCase().includes('super')
                    ? 'bg-gradient-to-br from-purple-800 to-indigo-950'
                    : 'bg-gradient-to-br from-[#073950] to-[#022231]'
                }`}
              >
                {selectedAdmin?.EmployeeName?.charAt(0)?.toUpperCase() ||
                  selectedAdmin?.firstName?.charAt(0)?.toUpperCase() ||
                  'A'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    {selectedAdmin?.EmployeeName ||
                      `${selectedAdmin?.firstName || ''} ${selectedAdmin?.lastName || ''}`.trim() ||
                      'Admin Employee'}
                  </h3>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      String(selectedAdmin?.RoleName || '').toLowerCase().includes('super')
                        ? 'bg-purple-100 text-purple-800 border-purple-200'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    }`}
                  >
                    {selectedAdmin?.RoleName || 'Admin'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-0.5">
                  {selectedAdmin?.EmployeeCode && (
                    <span>
                      Code: <strong className="text-slate-700">{selectedAdmin.EmployeeCode}</strong>
                    </span>
                  )}
                  {selectedAdmin?.DepartmentName && (
                    <span>
                      Dept:{' '}
                      <strong className="text-slate-700">{selectedAdmin.DepartmentName}</strong>
                    </span>
                  )}
                  {selectedUserId && (
                    <span>
                      User ID: <strong className="text-[#042e41]">#{selectedUserId}</strong>
                    </span>
                  )}
                  {selectedAdmin?.BranchName && (
                    <span>
                      Branch: <strong className="text-slate-700">{selectedAdmin.BranchName}</strong>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Action buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsManageSidebarOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 addButton"
                title="Manage sidebar menu permissions for this employee"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>ManageSidebar</span>
              </button>

              <button
                type="button"
                onClick={handleOpenAddModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 addButton"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add New Menu</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  refetchEmployees();
                  refetchMenus();
                  toast.info('Refreshed data');
                }}
                disabled={isMenusFetching || isEmployeesFetching}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                title="Refresh menu permissions"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    isMenusFetching || isEmployeesFetching ? 'animate-spin text-[#042e41]' : ''
                  }`}
                />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================
          METRICS CARDS
          ============================================================ */}
      {selectedAdmin && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Total Menus
              </p>
              <p className="text-2xl font-extrabold text-[#042e41] mt-1">
                {isMenusLoading ? '—' : stats.total}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
              <Layers className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Allowed Menus
              </p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                {isMenusLoading ? '—' : stats.allowed}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Active Menus
              </p>
              <p className="text-2xl font-extrabold text-sky-600 mt-1">
                {isMenusLoading ? '—' : stats.active}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center text-sky-600">
              <Check className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Inactive Menus
              </p>
              <p className="text-2xl font-extrabold text-slate-600 mt-1">
                {isMenusLoading ? '—' : stats.inactive}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MAIN DATA TABLE CARD
          ============================================================ */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Menu Name, Menu Key, or Path..."
              className="w-full pl-9 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#042e41]/20 focus:border-[#042e41] transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status filter pills */}
          <div className="flex items-center gap-1.5 self-start sm:self-auto overflow-x-auto">
            {['ALL', 'ALLOWED', 'ACTIVE', 'INACTIVE'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStatusFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-[10px] cursor-pointer transition-all ${
                  statusFilter === f
                    ? 'bg-[#042e41] !text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Table Body */}
        {isMenusLoading ? (
          <div className="py-16 text-center">
            <RefreshCw className="w-8 h-8 text-[#042e41] animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">Loading menu permissions...</p>
            <p className="text-xs text-slate-400 mt-1">
              Calling getSideBarMenuApi for User ID: {selectedUserId}
            </p>
          </div>
        ) : !selectedAdmin ? (
          <div className="py-16 text-center px-4">
            <User className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-slate-800">No Admin Employee Selected</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Please choose an employee from the dropdown above whose Role is &quot;Admin&quot; to
              inspect their menu permissions.
            </p>
          </div>
        ) : filteredMenus.length === 0 ? (
          <div className="py-16 text-center px-4">
            <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-slate-800">No Menus Found</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {searchTerm || statusFilter !== 'ALL'
                ? 'No menu records matched your search filter criteria. Try resetting filters.'
                : 'No sidebar menu permissions are currently assigned to this Admin user.'}
            </p>
            {(searchTerm || statusFilter !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('ALL');
                }}
                className="mt-3 text-xs font-semibold text-[#042e41] hover:underline cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 uppercase text-[10px] tracking-wider font-bold">
                  <th className="py-3.5 px-4 w-12 text-center">#</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Menu Name & Icon</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Menu Key</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Menu Path</th>
                  <th className="py-3.5 px-4 text-center whitespace-nowrap">Permission Status</th>
                  <th className="py-3.5 px-4 text-center whitespace-nowrap">Is Active</th>
                  {/* <th className="py-3.5 px-4 whitespace-nowrap">Permission ID</th> */}
                  <th className="py-3.5 px-4 whitespace-nowrap">Created Date</th>
                  <th className="py-3.5 px-4 text-center whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredMenus.map((menu, index) => {
                  const iconUrl = menu?.Icon || menu?.icon || '';
                  const isActive = menu?.IsActive !== false && menu?.isActive !== false;
                  const isAllowed = menu?.IsAllowed !== false && menu?.isAllowed !== false;

                  return (
                    <tr
                      key={menu?.MenuId ?? menu?.PermissionId ?? index}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      {/* Index / MenuId */}
                      <td className="py-3.5 px-4 text-center font-semibold text-slate-400">
                        {index + 1}
                      </td>

                      {/* Icon + Menu Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {/* Menu Icon (URL image with fallback icon) */}
                          <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
                            {iconUrl ? (
                              <img
                                src={iconUrl}
                                alt={menu?.MenuName || 'icon'}
                                className="w-5 h-5 object-contain"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  if (e.currentTarget.nextElementSibling) {
                                    e.currentTarget.nextElementSibling.classList.remove('hidden');
                                  }
                                }}
                              />
                            ) : null}
                            <FileText
                              className={`w-4 h-4 text-slate-500 ${iconUrl ? 'hidden' : ''}`}
                            />
                          </div>

                          <div>
                            <p className="font-bold text-slate-900 text-xs whitespace-nowrap sm:text-sm">
                              {menu?.MenuName || '—'}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Menu Key */}
                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2 whitespace-nowrap py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 font-mono text-[11px] font-medium">
                          {menu?.MenuKey || '—'}
                        </span>
                      </td>

                      {/* Menu Path */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-800 border border-sky-100 font-mono text-[11px] max-w-[200px] truncate">
                            {menu?.MenuPath || '—'}
                          </span>
                          {menu?.MenuPath && (
                            <button
                              type="button"
                              onClick={() => handleCopyPath(menu.MenuPath)}
                              className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors cursor-pointer"
                              title="Copy path"
                            >
                              {copiedPath === menu.MenuPath ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Permission Status Submenu */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="relative inline-block permission-dropdown-container">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenPermissionMenuId((prev) =>
                                prev === menu?.MenuId ? null : menu?.MenuId
                              )
                            }
                            disabled={updatingPermissionMenuId === menu?.MenuId}
                            className={`inline-flex items-center whitespace-nowrap gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed ${
                              isAllowed
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100/70'
                                : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100/70'
                            }`}
                            title="Click to change permission status"
                          >
                            {updatingPermissionMenuId === menu?.MenuId ? (
                              <RefreshCw className="w-3 h-3 animate-spin text-[#042e41]" />
                            ) : isAllowed ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <XCircle className="w-3 h-3 text-rose-600" />
                            )}
                            <span>{isAllowed ? 'Allowed' : 'Not Allowed'}</span>
                            <ChevronDown
                              className={`w-3 h-3 transition-transform duration-200 ${
                                openPermissionMenuId === menu?.MenuId ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          {/* Submenu Dropdown */}
                          {openPermissionMenuId === menu?.MenuId && (
                            <div className="absolute right-0 sm:left-1/2 sm:-translate-x-1/2 top-full mt-1.5 z-50 w-36 bg-white border border-slate-200 rounded-xl shadow-xl p-1 text-left animate-in fade-in zoom-in-95 duration-100">
                              <div className="px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 mb-1">
                                Change Permission
                              </div>

                              {/* Option: Allowed */}
                              <button
                                type="button"
                                onClick={() => handleUpdatePermissionStatus(menu, true)}
                                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                  isAllowed
                                    ? 'bg-emerald-50 text-emerald-800'
                                    : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-700'
                                }`}
                              >
                                <span className="flex items-center gap-2">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Allowed</span>
                                </span>
                                {isAllowed && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                              </button>

                              {/* Option: Not Allowed */}
                              <button
                                type="button"
                                onClick={() => handleUpdatePermissionStatus(menu, false)}
                                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                  !isAllowed
                                    ? 'bg-rose-50 text-rose-800'
                                    : 'text-slate-700 hover:bg-rose-50 hover:text-rose-700'
                                }`}
                              >
                                <span className="flex items-center gap-2">
                                  <XCircle className="w-3.5 h-3.5 text-rose-600" />
                                  <span>Not Allowed</span>
                                </span>
                                {!isAllowed && <Check className="w-3.5 h-3.5 text-rose-600" />}
                              </button>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* IsActive Switch */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isActive}
                            disabled={togglingActiveMenuId === menu?.MenuId}
                            onClick={() => handleToggleIsActive(menu)}
                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed ${
                              isActive ? 'bg-emerald-600' : 'bg-slate-300'
                            }`}
                            title={`Click to mark as ${isActive ? 'Inactive' : 'Active'}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`pointer-events-none inline-flex items-center justify-center h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                isActive ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            >
                              {togglingActiveMenuId === menu?.MenuId ? (
                                <RefreshCw className="w-2.5 h-2.5 text-[#042e41] animate-spin" />
                              ) : null}
                            </span>
                          </button>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider ${
                              isActive ? 'text-emerald-700' : 'text-slate-400'
                            }`}
                          >
                            {isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </td>

                      {/* Permission ID */}
                      {/* <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">
                        {menu?.PermissionId ? `#${menu.PermissionId}` : '—'}
                      </td> */}

                      {/* Created Date */}
                      <td className="py-3.5 px-4 text-slate-500 text-[11px] whitespace-nowrap">
                        <div className="flex items-center gap-1 text-slate-600">
                          <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{formatDateTime(menu?.CreatedDate) || '—'}</span>
                        </div>
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditMenu(menu)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 addButton cursor-pointer"
                            title="Edit this menu"
                          >
                            <Edit className="w-3.5 h-3.5 text-white" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteMenu(menu)}
                            disabled={deletingMenuId === (menu?.MenuId ?? menu?.menuId)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer text-xs font-semibold disabled:opacity-50"
                            title="Delete this menu"
                          >
                            {deletingMenuId === (menu?.MenuId ?? menu?.menuId) ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                            <span>Delete</span>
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

        {/* Table Footer */}
        {filteredMenus.length > 0 && (
          <div className="py-3 px-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing <strong>{filteredMenus.length}</strong> of{' '}
              <strong>{menuPermissions.length}</strong> menu item
              {menuPermissions.length === 1 ? '' : 's'}
            </span>
            {selectedUserId && (
              <span className="font-mono text-[11px] text-slate-400">
                Data loaded via:{' '}
                <code className="text-[#042e41]">getSideBarMenuApi({selectedUserId})</code>
              </span>
            )}
          </div>
        )}
      </div>

      {/* ============================================================
          CREATE / EDIT SIDEBAR MENU MODAL
          ============================================================ */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingMenu ? 'Update Sidebar Menu' : 'Add New Sidebar Menu'}
        subtitle={
          editingMenu
            ? `Edit menu properties for "${editingMenu.MenuName || 'Selected Menu'}"`
            : 'Configure a new sidebar navigation menu master'
        }
        maxWidth="max-w-5xl"
      >
        <CreateSideBarmenu
          onClose={handleCloseModal}
          onSuccess={() => {
            refetchMenus();
          }}
          editData={editingMenu}
        />
      </Modal>

      {/* ============================================================
          MANAGE SIDEBAR MODAL (ALLOW SIDEBAR MENU)
          ============================================================ */}
      <Modal
        isOpen={isManageSidebarOpen}
        onClose={() => setIsManageSidebarOpen(false)}
        title="Manage Sidebar"
        subtitle={
          selectedAdmin
            ? `Manage sidebar menu permissions for ${
                selectedAdmin?.EmployeeName ||
                `${selectedAdmin?.firstName || ''} ${selectedAdmin?.lastName || ''}`.trim() ||
                'Selected Admin'
              }`
            : 'Configure allowed sidebar menus for employee'
        }
        maxWidth="max-w-4xl"
      >
        <AllowSidebarMenu
          selectedEmployee={selectedAdmin}
          employee={selectedAdmin}
          onClose={() => setIsManageSidebarOpen(false)}
          onSuccess={() => {
            refetchMenus();
          }}
        />
      </Modal>

      {/* ============================================================
          ASSIGNED USERS WARNING MODAL (AUTO-CLOSES IN 15S)
          ============================================================ */}
      <Modal
        isOpen={Boolean(assignedUsersModalData)}
        onClose={() => setAssignedUsersModalData(null)}
        title="Cannot Delete Menu"
        subtitle={assignedUsersModalData?.message || 'This menu is currently assigned to users.'}
        maxWidth="max-w-3xl"
      >
        <div className="space-y-4">
          {/* Warning Banner with Live Countdown */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-amber-900">
                  Menu: &quot;{assignedUsersModalData?.menuName}&quot; (ID: #
                  {assignedUsersModalData?.menuId})
                </h4>
                <p className="text-xs text-amber-800 mt-0.5">
                  {assignedUsersModalData?.message ||
                    'Cannot delete this menu because it is assigned to users.'}
                </p>
              </div>
            </div>

            {/* Live Countdown Badge */}
            <div className="flex items-center gap-2 self-end sm:self-center shrink-0 bg-white border border-amber-200 px-3 py-1.5 rounded-lg shadow-2xs">
              <Clock className="w-4 h-4 text-amber-600 animate-pulse" />
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 block leading-tight">
                  Auto-close in
                </span>
                <span className="text-xs font-bold text-amber-700">{countdownSeconds}s</span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-amber-500 h-1.5 transition-all duration-1000 ease-linear rounded-full"
              style={{ width: `${(countdownSeconds / 15) * 100}%` }}
            />
          </div>

          {/* Assigned Users Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                Assigned Users ({assignedUsersModalData?.assignedUsers?.length || 0})
              </span>
              <span className="text-[11px] text-slate-400">
                Remove permission from these users first to delete
              </span>
            </div>

            <div className="max-h-72 overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-slate-50/95 border-b border-slate-200 text-slate-600 uppercase text-[10px] tracking-wider font-bold">
                  <tr>
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">User / Email</th>
                    <th className="py-2.5 px-3 text-center">User ID</th>
                    <th className="py-2.5 px-3 text-center">Permission Status</th>
                    <th className="py-2.5 px-3">Assigned Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {assignedUsersModalData?.assignedUsers?.map((u, idx) => (
                    <tr key={u.PermissionId || u.UserId || idx} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-3 text-slate-400 font-mono text-[11px]">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-[#042e41]/10 text-[#042e41] flex items-center justify-center font-bold text-xs shrink-0">
                            {u.UserName?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <div>
                            <span className="font-semibold text-slate-800 block text-xs">
                              {u.UserName || 'User'}
                            </span>
                            <span className="text-[11px] text-slate-400 block font-mono">
                              {u.Email || '—'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono text-xs text-[#042e41] font-semibold">
                        #{u.UserId}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            u.IsAllowed
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {u.IsAllowed ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <XCircle className="w-3 h-3 text-rose-600" />
                          )}
                          <span>{u.IsAllowed ? 'Allowed' : 'Denied'}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 text-[11px] font-mono whitespace-nowrap">
                        {formatDateTime(u.PermissionCreatedDate) || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal Footer Controls */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <span className="text-xs text-slate-400">
              Window will auto-close in{' '}
              <strong className="text-slate-700">{countdownSeconds}s</strong>
            </span>
            <button
              type="button"
              onClick={() => setAssignedUsersModalData(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 text-white hover:bg-slate-900 transition-colors text-xs font-semibold cursor-pointer shadow-xs"
            >
              <X className="w-4 h-4" />
              <span>Close Now</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default PageMenuMaster;
