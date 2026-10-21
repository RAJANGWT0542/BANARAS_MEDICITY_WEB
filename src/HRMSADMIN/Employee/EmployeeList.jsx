import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../../hook/AuthContext';
import {
  allowSelfieApi,
  getAllEmployeeListApi,
  getEmployeeDeatilsByEmployeeId,
} from '../../../Api/hrms';
import { calculateProfileCompletion } from '../../utils/employeeUtils';
import CircularProfileProgress from './CircularProfileProgress';
import {
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiX,
  FiUsers,
  FiEdit2,
  FiEye,
  FiUserX,
  FiUserCheck,
} from 'react-icons/fi';
import GlobalLoader from '../../components/GlobalLoader';
import Modal from '../../components/Modal';
import UpdateEmployee from './UpdateEmployee';
import EmployeeDetails from './EmployeeDetails';
import ActiveDeactiveEmployee from './ActiveDeactiveEmployee';
import AdminAttendanceMarked from '../Dashboard/AdminAttendanceMarked';
import { FaSyringe } from 'react-icons/fa';
import EmployeeVaccineForm from './EmployeeVaccineForm';
import { Camera, CameraOff } from 'lucide-react';
import { toast } from 'react-toastify';

function EmployeeList() {
  const queryClient = useQueryClient();
  const { user, globalSearch, refreshKey } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [editModal, setEditModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employeeDetailsModal, setEmployeeDetailsModal] = useState(false);
  const [selectedEmployeeDetailsId, setSelectedEmployeeDetailsId] = useState(null);
  const [selectedEmployeeDetails, setSelectedEmployeeDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [deactiveModal, setDeactiveModal] = useState(false);
  const [selectedEmployeeForAttendance, setSelectedEmployeeForAttendance] = useState(null);
  const [attendanceModal, setAttendanceModal] = useState(false);
  const [showInjectionModal, setShowInjectionModal] = useState(false);
  const [selfieLoadingMap, setSelfieLoadingMap] = useState({});

  // Map of EmployeeId -> percentage value (0 - 100)
  const [completionMap, setCompletionMap] = useState({});
  const completionMapRef = useRef({});
  completionMapRef.current = completionMap;

  const [completionLoadingMap, setCompletionLoadingMap] = useState({});
  const completionLoadingRef = useRef({});
  completionLoadingRef.current = completionLoadingMap;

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

  // TanStack React Query for fetching employees list
  const {
    data: allemployeeData = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['employeeList', companyId, branchId, refreshKey],
    queryFn: async () => {
      const payload = {
        companyId: companyId,
        branchId: branchId,
      };
      const response = await getAllEmployeeListApi(payload);
      console.log('Employee Response:', response);
      if (response?.status === 1 || response?.status === '1') {
        return response?.data || [];
      }
      return [];
    },
    enabled: !!user,
  });

  // Helper to invalidate and refresh employees list
  const allEmployeesList = () => {
    queryClient.invalidateQueries({ queryKey: ['employeeList'] });
  };

  const departments = useMemo(() => {
    if (!Array.isArray(allemployeeData)) return ['All'];
    const deptList = [
      ...new Set(allemployeeData.map((emp) => emp.DepartmentName).filter(Boolean)),
    ];
    return ['All', ...deptList];
  }, [allemployeeData]);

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
          emp.MobileNo?.includes(activeSearch) ||
          emp.DepartmentName?.toLowerCase().includes(activeSearch) ||
          emp.DesignationName?.toLowerCase().includes(activeSearch)
      );
    }

    // Status filter
    if (selectedStatus !== 'All') {
      filtered = filtered.filter((emp) => emp.EmploymentStatus === selectedStatus);
    }

    // Department filter
    if (selectedDepartment !== 'All') {
      filtered = filtered.filter((emp) => emp.DepartmentName === selectedDepartment);
    }

    return filtered;
  }, [allemployeeData, globalSearch, searchTerm, selectedStatus, selectedDepartment]);

  useEffect(() => {
    setCurrentPage(1);
  }, [globalSearch, searchTerm, selectedStatus, selectedDepartment]);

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

  // Pagination calculations
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  // Load profile completion for visible items on the current page
  useEffect(() => {
    if (!currentItems || currentItems.length === 0) return;

    const missingEmployees = currentItems.filter((emp) => {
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
    });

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
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedStatus('All');
    setSelectedDepartment('All');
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

        // ✅ FIX #2 & #3: update React Query cache (filteredData recomputes via useMemo)
        queryClient.setQueryData(
          ['employeeList', companyId, branchId, refreshKey],
          (old = []) =>
            Array.isArray(old)
              ? old.map((item) =>
                  item.EmployeeId === employeeId
                    ? { ...item, AllowSelfie: newStatus }
                    : item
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
        <div>
          <h1 className="text-md font-bold text-gray-800 flex items-center gap-2">
            <FiUsers className="textColor" />
            Employee List
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Total Employees:{' '}
            <span className="font-semibold text-gray-700 xs">{filteredData.length}</span>
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-2">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Department Filter */}
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm min-w-[150px]"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm min-w-[130px]"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              {/* ✅ FIX #9: typo "Prmanent" → "Permanent" */}
              <option value="Permanent">Permanent</option>
              <option value="Probation">Probation</option>
            </select>

            {/* Clear Filters */}
            {(searchTerm || selectedStatus !== 'All' || selectedDepartment !== 'All') && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-2 px-4 py-2.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <FiX />
                Clear Filters
              </button>
            )}
          </div>
          <button
            onClick={() => refetch()}
            className="flex items-center gap-2 px-4 py-2 addButton text-white"
          >
            <FiRefreshCw className={`${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {isLoading ? (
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
                          {/* Profile Image / Initial */}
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
                              <p className="text-xs text-gray-500">
                                {emp?.Email?.toLowerCase()}
                              </p>
                              <span className="text-[10px]">{emp?.EmployeeCode}</span>
                            </div>
                            <div className="flex flex-row justify-between">
                              <ul className="flex flex-row flex-wrap gap-2">
                                {emp?.Vaccinations?.map((vaccine, index) => (
                                  <li
                                    key={index}
                                    className="text-[10px] text-yellow-500 flex items-center gap-2 after:content-['•'] after:text-yellow-500 last:after:hidden"
                                  >
                                    {vaccine?.VaccineName}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap hidden lg:table-cell">
                        <span className="text-sm text-gray-600">
                          {emp.DepartmentName || 'N/A'}
                        </span>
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
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Showing {indexOfFirstItem + 1} to{' '}
                {Math.min(indexOfLastItem, filteredData.length)} of {filteredData.length} entries
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`p-2 rounded-lg transition-colors ${
                    currentPage === 1
                      ? 'text-gray-300 cursor-not-allowed'
                      : 'text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <FiChevronLeft />
                </button>
                <div className="flex items-center gap-1">
                  {[...Array(totalPages).keys()].map((number) => (
                    <button
                      key={number + 1}
                      onClick={() => paginate(number + 1)}
                      className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                        currentPage === number + 1
                          ? 'bgColor text-white'
                          : 'text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {number + 1}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`p-2 rounded-lg transition-colors ${
                    currentPage === totalPages
                      ? 'text-gray-300 cursor-not-allowed'
                      : 'text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <FiChevronRight />
                </button>
              </div>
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
    </div>
  );
}

export default EmployeeList;