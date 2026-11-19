import { useState, useMemo, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../../hook/AuthContext';
import {
  allowSelfieApi,
  getAllEmployeeListApi,
  getEmployeeDeatilsByEmployeeId,
  getAllRoles,
  getDepartments,
} from '../../../Api/hrms';
import { calculateProfileCompletion } from '../../utils/employeeUtils';
import CircularProfileProgress from './CircularProfileProgress';
import { FiRefreshCw, FiX, FiUsers, FiEdit2, FiEye, FiUserX, FiUserCheck } from 'react-icons/fi';
import GlobalLoader from '../../components/GlobalLoader';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import UpdateEmployee from './UpdateEmployee';
import EmployeeDetails from './EmployeeDetails';
import ActiveDeactiveEmployee from './ActiveDeactiveEmployee';
import AdminAttendanceMarked from '../Dashboard/AdminAttendanceMarked';
import { FaSyringe } from 'react-icons/fa';
import EmployeeVaccineForm from './EmployeeVaccineForm';
import { Camera, CameraOff, ListOrderedIcon, SettingsIcon } from 'lucide-react';
import { toast } from 'react-toastify';
import EmployeeSettingRoleModal from './EmployeeSettingRoleModal';
import AssignDepartment from './AssignDepartment';

// Helper to safely parse JSON array fields from SP (DepartmentList, Vaccinations)
const parseJsonArray = (val) => {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string' && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

function EmployeeList() {
  const queryClient = useQueryClient();
  const {
    user,
    globalSearch,
    refreshKey,
    allAssignedDepartmentData,
    assignedDepartments,
    assignedDeptsLoaded,
    fetchAssignDepartmentApi,
    selectedDepartment: navSelectedDepartment,
    setSelectedDepartment: setNavSelectedDepartment,
    selectedDepartments: navSelectedDepartments,
    setSelectedDepartments: setNavSelectedDepartments,
    selectedDepartmentIds: navSelectedDepartmentIds,
    assignedDepartmentIds: authAssignedDepartmentIds,
  } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const roleName = user?.RoleName;
  const isAdmin =
    String(roleName || '')
      .trim()
      .toLowerCase() === 'admin';

  // Calculate assigned department IDs for Admin
  const assignedDepartmentIds = useMemo(() => {
    if (!isAdmin) return null;

    const list =
      Array.isArray(assignedDepartments) && assignedDepartments.length > 0
        ? assignedDepartments
        : Array.isArray(allAssignedDepartmentData)
          ? allAssignedDepartmentData.filter(
              (item) =>
                item.IsAssigned === true ||
                item.IsAssigned === 1 ||
                item.IsAssigned === 'true' ||
                item.IsAssigned === '1'
            )
          : [];

    const ids = list
      .map((item) => item.DepartmentId)
      .filter(Boolean)
      .join(',');

    return ids || null;
  }, [isAdmin, assignedDepartments, allAssignedDepartmentData]);

  // Ensure assigned departments are fetched for Admin if not yet loaded
  useEffect(() => {
    if (user?.EmployeeId && isAdmin && !assignedDeptsLoaded) {
      fetchAssignDepartmentApi(user.EmployeeId);
    }
  }, [user?.EmployeeId, isAdmin, assignedDeptsLoaded, fetchAssignDepartmentApi]);

  // Active department filter:
  // 1. If user selected department(s) via TopNav (or in-page synced to AuthContext), use selectedDepartmentIds (comma-separated if multiple).
  // 2. Otherwise, if Admin, use assigned department IDs.
  // 3. Otherwise (Super Admin / default), null (fetch all).
  const navDepartmentId =
    navSelectedDepartmentIds ||
    (navSelectedDepartment?.DepartmentId ? String(navSelectedDepartment.DepartmentId) : null);

  const departmentIds =
    navDepartmentId || authAssignedDepartmentIds || assignedDepartmentIds || null;

  console.log('departmentIds for SP_GetEmployeesBranchWise:', departmentIds);

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isPaginationEnabled, setIsPaginationEnabled] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [selectedRole, setSelectedRole] = useState('All');
  const [editModal, setEditModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employeeDetailsModal, setEmployeeDetailsModal] = useState(false);
  const [selectedEmployeeDetailsId, setSelectedEmployeeDetailsId] = useState(null);
  const [selectedEmployeeDetails, setSelectedEmployeeDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [deactiveModal, setDeactiveModal] = useState(false);
  const [selectedEmployeeForAttendance] = useState(null);
  const [attendanceModal, setAttendanceModal] = useState(false);
  const [showInjectionModal, setShowInjectionModal] = useState(false);
  const [selfieLoadingMap, setSelfieLoadingMap] = useState({});
  const [settingRoleModal, setSettingRoleModal] = useState(false);
  const [selectedEmployeeForRole, setSelectedEmployeeForRole] = useState(null);
  const [assignDepartmentModal, setAssignDepartmentModal] = useState(false);

  // Sync navSelectedDepartments / navSelectedDepartment with local selectedDepartment state
  useEffect(() => {
    if (Array.isArray(navSelectedDepartments) && navSelectedDepartments.length > 1) {
      setSelectedDepartment('Multi');
    } else if (navSelectedDepartment?.DepartmentName) {
      setSelectedDepartment(navSelectedDepartment.DepartmentName);
    } else {
      setSelectedDepartment('All');
    }
    setCurrentPage(1);
  }, [navSelectedDepartment, navSelectedDepartments]);

  // Map of EmployeeId -> percentage value (0 - 100)
  const [completionMap, setCompletionMap] = useState({});
  const completionMapRef = useRef({});

  const [completionLoadingMap, setCompletionLoadingMap] = useState({});
  const completionLoadingRef = useRef({});

  useEffect(() => {
    completionMapRef.current = completionMap;
  }, [completionMap]);

  useEffect(() => {
    completionLoadingRef.current = completionLoadingMap;
  }, [completionLoadingMap]);

  const getEmployeeCompletion = (emp) => {
    if (typeof emp?.ProfileCompletion === 'number') return emp.ProfileCompletion;
    if (typeof emp?.ProfileCompletionPercentage === 'number')
      return emp.ProfileCompletionPercentage;
    if (typeof emp?.CompletionPercentage === 'number') return emp.CompletionPercentage;
    if (typeof emp?.ProfilePercentage === 'number') return emp.ProfilePercentage;
    if (typeof emp?.Percentage === 'number') return emp.Percentage;
    if (completionMap[emp?.EmployeeId] !== undefined) return completionMap[emp?.EmployeeId];
    return null;
  };

  // Compute profile completion percentage from details response data
  const profileCompletion = useMemo(
    () => calculateProfileCompletion(selectedEmployeeDetails),
    [selectedEmployeeDetails]
  );

  // ✅ FIX #1: removed duplicate allemployeeData useState

  // Wait for assigned departments to be ready before querying for Admin users
  const isQueryEnabled = !!user && (!isAdmin || assignedDeptsLoaded);

  // TanStack React Query for fetching employees list
  const {
    data: allemployeeData = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: [
      'employeeList',
      companyId,
      branchId,
      departmentIds,
      roleName,
      isPaginationEnabled,
      itemsPerPage,
      currentPage,
      refreshKey,
    ],
    queryFn: async ({ queryKey }) => {
      const [
        _key,
        _companyId,
        _branchId,
        _deptIds,
        _role,
        _paginationEnabled,
        queryItemsPerPage,
        queryCurrentPage,
      ] = queryKey;

      const currentPageNum = _paginationEnabled ? Math.max(1, Number(queryCurrentPage) || 1) : null;
      const pageSizeNum = _paginationEnabled
        ? Math.min(100, Math.max(1, Number(queryItemsPerPage) || 10))
        : null;

      const payload = {
        companyId: _companyId,
        branchId: _branchId,
        branchIds: _branchId != null ? String(_branchId) : null,
        departmentIds: _deptIds || null,
        roleName: _role,
        pageNumber: currentPageNum,
        pageSize: pageSizeNum,
        applyPagination: _paginationEnabled,
      };

      const response = await getAllEmployeeListApi(payload);
      console.log('Employee Response:', response);
      if (response?.status === 1 || response?.status === '1') {
        let list = [];
        if (Array.isArray(response.data)) {
          list = response.data;
        } else if (Array.isArray(response.data?.employees)) {
          list = response.data.employees;
        } else if (Array.isArray(response.data?.list)) {
          list = response.data.list;
        } else if (Array.isArray(response.data?.data)) {
          list = response.data.data;
        } else if (Array.isArray(response.data?.records)) {
          list = response.data.records;
        } else if (Array.isArray(response)) {
          list = response;
        }

        const paginationObj =
          response?.pagination ??
          response?.Pagination ??
          response?.data?.pagination ??
          response?.data?.Pagination ??
          response?.paginationInfo ??
          response?.PaginationInfo ??
          (Array.isArray(response?.data) &&
          response.data.length > 0 &&
          response.data[0]?.TotalRecords != null
            ? response.data[0]
            : null);

        const totalRecords =
          paginationObj?.TotalRecords ??
          paginationObj?.totalRecords ??
          response?.TotalRecords ??
          response?.totalRecords ??
          response?.TotalCount ??
          response?.totalCount ??
          response?.data?.TotalRecords ??
          response?.data?.totalRecords ??
          response?.data?.TotalCount ??
          response?.data?.totalCount ??
          (Array.isArray(list) && list.length > 0
            ? (list[0]?.TotalRecords ??
              list[0]?.totalRecords ??
              list[0]?.TotalCount ??
              list[0]?.totalCount)
            : undefined);

        const totalPages =
          paginationObj?.TotalPages ??
          paginationObj?.totalPages ??
          response?.TotalPages ??
          response?.totalPages ??
          response?.data?.TotalPages ??
          response?.data?.totalPages ??
          (totalRecords != null && pageSizeNum != null
            ? Math.ceil(Number(totalRecords) / pageSizeNum)
            : 1);

        if (totalRecords !== undefined && totalRecords !== null && !isNaN(Number(totalRecords))) {
          list.totalRecords = Number(totalRecords);
          list.totalCount = Number(totalRecords);
        }

        if (totalPages !== undefined && totalPages !== null && !isNaN(Number(totalPages))) {
          list.totalPages = Number(totalPages);
        }

        return list;
      }
      return [];
    },
    enabled: isQueryEnabled,
  });

  // Helper to invalidate and refresh employees list
  const allEmployeesList = () => {
    if (isAdmin && user?.EmployeeId) {
      fetchAssignDepartmentApi(user.EmployeeId);
    }
    queryClient.invalidateQueries({ queryKey: ['employeeList'] });
  };

  // Fetch all roles for role filter
  const { data: allRoles = [] } = useQuery({
    queryKey: ['allRoles'],
    queryFn: async () => {
      const res = await getAllRoles();
      return Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
    },
  });

  // Fetch master departments list for filter dropdown
  const { data: allDeptsList = [] } = useQuery({
    queryKey: ['allDepartmentsForSelect', companyId, branchId],
    queryFn: async () => {
      if (!companyId || !branchId) return [];
      const res = await getDepartments(companyId, branchId);
      return Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
    },
    enabled: !!companyId && !!branchId,
  });

  const rolesList = useMemo(() => {
    const apiRoleNames = allRoles.map((r) => r.RoleName).filter(Boolean);
    const empRoleNames = Array.isArray(allemployeeData)
      ? allemployeeData.map((e) => e.RoleName).filter(Boolean)
      : [];
    const combined = [...new Set([...apiRoleNames, ...empRoleNames])];
    return ['All', ...combined];
  }, [allRoles, allemployeeData]);

  const departments = useMemo(() => {
    const listFromApi = allDeptsList.map((d) => d.DepartmentName).filter(Boolean);
    const listFromEmp = Array.isArray(allemployeeData)
      ? allemployeeData.map((emp) => emp.DepartmentName).filter(Boolean)
      : [];
    const combined = [...new Set([...listFromApi, ...listFromEmp])].sort();
    return ['All', ...combined];
  }, [allDeptsList, allemployeeData]);

  const getRoleBadgeClasses = (role) => {
    const norm = String(role || '')
      .trim()
      .toLowerCase();
    if (norm === 'super admin') return 'bg-green-400 text-green-950';
    if (norm === 'admin') return 'bg-green-200 text-green-800';
    if (norm === 'employee') return 'bg-amber-200 text-amber-900';
    return 'bg-gray-200 text-gray-800';
  };

  const filteredData = useMemo(() => {
    if (!Array.isArray(allemployeeData)) return [];
    let filtered = allemployeeData;

    // Search filter
    const activeSearch = (globalSearch || searchTerm || '').toLowerCase().trim();
    if (activeSearch) {
      filtered = filtered.filter(
        (emp) =>
          emp.EmployeeName?.toLowerCase().includes(activeSearch) ||
          emp.EmployeeCode?.toLowerCase().includes(activeSearch) ||
          emp.Email?.toLowerCase().includes(activeSearch) ||
          emp.UserEmail?.toLowerCase().includes(activeSearch) ||
          emp.MobileNo?.includes(activeSearch) ||
          emp.DepartmentName?.toLowerCase().includes(activeSearch) ||
          emp.DesignationName?.toLowerCase().includes(activeSearch)
      );
    }

    // Status filter
    if (selectedStatus !== 'All') {
      filtered = filtered.filter(
        (emp) =>
          emp.EmploymentStatus === selectedStatus ||
          (selectedStatus === 'Active' && emp.IsActive === true) ||
          (selectedStatus === 'Inactive' && emp.IsActive === false)
      );
    }

    // Department filter (supports single & multiple TopNav departments, primary or DepartmentList)
    if (Array.isArray(navSelectedDepartments) && navSelectedDepartments.length > 0) {
      const selectedDeptIdsSet = new Set(
        navSelectedDepartments
          .map((d) => d?.DepartmentId ?? d?.departmentId)
          .filter((id) => id != null)
          .map((id) => String(id))
      );
      const selectedDeptNamesSet = new Set(
        navSelectedDepartments
          .map((d) =>
            String(d?.DepartmentName || '')
              .trim()
              .toLowerCase()
          )
          .filter(Boolean)
      );

      filtered = filtered.filter((emp) => {
        if (emp?.DepartmentId != null && selectedDeptIdsSet.has(String(emp.DepartmentId))) {
          return true;
        }
        if (
          emp?.DepartmentName &&
          selectedDeptNamesSet.has(String(emp.DepartmentName).trim().toLowerCase())
        ) {
          return true;
        }
        const depts = parseJsonArray(emp.DepartmentList);
        return depts.some(
          (d) =>
            (d?.DepartmentId != null && selectedDeptIdsSet.has(String(d.DepartmentId))) ||
            (d?.DepartmentName &&
              selectedDeptNamesSet.has(String(d.DepartmentName).trim().toLowerCase()))
        );
      });
    } else if (selectedDepartment !== 'All' && selectedDepartment !== 'Multi') {
      filtered = filtered.filter((emp) => {
        if (emp.DepartmentName === selectedDepartment) return true;
        const depts = parseJsonArray(emp.DepartmentList);
        return depts.some((d) => d?.DepartmentName === selectedDepartment);
      });
    }

    // Role filter
    if (selectedRole !== 'All') {
      filtered = filtered.filter(
        (emp) =>
          String(emp.RoleName || emp.roleName || '')
            .trim()
            .toLowerCase() === selectedRole.trim().toLowerCase()
      );
    }

    return filtered;
  }, [
    allemployeeData,
    globalSearch,
    searchTerm,
    selectedStatus,
    selectedDepartment,
    navSelectedDepartments,
    selectedRole,
  ]);

  const handleEditEmployee = (emp) => {
    setEditModal(true);
    setSelectedEmployee(emp);
  };

  const fetchEmployeeDetails = async (employeeId) => {
    if (!employeeId) return null;
    setDetailsLoading(true);
    try {
      const response = await getEmployeeDeatilsByEmployeeId(employeeId);
      console.log('Employee details response:', response);
      if (response?.status === 1 || response?.status === '1') {
        setSelectedEmployeeDetails(response?.data);
        if (response?.data) {
          const comp = calculateProfileCompletion(response.data);
          setCompletionMap((prev) => ({ ...prev, [employeeId]: comp.percentage }));
        }
        return response?.data;
      } else {
        setSelectedEmployeeDetails(null);
        return null;
      }
    } catch (error) {
      console.error('fetch employee API Error:', error?.response?.data || error?.message);
      setSelectedEmployeeDetails(null);
      return null;
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleViewEmployee = async (emp) => {
    const employeeId = emp?.EmployeeId;
    setSelectedEmployeeDetailsId(employeeId);
    setEmployeeDetailsModal(true);
    if (employeeId) {
      await fetchEmployeeDetails(employeeId);
    }
  };

  const handleEnableDisableEmployee = (emp) => {
    setDeactiveModal(true);
    setSelectedEmployee(emp);
  };

  // Extract server total count and pages from API response (SP section 7)
  const totalServerRecords =
    allemployeeData?.totalRecords ??
    allemployeeData?.totalCount ??
    (Array.isArray(allemployeeData) && allemployeeData[0]?.TotalRecords != null
      ? Number(allemployeeData[0]?.TotalRecords)
      : Array.isArray(allemployeeData) && allemployeeData[0]?.TotalCount != null
        ? Number(allemployeeData[0]?.TotalCount)
        : null);

  const serverTotalPages =
    allemployeeData?.totalPages ??
    (totalServerRecords != null && itemsPerPage > 0
      ? Math.max(1, Math.ceil(totalServerRecords / itemsPerPage))
      : null);

  const hasActiveFilters = Boolean(
    (globalSearch || searchTerm || '').trim() ||
    selectedStatus !== 'All' ||
    (selectedDepartment !== 'All' && selectedDepartment !== 'Multi' && !navDepartmentId) ||
    selectedRole !== 'All'
  );

  const totalItems =
    hasActiveFilters ||
    !isPaginationEnabled ||
    totalServerRecords == null ||
    totalServerRecords <= 0
      ? filteredData.length
      : totalServerRecords;

  // Pagination calculations (SP section 7)
  const totalPages = !isPaginationEnabled
    ? 1
    : !hasActiveFilters && serverTotalPages && serverTotalPages > 0
      ? serverTotalPages
      : Math.max(1, Math.ceil(totalItems / itemsPerPage));

  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  // If server returned a paginated page, use filteredData directly.
  // If pagination is removed (isPaginationEnabled = false), display all filteredData.
  // Otherwise, perform client-side slicing.
  const currentItems = useMemo(() => {
    if (!isPaginationEnabled) {
      return filteredData;
    }
    if (filteredData.length <= itemsPerPage) {
      return filteredData;
    }
    const indexOfLastItem = safeCurrentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    return filteredData.slice(indexOfFirstItem, indexOfLastItem);
  }, [filteredData, safeCurrentPage, itemsPerPage, isPaginationEnabled]);

  // Load profile completion for visible items on the current page (batch limit 25)
  useEffect(() => {
    if (!currentItems || currentItems.length === 0) return;

    const missingEmployees = currentItems
      .filter((emp) => {
        const id = emp?.EmployeeId;
        if (!id) return false;
        if (typeof emp.ProfileCompletion === 'number') return false;
        if (typeof emp.ProfileCompletionPercentage === 'number') return false;
        if (typeof emp.CompletionPercentage === 'number') return false;
        if (typeof emp.ProfilePercentage === 'number') return false;
        if (typeof emp.Percentage === 'number') return false;
        if (completionMapRef.current[id] !== undefined) return false;
        if (completionLoadingRef.current[id]) return false;
        return true;
      })
      .slice(0, 25);

    if (missingEmployees.length === 0) return;

    const missingIds = missingEmployees.map((emp) => emp.EmployeeId);

    setCompletionLoadingMap((prev) => {
      const next = { ...prev };
      missingIds.forEach((id) => {
        next[id] = true;
      });
      return next;
    });

    Promise.all(
      missingIds.map(async (id) => {
        try {
          const res = await getEmployeeDeatilsByEmployeeId(id);
          if ((res?.status === 1 || res?.status === '1') && res?.data) {
            const comp = calculateProfileCompletion(res.data);
            return { id, percentage: comp.percentage };
          }
        } catch (err) {
          console.error(`Failed to calculate profile completion for emp ${id}:`, err);
        }
        return { id, percentage: 0 };
      })
    ).then((results) => {
      setCompletionMap((prev) => {
        const next = { ...prev };
        results.forEach((r) => {
          if (r && r.id) next[r.id] = r.percentage;
        });
        return next;
      });
      setCompletionLoadingMap((prev) => {
        const next = { ...prev };
        missingIds.forEach((id) => delete next[id]);
        return next;
      });
    });
  }, [currentItems]);

  const paginate = (pageNumber) => {
    const page = Number(pageNumber);
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handlePageSizeChange = (newSize) => {
    const size = Number(newSize) || 10;
    setItemsPerPage(size);
    setCurrentPage(1);
  };

  // Reset to page 1 whenever client filters or search terms change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedStatus, selectedDepartment, selectedRole, globalSearch]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedStatus('All');
    setSelectedDepartment('All');
    setSelectedRole('All');
    if (typeof setNavSelectedDepartments === 'function') {
      setNavSelectedDepartments([]);
    } else if (typeof setNavSelectedDepartment === 'function') {
      setNavSelectedDepartment(null);
    }
    setCurrentPage(1);
  };

  const handleDepartmentFilterChange = (e) => {
    const val = e.target.value;
    setSelectedDepartment(val);
    setCurrentPage(1);
    if (val === 'All') {
      if (typeof setNavSelectedDepartment === 'function') {
        setNavSelectedDepartment(null);
      }
    } else {
      const found = allDeptsList.find((d) => d.DepartmentName === val);
      if (typeof setNavSelectedDepartment === 'function') {
        setNavSelectedDepartment(found || { DepartmentName: val });
      }
    }
  };

  const handleInjection = (emp) => {
    setSelectedEmployee(emp);
    setShowInjectionModal(true);
  };

  // ✅ FIX #2, #3, #4, #8: update React Query cache instead of non-existent setters
  const handleToggleAllowSelfie = async (emp) => {
    const employeeId = emp?.EmployeeId;
    if (!employeeId) return;

    const newStatus = !emp.AllowSelfie;
    const payload = {
      employeeIds: String(employeeId),
      allowSelfie: newStatus,
    };

    setSelfieLoadingMap((prev) => ({ ...prev, [employeeId]: true }));
    try {
      const response = await allowSelfieApi(payload);

      // ✅ FIX #8: accept both Status and status
      const ok =
        response?.Status === 1 ||
        response?.Status === '1' ||
        response?.status === 1 ||
        response?.status === '1';

      if (ok) {
        toast.success(
          response?.Message ||
            response?.message ||
            `Selfie permission ${newStatus ? 'allowed' : 'disabled'} for ${
              emp.EmployeeName || 'employee'
            }`
        );

        // ✅ FIX #2 & #3: update React Query cache across any matching employeeList query
        queryClient.setQueriesData({ queryKey: ['employeeList'] }, (old = []) =>
          Array.isArray(old)
            ? old.map((item) =>
                item.EmployeeId === employeeId ? { ...item, AllowSelfie: newStatus } : item
              )
            : old
        );
      } else {
        toast.error(response?.Message || response?.message || 'Failed to update selfie permission');
      }
    } catch (error) {
      console.error('Error updating selfie permission:', error);
      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.Message ||
          error?.message ||
          'Failed to update selfie permission'
      );
    } finally {
      setSelfieLoadingMap((prev) => {
        const next = { ...prev };
        delete next[employeeId];
        return next;
      });
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-md md:text-md font-bold text-gray-800 flex items-center gap-2">
            <FiUsers className="textColor" />
            Employee List
          </h1>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap sm:flex-nowrap min-w-0">
            <p className="text-xs text-gray-500 whitespace-nowrap shrink-0">
              Total Employees: <span className="font-semibold text-gray-700">{totalItems}</span>
            </p>

            {/* Scrollable Selected Departments Container with Max Width */}
            {Array.isArray(navSelectedDepartments) && navSelectedDepartments.length > 0 && (
              <div
                onWheel={(e) => {
                  if (e.deltaY !== 0) {
                    e.currentTarget.scrollLeft += e.deltaY;
                  }
                }}
                className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide py-1 px-1 max-w-full sm:max-w-[280px] md:max-w-[420px] lg:max-w-[560px] xl:max-w-[700px] shrink rounded-lg"
              >
                {navSelectedDepartments.map((dept) => (
                  <span
                    key={dept.DepartmentId || dept.DepartmentName}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-sky-100 text-[#042E41] border border-sky-200 shrink-0 whitespace-nowrap"
                  >
                    Dept: {dept.DepartmentName}
                    <button
                      type="button"
                      onClick={() => {
                        const remaining = navSelectedDepartments.filter(
                          (d) => String(d.DepartmentId) !== String(dept.DepartmentId)
                        );
                        if (typeof setNavSelectedDepartments === 'function') {
                          setNavSelectedDepartments(remaining);
                        } else if (typeof setNavSelectedDepartment === 'function') {
                          setNavSelectedDepartment(remaining.length > 0 ? remaining : null);
                        }
                        if (remaining.length === 0) {
                          setSelectedDepartment('All');
                        }
                        setCurrentPage(1);
                      }}
                      className="hover:text-red-600 transition cursor-pointer"
                      title={`Remove ${dept.DepartmentName} filter`}
                    >
                      <FiX size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="shrink-0">
              {!isPaginationEnabled ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
                  Pagination Removed (All Records)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">
                  Paginated ({itemsPerPage}/page)
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-2">
          <div className="flex flex-wrap md:flex-row gap-3">
            {/* Add / Remove Pagination Toggle Button */}
            <button
              type="button"
              onClick={() => {
                setIsPaginationEnabled((prev) => !prev);
                setCurrentPage(1);
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition shadow-xs cursor-pointer ${
                isPaginationEnabled
                  ? 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  : 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
              }`}
              title={
                isPaginationEnabled
                  ? 'Click to remove pagination and load all employees at once'
                  : 'Click to add pagination'
              }
            >
              <ListOrderedIcon size={14} />
              <span>{isPaginationEnabled ? 'Remove Pagination' : 'Add Pagination'}</span>
            </button>

            {/* Role Filter */}
            {/* <select
              value={selectedRole}
              onChange={(e) => {
                setSelectedRole(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm min-w-[130px]"
             >
              <option value="All">All Roles</option>
              {rolesList
                .filter((r) => r !== 'All')
                .map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
            </select> */}

            {/* Department Filter (synchronized with TopNav) */}
            {/* <select
              value={selectedDepartment}
              onChange={handleDepartmentFilterChange}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm min-w-[150px]"
             >
              {Array.isArray(navSelectedDepartments) && navSelectedDepartments.length > 1 && (
                <option value="Multi" disabled>
                  {navSelectedDepartments.length} Depts Selected
                </option>
              )}
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select> */}

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm min-w-[130px]"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Permanent">Permanent</option>
              <option value="Probation">Probation</option>
            </select>

            {/* Clear Filters */}
            {(searchTerm ||
              selectedStatus !== 'All' ||
              selectedDepartment !== 'All' ||
              selectedRole !== 'All' ||
              navSelectedDepartment) && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-2 px-4 py-2.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              >
                <FiX />
                Clear Filters
              </button>
            )}
          </div>
          <button
            onClick={() => refetch()}
            className="flex items-center gap-2 px-4 py-2 addButton text-white cursor-pointer"
          >
            <FiRefreshCw className={`${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {isLoading || (isAdmin && !assignedDeptsLoaded) ? (
        <GlobalLoader message="Loading employees..." />
      ) : currentItems.length === 0 ? (
        <div className="text-center py-16">
          <FiUsers className="text-6xl text-gray-300 mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-600">No employees found</p>
          <p className="text-sm text-gray-400 mt-1">
            {searchTerm ? 'Try adjusting your search or filters' : 'No employees available'}
          </p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Employee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden lg:table-cell">
                      Dep/Des
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden xl:table-cell">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Profile Completion
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {currentItems.map((emp) => (
                    <tr key={emp.EmployeeId} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          {/* Role Tag - Fixed-width vertical container for pixel-perfect column alignment */}
                          <div className="w-6 shrink-0 flex items-center justify-center">
                            {emp?.RoleName ? (
                              <span
                                style={{
                                  writingMode: 'vertical-rl',
                                  transform: 'rotate(180deg)',
                                }}
                                className={`inline-block text-[9px] font-bold tracking-wider uppercase px-1 py-1 rounded text-center whitespace-nowrap shadow-xs ${getRoleBadgeClasses(
                                  emp.RoleName
                                )}`}
                                title={`Role: ${emp.RoleName}`}
                              >
                                {emp.RoleName}
                              </span>
                            ) : (
                              <div className="w-1.5 h-6 rounded-full bg-gray-200" title="No Role" />
                            )}
                          </div>
                          <div className="w-14 h-14 rounded-full bg-[#042E41] flex items-center justify-center font-medium text-sm shadow-sm overflow-hidden flex-shrink-0">
                            {emp?.ProfileImageBase64 ? (
                              <img
                                src={
                                  emp.ProfileImageBase64.startsWith('data:image')
                                    ? emp.ProfileImageBase64
                                    : `data:image/jpeg;base64,${emp.ProfileImageBase64}`
                                }
                                alt={emp?.EmployeeName || 'Profile'}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="!text-white text-xs empName">
                                {emp?.EmployeeName?.charAt(0)?.toUpperCase() || 'U'}
                              </span>
                            )}
                          </div>
                          {/* Employee Details */}
                          <div
                            className="flex flex-col cursor-pointer"
                            onClick={() => handleViewEmployee(emp)}
                            title="View Employee Details"
                          >
                            <div>
                              <p className="font-medium text-gray-800 text-sm hover:underline">
                                {emp?.EmployeeName?.toUpperCase()}
                              </p>
                              <p className="text-xs text-gray-500">{emp?.Email?.toLowerCase()}</p>
                              <span className="text-[10px]">{emp?.EmployeeCode}</span>
                            </div>
                            <div className="flex flex-row justify-between">
                              <ul className="flex flex-row flex-wrap gap-2">
                                {parseJsonArray(emp?.Vaccinations).map((vaccine, index) => (
                                  <li
                                    key={index}
                                    className="text-[10px] text-yellow-500 flex items-center gap-2 after:content-['•'] after:text-yellow-500 last:after:hidden"
                                  >
                                    {vaccine?.VaccineName}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="flex flex-row justify-between">
                              <ul className="flex flex-row flex-wrap gap-2">
                                {parseJsonArray(emp?.DepartmentList).map((dep, index) => (
                                  <li
                                    key={index}
                                    className="text-[10px] text-green-500 flex items-center gap-2 after:content-['•'] after:text-green-700 last:after:hidden"
                                  >
                                    {dep?.DepartmentName}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap hidden lg:table-cell">
                        <span className="text-sm text-gray-600">{emp.DepartmentName || 'N/A'}</span>
                        <span className="text-sm text-gray-600">
                          {emp.DesignationName || 'N/A'}
                        </span>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap hidden xl:table-cell">
                        <div className="text-sm text-gray-600">
                          <p>{emp.MobileNo}</p>
                          <p className="text-xs text-gray-400">{emp.BranchName}</p>
                        </div>
                      </td>

                      <td className="px-6 py-2.5 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center">
                          {(() => {
                            const val = getEmployeeCompletion(emp);
                            if (val === null) {
                              return (
                                <div className="w-[52px] h-[52px] rounded-full bg-gray-50 border-4 border-gray-100 animate-pulse flex items-center justify-center">
                                  <span className="text-[8px] font-semibold text-gray-400">
                                    ...
                                  </span>
                                </div>
                              );
                            }
                            return (
                              <CircularProfileProgress percentage={val} size={52} strokeWidth={4} />
                            );
                          })()}
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col md:flex-row items-center gap-2">
                          <button
                            onClick={() => handleInjection(emp)}
                            title="Injection"
                            aria-label="Injection"
                            className="addButton flex h-8 w-8 items-center justify-center rounded-md p-0"
                          >
                            <FaSyringe size={16} />
                          </button>
                          <button
                            onClick={() => handleEditEmployee(emp)}
                            title="Edit"
                            aria-label="Edit"
                            className="addButton flex h-8 w-8 items-center justify-center rounded-md p-0"
                          >
                            <FiEdit2 size={16} />
                          </button>

                          {emp?.IsActive && (
                            <button
                              onClick={() => handleViewEmployee(emp)}
                              title="View"
                              aria-label="View"
                              className="addButton flex h-8 w-8 items-center justify-center rounded-md p-0"
                            >
                              <FiEye size={16} />
                            </button>
                          )}

                          <button
                            onClick={() => handleEnableDisableEmployee(emp)}
                            title={emp?.IsActive ? 'Deactivate' : 'Activate'}
                            aria-label={emp?.IsActive ? 'Deactivate' : 'Activate'}
                            className={`flex h-8 w-8 pointer items-center justify-center rounded-lg text-white transition ${
                              emp?.IsActive
                                ? 'bg-red-500 hover:bg-red-600'
                                : 'bg-green-500 hover:bg-green-600'
                            }`}
                          >
                            {emp?.IsActive ? <FiUserX size={16} /> : <FiUserCheck size={16} />}
                          </button>
                          <button
                            onClick={() => handleToggleAllowSelfie(emp)}
                            disabled={Boolean(selfieLoadingMap[emp?.EmployeeId])}
                            title={
                              emp?.AllowSelfie
                                ? 'Selfie Allowed (Click to Disable)'
                                : 'Selfie Not Allowed (Click to Enable)'
                            }
                            aria-label={emp?.AllowSelfie ? 'Disable Selfie' : 'Allow Selfie'}
                            className={`flex h-8 w-8 items-center justify-center rounded-lg text-white transition shadow-xs cursor-pointer ${
                              selfieLoadingMap[emp?.EmployeeId]
                                ? 'bg-gray-400 cursor-not-allowed opacity-75'
                                : emp?.AllowSelfie
                                  ? 'bg-emerald-600 hover:bg-emerald-700'
                                  : 'bg-gray-400 hover:bg-gray-500'
                            }`}
                          >
                            {selfieLoadingMap[emp?.EmployeeId] ? (
                              <FiRefreshCw className="animate-spin" size={14} />
                            ) : emp?.AllowSelfie ? (
                              <Camera size={16} />
                            ) : (
                              <CameraOff size={16} />
                            )}
                          </button>
                          <button
                            onClick={() => {
                              setSettingRoleModal(true);
                              setSelectedEmployeeForRole(emp);
                            }}
                            className="addButton p-2"
                          >
                            <SettingsIcon size={16} />
                          </button>
                          {/* {console.log(emp?.RoleName)} */}
                          {/* {emp?.RoleName==='Super Admin' && */}
                          <button
                            onClick={() => {
                              setAssignDepartmentModal(true);
                              setSelectedEmployeeForRole(emp);
                            }}
                            className="addButton p-2"
                          >
                            <ListOrderedIcon size={16} />
                          </button>
                          {/* } */}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {isPaginationEnabled ? (
            <Pagination
              currentPage={safeCurrentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              onPageChange={paginate}
              onPageSizeChange={handlePageSizeChange}
              pageSizeOptions={[10, 25, 50, 100]}
              itemLabel="employees"
            />
          ) : (
            <div className="px-4 sm:px-6 py-3.5 bg-gray-50/90 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2 text-gray-700">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <p className="text-xs sm:text-sm text-gray-700">
                  Showing <strong>all {totalItems}</strong> employees (Pagination removed)
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsPaginationEnabled(true);
                  setCurrentPage(1);
                }}
                className="px-3.5 py-1.5 text-xs font-semibold text-white addButton rounded-lg transition shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <ListOrderedIcon size={14} />
                <span>Add Pagination</span>
              </button>
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={editModal}
        onClose={() => {
          setEditModal(false);
          allEmployeesList();
        }}
        title="Update Employee Information"
        maxWidth={'max-w-7xl'}
      >
        <UpdateEmployee
          selectedEmployee={selectedEmployee}
          onClose={() => {
            setEditModal(false);
            allEmployeesList();
          }}
        />
      </Modal>

      <Modal
        isOpen={employeeDetailsModal}
        onClose={() => {
          setEmployeeDetailsModal(false);
          setSelectedEmployeeDetails(null);
          setSelectedEmployeeDetailsId(null);
        }}
        title={
          <div className="flex flex-wrap items-center justify-between gap-3 pr-8 w-full">
            <span className="text-base sm:text-lg font-bold text-white">
              {selectedEmployeeDetails?.employee?.EmployeeName
                ? `Employee Details - ${selectedEmployeeDetails.employee.EmployeeName}`
                : 'Employee Details'}
            </span>
            {selectedEmployeeDetails && (
              <div className="flex items-center gap-2.5 bg-white/15 px-3 py-1 rounded-full border border-white/20">
                <span className="text-xs text-white/90 font-medium">Profile:</span>
                <CircularProfileProgress
                  percentage={profileCompletion.percentage}
                  size={42}
                  strokeWidth={3.5}
                />
              </div>
            )}
          </div>
        }
        subtitle={
          selectedEmployeeDetails?.employee?.EmployeeCode
            ? `Emp Code: ${selectedEmployeeDetails.employee.EmployeeCode} • ${profileCompletion.completedCount}/${profileCompletion.totalCount} sections complete (${profileCompletion.percentage}%)`
            : null
        }
        maxWidth={'max-w-7xl'}
      >
        <EmployeeDetails
          EmployeeId={selectedEmployeeDetailsId}
          employeeData={selectedEmployeeDetails}
          loading={detailsLoading}
        />
      </Modal>

      <Modal
        isOpen={deactiveModal}
        onClose={() => setDeactiveModal(false)}
        title={selectedEmployee?.IsActive ? 'Deactivate Employee' : 'Activate Employee'}
        maxWidth={'max-w-3xl'}
      >
        <ActiveDeactiveEmployee
          selectedEmployee={selectedEmployee}
          onClose={() => setDeactiveModal(false)}
          onStatusChange={() => {
            setDeactiveModal(false);
            allEmployeesList();
          }}
        />
      </Modal>

      <Modal
        isOpen={attendanceModal}
        onClose={() => setAttendanceModal(false)}
        title="Employee Attendance"
        maxWidth={'max-w-3xl'}
      >
        <AdminAttendanceMarked
          selectedEmployee={selectedEmployeeForAttendance}
          onClose={() => {
            setAttendanceModal(false);
            allEmployeesList();
          }}
        />
      </Modal>

      <Modal
        isOpen={showInjectionModal}
        onClose={() => {
          setShowInjectionModal(false);
          allEmployeesList();
        }}
        title="Employee Vaccination"
        maxWidth="max-w-5xl"
      >
        <EmployeeVaccineForm
          selectedEmployee={selectedEmployee}
          onClose={() => {
            setShowInjectionModal(false);
            allEmployeesList();
          }}
        />
      </Modal>

      <Modal
        isOpen={settingRoleModal}
        onClose={() => setSettingRoleModal(false)}
        title="Employee Setting Role"
        maxWidth="max-w-4xl"
        subtitle={`Emp Code: ${selectedEmployeeForRole?.EmployeeCode} • ${selectedEmployeeForRole?.EmployeeName}`}
      >
        <EmployeeSettingRoleModal
          employee={selectedEmployeeForRole}
          onClose={() => {
            (setSettingRoleModal(false), allEmployeesList());
          }}
          allemployeeData={allemployeeData}
        />
      </Modal>
      <Modal
        isOpen={assignDepartmentModal}
        onClose={() => setAssignDepartmentModal(false)}
        title="Assign Department"
        maxWidth="max-w-4xl"
        subtitle={`Emp Code: ${selectedEmployeeForRole?.EmployeeCode} • ${selectedEmployeeForRole?.EmployeeName}`}
      >
        <AssignDepartment
          employee={selectedEmployeeForRole}
          onClose={() => {
            (setAssignDepartmentModal(false), allEmployeesList());
          }}
          allemployeeData={allemployeeData}
        />
      </Modal>
    </div>
  );
}

export default EmployeeList;
