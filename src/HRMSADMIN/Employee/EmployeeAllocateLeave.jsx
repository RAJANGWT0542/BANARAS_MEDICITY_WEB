import React, { useEffect, useState, useMemo } from 'react';
import {
  Search,
  Users,
  Building2,
  Briefcase,
  Loader2,
  Plus,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

import { formatDate } from '../../utils/dateUtils';
import { allemployeesForAllocateLeaveApi, getDepartmentByEmployeeIdApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import AllocateLeave from './AllocateLeave';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';

const EmployeeAllocateLeave = () => {
  const {
    user,
    globalSearch,
    setGlobalSearch,
    selectedDepartmentIds,
    selectedDepartments,
    assignedDepartmentIds,
    selectedBranchIds,
    allBranchesList,
    refreshKey,
  } = useAuth();

  const roleName = user?.RoleName ?? user?.roleName ?? '';
  const roleLower = String(roleName).trim().toLowerCase();
  const isSuperAdmin = roleLower === 'super admin';
  const isAdmin = roleLower === 'admin';

  // Fetch departments used in TopNav (via getDepartmentByEmployeeIdApi)
  const [topNavDepartments, setTopNavDepartments] = useState([]);
  const [loadingDepartments, setLoadingDepartments] = useState(false);

  useEffect(() => {
    const empId = user?.EmployeeId || user?.employeeId;
    if (!empId) {
      setTopNavDepartments([]);
      return;
    }

    let isMounted = true;
    setLoadingDepartments(true);

    getDepartmentByEmployeeIdApi(empId)
      .then((res) => {
        if (!isMounted) return;
        const list = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.data?.departments)
            ? res.data.departments
            : Array.isArray(res)
              ? res
              : [];
        setTopNavDepartments(list);
      })
      .catch((err) => {
        console.error('Error fetching TopNav departments for allocate leave:', err);
        if (isMounted) setTopNavDepartments([]);
      })
      .finally(() => {
        if (isMounted) setLoadingDepartments(false);
      });

    return () => {
      isMounted = false;
    };
  }, [user?.EmployeeId, user?.employeeId]);

  // All department IDs from TopNav as comma-separated string (e.g. "8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,24,23")
  const allTopNavDeptIds = useMemo(() => {
    if (!Array.isArray(topNavDepartments) || topNavDepartments.length === 0) return null;
    return topNavDepartments
      .map((d) => d?.DepartmentId ?? d?.departmentId)
      .filter((id) => id != null && String(id).trim() !== '')
      .map(String)
      .join(',');
  }, [topNavDepartments]);

  // Get departmentIds selected from TopNav (if user filtered in TopNav), or fallback to all TopNav departments on page load
  const departmentIds = useMemo(() => {
    if (selectedDepartmentIds) return selectedDepartmentIds;
    if (Array.isArray(selectedDepartments) && selectedDepartments.length > 0) {
      const ids = selectedDepartments
        .map((d) => d?.DepartmentId ?? d?.departmentId)
        .filter((id) => id != null && String(id).trim() !== '')
        .map(String);
      if (ids.length > 0) return ids.join(',');
    }
    // When page is loaded or 'All Departments' is chosen in TopNav, use all department IDs from TopNav
    if (allTopNavDeptIds) return allTopNavDeptIds;
    if (assignedDepartmentIds) return assignedDepartmentIds;
    const userDept = user?.DepartmentId ?? user?.departmentId;
    return userDept != null && String(userDept).trim() !== '' ? String(userDept) : null;
  }, [
    selectedDepartmentIds,
    selectedDepartments,
    allTopNavDeptIds,
    assignedDepartmentIds,
    user?.DepartmentId,
    user?.departmentId,
  ]);

  // Get branchIds selected from TopNav or fallback to user.BranchId or allBranchesList
  const branchIds = useMemo(() => {
    if (selectedBranchIds) return selectedBranchIds;
    const bId = user?.BranchId ?? user?.branchId ?? user?.BranchIds ?? user?.branchIds;
    if (bId != null && String(bId).trim() !== '') return String(bId);
    if (Array.isArray(allBranchesList) && allBranchesList.length > 0) {
      const ids = allBranchesList
        .map((b) => b?.BranchId ?? b?.branchId)
        .filter((id) => id != null && String(id).trim() !== '')
        .map((id) => String(id));
      if (ids.length > 0) return ids.join(',');
    }
    return null;
  }, [selectedBranchIds, user, allBranchesList]);

  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [allocateLeaveModal, setAllocateLeaveModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');

  // Pagination state: default 50 as requested, API called on page size change
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Reset to page 1 when top-level filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [branchIds, departmentIds, allTopNavDeptIds]);

  // =========================================================
  // GET EMPLOYEE LIST (runs on page load & when branch/dept/page/pageSize changes)
  // =========================================================
  useEffect(() => {
    getAllocateLeaveListEmployee(currentPage, pageSize);
  }, [branchIds, departmentIds, allTopNavDeptIds, refreshKey, currentPage, pageSize]);

  const getAllocateLeaveListEmployee = async (page = currentPage, size = pageSize) => {
    const effectiveBranchIds =
      branchIds ||
      selectedBranchIds ||
      (user?.BranchId != null ? String(user.BranchId) : null) ||
      (user?.branchId != null ? String(user.branchId) : null);

    const effectiveDeptIds =
      departmentIds ||
      selectedDepartmentIds ||
      allTopNavDeptIds ||
      (isSuperAdmin ? null : assignedDepartmentIds) ||
      null;

    const effectiveRoleName =
      roleName ||
      user?.RoleName ||
      user?.roleName ||
      (isSuperAdmin ? 'Super Admin' : isAdmin ? 'Admin' : null);

    setLoading(true);

    try {
      const payload = {
        branchIds: effectiveBranchIds || null,
        departmentIds: effectiveDeptIds || null,
        pageNumber: page,
        pageSize: size,
        year: new Date().getFullYear(),
        roleName: effectiveRoleName,
      };

      console.log('Fetching Employee Allocate Leave with payload:', payload);

      const response = await allemployeesForAllocateLeaveApi(payload);

      console.log('Employee Allocate Leave List:', response);

      // Extract pagination info from response
      const paginationInfo =
        response?.data?.pagination ||
        response?.data?.Pagination ||
        response?.pagination ||
        response?.Pagination ||
        null;

      const rawTotalRecords = paginationInfo?.TotalRecords ?? paginationInfo?.totalRecords ?? 0;

      const rawTotalPages = paginationInfo?.TotalPages ?? paginationInfo?.totalPages ?? 1;

      // 1. Extract employees list from polymorphic response
      const rawEmployees = Array.isArray(response?.data?.employees)
        ? response.data.employees
        : Array.isArray(response?.employees)
          ? response.employees
          : Array.isArray(response?.data?.Employees)
            ? response.data.Employees
            : Array.isArray(response?.Employees)
              ? response.Employees
              : Array.isArray(response?.data?.records)
                ? response.data.records
                : Array.isArray(response?.records)
                  ? response.records
                  : Array.isArray(response?.data?.data)
                    ? response.data.data
                    : Array.isArray(response?.Data)
                      ? response.Data
                      : Array.isArray(response?.data?.Data)
                        ? response.data.Data
                        : Array.isArray(response?.data)
                          ? response.data
                          : Array.isArray(response)
                            ? response
                            : [];

      // 2. Extract leaveDetails list from response
      const rawLeaveDetails = Array.isArray(response?.data?.leaveDetails)
        ? response.data.leaveDetails
        : Array.isArray(response?.leaveDetails)
          ? response.leaveDetails
          : Array.isArray(response?.data?.LeaveDetails)
            ? response.data.LeaveDetails
            : Array.isArray(response?.LeaveDetails)
              ? response.LeaveDetails
              : [];

      // 3. Group leaveDetails by EmployeeId
      const leavesByEmpId = {};
      rawLeaveDetails.forEach((leave) => {
        const empId = leave?.EmployeeId ?? leave?.employeeId;
        if (empId != null) {
          const key = String(empId);
          if (!leavesByEmpId[key]) {
            leavesByEmpId[key] = [];
          }
          leavesByEmpId[key].push(leave);
        }
      });

      // 4. Merge leaveDetails into each employee object safely
      const safeList = rawEmployees.map((emp) => {
        const empId = String(emp?.EmployeeId ?? emp?.employeeId ?? '');
        let existingLeaves = [];
        const rawEmpLeaves = emp?.LeaveDetails ?? emp?.leaveDetails;
        if (Array.isArray(rawEmpLeaves)) {
          existingLeaves = rawEmpLeaves;
        } else if (typeof rawEmpLeaves === 'string' && rawEmpLeaves.trim()) {
          try {
            const parsed = JSON.parse(rawEmpLeaves);
            if (Array.isArray(parsed)) existingLeaves = parsed;
          } catch {}
        }

        const matchedLeaves =
          leavesByEmpId[empId] && leavesByEmpId[empId].length > 0
            ? leavesByEmpId[empId]
            : existingLeaves;

        return {
          ...emp,
          LeaveDetails: matchedLeaves,
          leaveDetails: matchedLeaves,
        };
      });

      setData(safeList);
      setFilteredData(safeList);
      setTotalRecords(rawTotalRecords > 0 ? rawTotalRecords : safeList.length);
      setTotalPages(
        rawTotalPages > 0 ? rawTotalPages : Math.max(1, Math.ceil(safeList.length / size))
      );
    } catch (error) {
      console.error('Error fetching employee list:', error);

      setData([]);
      setFilteredData([]);
      setTotalRecords(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // PAGINATION HANDLERS
  // =========================================================
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    setExpandedId(null);
  };

  const handlePageSizeChange = (newSize) => {
    const size = Number(newSize);
    setPageSize(size);
    setCurrentPage(1);
    setExpandedId(null);
  };

  // When 500+ is selected, Next button adds 100 dynamically on each click (500 -> 600 -> 700...)
  const handleNextIncrement = () => {
    const nextSize = (Number(pageSize) || 500) + 100;
    setPageSize(nextSize);
    setCurrentPage(1);
    setExpandedId(null);
  };

  const dynamicPageSizeOptions = useMemo(() => {
    const base = [10, 25, 50, 100, 250, 500];
    if (pageSize >= 500 && !base.includes(pageSize)) {
      return [...base, pageSize].sort((a, b) => a - b);
    }
    return base;
  }, [pageSize]);

  const effectiveTotalItems =
    globalSearch || activeFilter !== 'all'
      ? filteredData.length
      : totalRecords > 0
        ? totalRecords
        : data.length;

  const effectiveTotalPages =
    globalSearch || activeFilter !== 'all'
      ? Math.max(1, Math.ceil(effectiveTotalItems / pageSize))
      : totalPages > 0
        ? totalPages
        : Math.max(1, Math.ceil(effectiveTotalItems / pageSize));

  // =========================================================
  // TOGGLE ACCORDION
  // =========================================================
  const toggleAccordion = (employeeId) => {
    if (employeeId == null) return;
    setExpandedId((prev) => (String(prev) === String(employeeId) ? null : employeeId));
  };

  // =========================================================
  // FILTER & GLOBAL SEARCH
  // =========================================================
  useEffect(() => {
    applyFiltersAndSearch();
  }, [data, globalSearch, activeFilter]);

  const applyFiltersAndSearch = () => {
    if (!Array.isArray(data) || data.length === 0) {
      setFilteredData([]);
      return;
    }

    let filtered = [...data];

    // Filter by type / status
    switch (activeFilter) {
      case 'active':
        filtered = filtered.filter(
          (emp) => emp.EmployeeIsActive === true || emp.employeeIsActive === true
        );
        break;

      case 'inactive':
        filtered = filtered.filter(
          (emp) => emp.EmployeeIsActive === false || emp.employeeIsActive === false
        );
        break;

      case 'permanent':
        filtered = filtered.filter(
          (emp) => (emp.EmployeeType || emp.employeeType)?.toLowerCase() === 'permanent'
        );
        break;

      case 'contract':
        filtered = filtered.filter(
          (emp) => (emp.EmployeeType || emp.employeeType)?.toLowerCase() === 'contract'
        );
        break;

      default:
        break;
    }

    // Global Search filter
    const query = globalSearch?.trim()?.toLowerCase() || '';
    if (query) {
      filtered = filtered.filter((employee) => {
        const name =
          employee.EmployeeName ||
          employee.employeeName ||
          [employee.FirstName, employee.MiddleName, employee.LastName].filter(Boolean).join(' ') ||
          employee.firstName ||
          '';
        const code = employee.EmployeeCode || employee.employeeCode || '';
        const dept = employee.DepartmentName || employee.departmentName || '';
        const desig = employee.DesignationName || employee.designationName || '';
        const branch = employee.BranchName || employee.branchName || '';
        const offEmail = employee.OfficialEmail || employee.officialEmail || '';
        const userEmail = employee.UserEmail || employee.userEmail || '';
        const mobile = employee.MobileNo ?? employee.mobileNo ?? '';
        const empType = employee.EmployeeType || employee.employeeType || '';
        const empStatus = employee.EmploymentStatus || employee.employmentStatus || '';

        return (
          name.toLowerCase().includes(query) ||
          code.toLowerCase().includes(query) ||
          dept.toLowerCase().includes(query) ||
          desig.toLowerCase().includes(query) ||
          branch.toLowerCase().includes(query) ||
          offEmail.toLowerCase().includes(query) ||
          userEmail.toLowerCase().includes(query) ||
          String(mobile).includes(query) ||
          empType.toLowerCase().includes(query) ||
          empStatus.toLowerCase().includes(query)
        );
      });
    }

    setFilteredData(filtered);
  };

  const applyFilter = (filterType) => {
    setActiveFilter(filterType);
    setExpandedId(null);
  };

  // =========================================================
  // HELPER: SAFELY EXTRACT LEAVES ARRAY
  // =========================================================
  const getEmployeeLeaves = (employee) => {
    const raw = employee?.LeaveDetails ?? employee?.leaveDetails;
    if (Array.isArray(raw)) return raw;
    if (typeof raw === 'string' && raw.trim()) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
    }
    return [];
  };

  // =========================================================
  // GET LEAVE BALANCE
  // =========================================================
  const getLeaveBalance = (employee) => {
    const list = getEmployeeLeaves(employee);
    if (list.length > 0) {
      const leave = list[0];
      return (
        leave?.RemainingLeaves ??
        leave?.remainingLeaves ??
        leave?.OpeningBalance ??
        leave?.openingBalance ??
        0
      );
    }

    return 0;
  };

  // =========================================================
  // GET LEAVE NAME
  // =========================================================
  const getLeaveName = (employee) => {
    const list = getEmployeeLeaves(employee);
    if (list.length > 0) {
      return (
        list[0]?.LeaveName ||
        list[0]?.leaveName ||
        list[0]?.LeaveCode ||
        list[0]?.leaveCode ||
        'N/A'
      );
    }

    return 'N/A';
  };

  // =========================================================
  // STATUS COLOR
  // =========================================================
  const getStatusColor = (status) => {
    if (!status) return '#9ca3af';

    const lowerStatus = status.toLowerCase();

    if (lowerStatus === 'active' || lowerStatus === 'permanent') {
      return '#22c55e';
    }

    if (lowerStatus === 'inactive' || lowerStatus === 'terminated') {
      return '#ef4444';
    }

    if (lowerStatus === 'probation') {
      return '#eab308';
    }

    return '#9ca3af';
  };

  // =========================================================
  // IMAGE SOURCE
  // =========================================================
  const getImageSrc = (employee) => {
    const photo = employee?.ProfilePhoto || employee?.profilePhoto;
    if (!photo) {
      return null;
    }

    if (photo.startsWith('data:image')) {
      return photo;
    }

    if (photo.startsWith('/9j/')) {
      return `data:image/jpeg;base64,${photo}`;
    }

    if (photo.startsWith('iVBORw0KGgo')) {
      return `data:image/png;base64,${photo}`;
    }

    return photo;
  };

  // =========================================================
  // TABLE ROW
  // =========================================================
  const TableRow = ({ employee, isExpanded, onToggle, onAllocate }) => {
    const [imageError, setImageError] = useState(false);

    const empId = employee?.EmployeeId ?? employee?.employeeId;
    const empName =
      employee?.EmployeeName ||
      employee?.employeeName ||
      [employee?.FirstName, employee?.MiddleName, employee?.LastName].filter(Boolean).join(' ') ||
      employee?.firstName ||
      'N/A';
    const empCode = employee?.EmployeeCode || employee?.employeeCode || 'N/A';
    const desigName = employee?.DesignationName || employee?.designationName || 'N/A';
    const branchName = employee?.BranchName || employee?.branchName || 'N/A';
    const empStatus =
      employee?.EmploymentStatus ||
      employee?.employmentStatus ||
      (employee?.EmployeeIsActive || employee?.employeeIsActive ? 'Active' : 'Inactive');
    const isActive = employee?.EmployeeIsActive ?? employee?.employeeIsActive ?? true;
    const empPhoto = getImageSrc(employee);

    // Department Display (parsing DepartmentList if present)
    const deptDisplay = useMemo(() => {
      if (employee?.DepartmentList) {
        try {
          const list =
            typeof employee.DepartmentList === 'string'
              ? JSON.parse(employee.DepartmentList)
              : employee.DepartmentList;
          if (Array.isArray(list) && list.length > 0) {
            const names = list
              .map((d) => d.DepartmentName || d.departmentName)
              .filter(Boolean)
              .join(', ');
            if (names) return names;
          }
        } catch (e) {
          // ignore
        }
      }
      return employee?.DepartmentName || employee?.departmentName || '';
    }, [employee]);

    const initial =
      employee?.FirstName?.charAt(0) ||
      employee?.firstName?.charAt(0) ||
      employee?.EmployeeName?.charAt(0) ||
      employee?.employeeName?.charAt(0) ||
      'E';

    const statusHex = getStatusColor(empStatus);

    return (
      <>
        {/* Main Row */}
        <tr className="hover:bg-gray-50 transition-colors">
          {/* Employee */}
          <td className="px-4 py-3">
            <div className="flex items-center">
              <div className="h-14 w-14 rounded-full flex items-center justify-center bg-[#042E41] border-1 border-[#042E41]/20 mr-3 flex-shrink-0 overflow-hidden">
                {empPhoto && !imageError ? (
                  <img
                    src={empPhoto}
                    alt={empName}
                    className="h-full w-full rounded-full object-cover"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <span className="font-bold text-xs uppercase !text-white">{initial}</span>
                )}
              </div>

              <div>
                <div className="font-medium text-gray-900 capitalize">{empName}</div>

                <div className="text-gray-500 text-xs">{empCode}</div>
              </div>
            </div>
          </td>

          {/* Department */}
          <td className="px-4 py-3 text-sm flex flex-col text-gray-700">
            <span className="font-medium text-gray-800">{deptDisplay}</span>
            <span className="text-xs text-gray-500">{desigName}</span>
          </td>

          {/* Branch */}
          {/* <td className="px-4 py-3 text-gray-700 text-xs">{branchName}</td> */}

          {/* Status */}
          <td className="px-4 py-3">
            <div className="flex items-center">
              <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: statusHex }} />

              <span
                className={`text-xs font-medium ${isActive ? 'text-green-600' : 'text-red-600'}`}
              >
                {isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </td>

          {/* Leave Balance */}
          <td className="px-4 py-3">
            {(() => {
              const leaves = getEmployeeLeaves(employee);
              if (Array.isArray(leaves) && leaves.length > 1) {
                return (
                  <div className="flex flex-wrap gap-1">
                    {leaves.map((leave, lIdx) => (
                      <span
                        key={leave?.BalanceId || leave?.balanceId || lIdx}
                        className="inline-flex items-center text-xs bg-yellow-50 text-yellow-800 border border-yellow-200 px-1.5 py-0.5 rounded"
                      >
                        <span className="text-yellow-600 font-bold mr-1">
                          {leave?.RemainingLeaves ??
                            leave?.remainingLeaves ??
                            leave?.OpeningBalance ??
                            leave?.openingBalance ??
                            0}
                        </span>
                        <span className="text-gray-500 text-[11px]">
                          ({leave?.LeaveCode || leave?.LeaveName || 'N/A'})
                        </span>
                      </span>
                    ))}
                  </div>
                );
              }
              return (
                <div>
                  <span className="text-yellow-600 font-bold">{getLeaveBalance(employee)}</span>

                  <span className="text-gray-400 text-xs ml-1">({getLeaveName(employee)})</span>
                </div>
              );
            })()}
          </td>

          {/* Allocate */}
          <td className="px-4 py-3 text-center">
            <button
              type="button"
              className="px-3 py-1.5 addButton mx-auto text-xs"
              onClick={() => onAllocate(employee)}
            >
              <span>Allocate</span>
            </button>
          </td>

          {/* Expand */}
          <td className="px-4 py-3 text-center">
            <button
              type="button"
              className="p-1.5 hover:bg-gray-100 rounded-full transition-colors pointer"
              onClick={() => onToggle(empId)}
            >
              {isExpanded ? (
                <ChevronUp size={18} className="text-gray-500" />
              ) : (
                <ChevronDown size={18} className="text-gray-500" />
              )}
            </button>
          </td>
        </tr>

        {/* Expanded Row */}
        {isExpanded && (
          <tr>
            <td colSpan="8" className="px-4 py-3 bg-gray-50">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                {/* Joining Date */}
                <div>
                  <p className="text-gray-400 text-xs">Joining Date</p>

                  <p className="text-gray-900">
                    {formatDate(employee?.JoiningDate || employee?.joiningDate) || 'N/A'}
                  </p>
                </div>

                {/* Employee Type */}
                <div>
                  <p className="text-gray-400 text-xs">Employee Type</p>
                  <p className="text-gray-900">
                    {employee?.EmployeeType || employee?.employeeType || 'N/A'}
                  </p>
                </div>

                {/* Email */}
                <div>
                  <p className="text-gray-400 text-xs">Email</p>
                  <p className="text-gray-900 truncate">
                    {employee?.OfficialEmail ||
                      employee?.officialEmail ||
                      employee?.UserEmail ||
                      employee?.userEmail ||
                      'N/A'}
                  </p>
                </div>

                {/* Mobile */}
                <div>
                  <p className="text-gray-400 text-xs">Mobile</p>
                  <p className="text-gray-900">
                    {employee?.MobileNo || employee?.mobileNo || 'N/A'}
                  </p>
                </div>

                {/* Gender */}
                <div>
                  <p className="text-gray-400 text-xs">Gender</p>
                  <p className="text-gray-900">{employee?.Gender || employee?.gender || 'N/A'}</p>
                </div>

                {/* PAN */}
                {(employee?.PANNo || employee?.panNo) && (
                  <div>
                    <p className="text-gray-400 text-xs">PAN</p>
                    <p className="text-gray-900">{employee.PANNo || employee.panNo}</p>
                  </div>
                )}

                {/* Aadhaar */}
                {(employee?.AadhaarNo || employee?.aadhaarNo) && (
                  <div>
                    <p className="text-gray-400 text-xs">Aadhaar</p>

                    <p className="text-gray-900">{employee.AadhaarNo || employee.aadhaarNo}</p>
                  </div>
                )}

                {/* Blood Group */}
                {(employee?.BloodGroup || employee?.bloodGroup) && (
                  <div>
                    <p className="text-gray-400 text-xs">Blood Group</p>

                    <p className="text-gray-900">{employee.BloodGroup || employee.bloodGroup}</p>
                  </div>
                )}

                {/* Marital Status */}
                {(employee?.MaritalStatus || employee?.maritalStatus) && (
                  <div>
                    <p className="text-gray-400 text-xs">Marital Status</p>

                    <p className="text-gray-900">
                      {employee.MaritalStatus || employee.maritalStatus}
                    </p>
                  </div>
                )}

                {/* Leave Details */}
                {(() => {
                  const leaves = getEmployeeLeaves(employee);
                  if (!Array.isArray(leaves) || leaves.length === 0) return null;

                  return (
                    <div className="md:col-span-4 mt-2 pt-3 border-t border-gray-200">
                      <p className="text-gray-400 text-xs font-semibold mb-2">
                        Allocated Leaves (
                        {leaves[0]?.Year || leaves[0]?.year || new Date().getFullYear()}
                        ):
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {leaves.map((leave, lIdx) => (
                          <div
                            key={leave?.BalanceId || leave?.balanceId || lIdx}
                            className="bg-[#042E41]/10 border border-[#042E41] px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                          >
                            <span className="font-medium text-xs text-gray-900">
                              {leave?.LeaveName || leave?.leaveName || leave?.LeaveCode || 'Leave'}:
                            </span>

                            <span className="text-xs text-gray-600">
                              {leave?.OpeningBalance ?? leave?.openingBalance ?? 0} Total /
                              <span className="text-green-600 font-semibold ml-1">
                                {leave?.RemainingLeaves ?? leave?.remainingLeaves ?? 0} Left
                              </span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </td>
          </tr>
        )}
      </>
    );
  };

  return (
    <div className="min-h-screen">
      <div className="mx-auto ">
        <div className="mb-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-3">
            <div>
              <h1 className="text-md font-bold text-gray-900">Allocate Leave </h1>
              <p className="text-gray-500 text-xs mt-0.5">
                Total Employees: {Array.isArray(filteredData) ? filteredData.length : 0}
                {globalSearch && ` (Filtered from ${Array.isArray(data) ? data.length : 0})`}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Company */}
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-white px-3 py-1.5 rounded-lg shadow-sm">
                <Building2 size={16} />

                <span>{user?.CompanyName || 'Company'}</span>
              </div>

              {/* Branch */}
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-white px-3 py-1.5 rounded-lg shadow-sm">
                <Briefcase size={16} />

                <span>{user?.BranchName || 'Branch'}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-1">
            {/* All */}
            <button
              type="button"
              className={`px-3 py-1.5 rounded-full text-xs font-semibold pointer transition-colors ${
                activeFilter === 'all'
                  ? 'bgColor !text-white'
                  : 'bg-[#042E41]/10 textColor hover:bg-[#042E41]/30 '
              }`}
              onClick={() => applyFilter('all')}
            >
              Show All
            </button>

            {/* Active */}
            <button
              type="button"
              className={`px-3 py-1.5 pointer rounded-full text-xs font-semibold transition-colors ${
                activeFilter === 'active'
                  ? 'bg-green-500 text-white'
                  : 'bg-green-50 text-green-600 hover:bg-green-100'
              }`}
              onClick={() => applyFilter('active')}
            >
              Active
            </button>

            {/* Inactive */}
            <button
              type="button"
              className={`px-3 py-1.5 pointer rounded-full text-xs font-semibold transition-colors ${
                activeFilter === 'inactive'
                  ? 'bg-red-500 text-white'
                  : 'bg-red-50 text-red-600 hover:bg-red-100'
              }`}
              onClick={() => applyFilter('inactive')}
            >
              Inactive
            </button>

            {/* Permanent */}
            <button
              type="button"
              className={`px-3 py-1.5 pointer rounded-full text-xs font-semibold transition-colors ${
                activeFilter === 'permanent'
                  ? 'bg-green-600 text-white'
                  : 'bg-green-50 text-green-600 hover:bg-green-100'
              }`}
              onClick={() => applyFilter('permanent')}
            >
              Permanent
            </button>

            {/* Contract */}
            <button
              type="button"
              className={`px-3 py-1.5 pointer rounded-full text-xs font-semibold transition-colors ${
                activeFilter === 'contract'
                  ? 'bg-yellow-600 text-white'
                  : 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100'
              }`}
              onClick={() => applyFilter('contract')}
            >
              Contract
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <Loader2 className="animate-spin text-blue-600 mx-auto mb-4" size={48} />

              <p className="text-gray-600">Loading employees...</p>
            </div>
          </div>
        ) : !Array.isArray(filteredData) || filteredData.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <Users size={48} className="text-gray-400 mx-auto mb-4" />

            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {globalSearch ? 'No matching employees found' : 'No employees found'}
            </h3>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                {/* Table Header */}
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold textColor uppercase tracking-wider">
                      Employee
                    </th>

                    <th className="px-4 py-3 text-left text-xs font-semibold textColor uppercase tracking-wider">
                      Dep/Des
                    </th>

                    {/* <th className="px-4 py-3 text-left text-xs font-semibold textColor uppercase tracking-wider">
                                            Designation
                                        </th> */}

                    {/* <th className="px-4 py-3 text-left text-xs font-semibold textColor uppercase tracking-wider">
                      Branch
                    </th> */}

                    <th className="px-4 py-3 text-left text-xs font-semibold textColor uppercase tracking-wider">
                      Status
                    </th>

                    <th className="px-4 py-3 text-left text-xs font-semibold textColor uppercase tracking-wider">
                      L Balance
                    </th>

                    <th className="px-4 py-3 text-center text-xs font-semibold textColor uppercase tracking-wider">
                      Action
                    </th>

                    <th className="px-4 py-3 text-center text-xs font-semibold textColor uppercase tracking-wider">
                      Expand
                    </th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody className="divide-y divide-gray-200">
                  {Array.isArray(filteredData) &&
                    filteredData.map((employee, idx) => {
                      const empKey = employee?.EmployeeId ?? employee?.employeeId ?? idx;
                      return (
                        <TableRow
                          key={empKey}
                          employee={employee}
                          isExpanded={expandedId != null && String(expandedId) === String(empKey)}
                          onToggle={toggleAccordion}
                          onAllocate={(emp) => {
                            setSelectedEmployee(emp);
                            setAllocateLeaveModal(true);
                          }}
                        />
                      );
                    })}
                </tbody>
              </table>
            </div>

            {/* Pagination at bottom of table */}
            {!loading && (
              <Pagination
                currentPage={currentPage}
                totalPages={effectiveTotalPages}
                totalItems={effectiveTotalItems}
                itemsPerPage={pageSize}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
                pageSizeOptions={dynamicPageSizeOptions}
                itemLabel="employees"
                onNextIncrement={pageSize >= 500 ? handleNextIncrement : null}
                isLoading={loading}
              />
            )}
          </div>
        )}
      </div>

      {/* ALLOCATE LEAVE MODAL */}
      <Modal
        isOpen={allocateLeaveModal}
        onClose={() => {
          setAllocateLeaveModal(false);
          setSelectedEmployee(null);
        }}
        title="Allocate Leave"
      >
        <AllocateLeave
          empData={selectedEmployee}
          onClose={() => {
            setAllocateLeaveModal(false);
            setSelectedEmployee(null);
          }}
          onSuccess={() => {
            setAllocateLeaveModal(false);
            setSelectedEmployee(null);

            if (branchIds) {
              getAllocateLeaveListEmployee(currentPage, pageSize);
            }
          }}
        />
      </Modal>
    </div>
  );
};

export default EmployeeAllocateLeave;
