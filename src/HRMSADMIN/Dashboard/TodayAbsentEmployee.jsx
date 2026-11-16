import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getAllEmployeeDetailsApi } from '../../../Api/hrms';
import GlobalLoader from '../../components/GlobalLoader';
import EmployeeAttendaceDetailsCalander from './EmployeeAttendaceDetailsCalander';
import { useAuth } from '../../../hook/AuthContext';
import Modal from '../../components/Modal';
import AdminAttendanceMarked from './AdminAttendanceMarked';

function TodayAbsentEmployee() {
  const {
    globalSearch,
    refreshKey,
    user,
    selectedDepartmentIds,
    assignedDepartmentIds,
    latitude,
    longitude,
  } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [filterDepartment, setFilterDepartment] = useState('All');
  const [viewMode, setViewMode] = useState('table'); // "table" | "grid"
  const [visible, setVisible] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [attendanceMarkModal, setAttendanceMarkModal] = useState(false);

  const roleName = user?.RoleName ?? user?.roleName ?? '';
  const roleLower = String(roleName).trim().toLowerCase();
  const isSuperAdmin = roleLower === 'super admin';

  // Get departmentIds selected from TopNav (comma-separated string like "1,2", or null for All)
  const departmentIds = useMemo(() => {
    if (selectedDepartmentIds) return selectedDepartmentIds;
    if (isSuperAdmin) return null;
    if (assignedDepartmentIds) return assignedDepartmentIds;
    return user?.DepartmentId != null ? String(user.DepartmentId) : null;
  }, [selectedDepartmentIds, isSuperAdmin, assignedDepartmentIds, user?.DepartmentId]);

  const {
    data: dashboardData = [],
    isLoading: loading,
    refetch: getEmployeeDetails,
  } = useQuery({
    queryKey: ['todayAbsentEmployees', departmentIds, refreshKey],
    queryFn: async () => {
      const payload = {
        status: 'AbsentToday',
        departmentIds: departmentIds || null,
      };
      const response = await getAllEmployeeDetailsApi(payload);
      console.log('Employee today absent:', response);
      return response?.data || [];
    },
  });

  // Get unique departments for filter
  const departments = dashboardData
    ? [...new Set(dashboardData.map((emp) => emp.DepartmentName))].filter(Boolean)
    : [];

  // Filter employees based on search and department
  const filteredEmployees = dashboardData?.filter((emp) => {
    const search = globalSearch?.trim()?.toLowerCase() || '';
    const matchesSearch =
      !search ||
      emp.EmployeeName?.toLowerCase().includes(search) ||
      emp.EmployeeCode?.toLowerCase().includes(search) ||
      emp.Email?.toLowerCase().includes(search) ||
      emp.DesignationName?.toLowerCase().includes(search);

    const matchesDepartment = filterDepartment === 'All' || emp.DepartmentName === filterDepartment;

    return matchesSearch && matchesDepartment;
  });

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'Present':
        return 'bg-green-100 text-green-800';
      case 'Absent':
        return 'bg-red-100 text-red-800';
      case 'On Leave':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get attendance status badge
  const getAttendanceStatus = (employee) => {
    if (employee.TodayStatus === 'Present') return 'Present';
    if (employee.TodayStatus === 'Absent') return 'Absent';
    if (employee.TodayStatus === 'On Leave') return 'On Leave';
    return 'Absent';
  };

  const getStatusDot = () => 'bg-red-500';

  if (loading) {
    return <GlobalLoader fullScreen message="Loading employees..." />;
  }

  return (
    <div className="mx-auto">
      {/* Header with Back Button + count */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-1.5 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition flex items-center justify-center shadow-sm cursor-pointer"
            title="Go back"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
          </button>
          <h2 className="text-gray-700 font-bold text-sm">
            Today Absent Employees ({dashboardData?.length || 0})
          </h2>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div>
            <select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
              className="w-full md:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#083a6d] focus:border-transparent text-xs font-medium"
            >
              <option value="All">All Departments</option>
              {departments.map((dept, index) => (
                <option key={index} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {/* View Toggle */}
          <div className="flex items-center rounded-lg border border-gray-300 bg-white p-1 shrink-0 gap-1 px-2">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-[#083a6d] !text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
              Table
            </button>

            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Card view"
              className={`flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#083a6d] !text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                />
              </svg>
              Cards
            </button>
          </div>
        </div>
      </div>

      {/* ===================== TABLE VIEW (default) ===================== */}
      {viewMode === 'table' && (
        <div className="overflow-auto max-h-[calc(100vh-180px)] rounded-lg border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-xs">
            <thead className="sticky top-0 z-10 bg-gray-50 text-xs uppercase tracking-wide text-gray-500 shadow-[0_1px_0_0_rgba(229,231,235,1)]">
              <tr>
                <th className="px-4 py-3 font-semibold">Employee</th>
                <th className="px-4 py-3 font-semibold">Code</th>
                <th className="px-4 py-3 font-semibold">Designation</th>
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Check-In</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                {/* <th className="px-4 py-3 font-semibold whitespace-nowrap">
                  Work Mode
                </th> */}
                <th className="px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees?.map((employee) => (
                <tr
                  key={employee.EmployeeId}
                  onClick={() => {
                    setVisible(true);
                    setSelectedEmployee(employee);
                  }}
                  className="border-t border-gray-100 hover:bg-gray-50 transition cursor-pointer"
                >
                  {/* Employee (avatar + name + email) */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#2265a8]/10 text-sm font-bold text-[#2265a8]">
                          {employee.ProfileImageBase64 ? (
                            <img
                              src={`data:${employee.ProfileImageContentType};base64,${employee.ProfileImageBase64}`}
                              alt={employee.EmployeeName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span>
                              {employee.FirstName?.charAt(0) ||
                                employee.EmployeeName?.charAt(0) ||
                                'E'}
                            </span>
                          )}
                        </div>
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${getStatusDot(
                            employee
                          )}`}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-gray-800">
                          {employee.EmployeeName.toUpperCase() ||
                            `${employee.FirstName || ''} ${employee.LastName || ''}`}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {employee.Email.toLowerCase() || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3 font-mono text-xs text-gray-600">
                    {employee.EmployeeCode}
                  </td>

                  <td className="px-4 py-3 text-gray-700">{employee.DesignationName || 'N/A'}</td>

                  <td className="px-4 py-3 text-gray-700">{employee.DepartmentName || 'N/A'}</td>

                  <td className="px-4 py-3 text-gray-700">
                    {employee.CheckInTime
                      ? new Date(employee.CheckInTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '—'}
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusColor(
                        getAttendanceStatus(employee)
                      )}`}
                    >
                      {getAttendanceStatus(employee)}
                    </span>
                  </td>

                  {/* <td className="px-4 py-3 text-gray-700">
                    {employee.WorkMode || "—"}
                  </td> */}
                  <td className="px-4 py-3 text-gray-700">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setAttendanceMarkModal(true);
                        setSelectedEmployee(employee);
                      }}
                      className="addButton px-4 py-2"
                    >
                      Mark Attendance
                    </button>
                  </td>

                  {/* <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                    {employee.JoiningDate
                      ? new Date(employee.JoiningDate).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }
                        )
                      : "N/A"}
                  </td> */}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ===================== GRID / CARD VIEW ===================== */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEmployees?.map((employee) => (
            <div
              key={employee.EmployeeId}
              onClick={() => {
                setVisible(true);
                setSelectedEmployee(employee);
              }}
              className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-blue-200 group cursor-pointer"
            >
              {/* Header with profile image */}
              <div className="bg-gradient-to-r from-[#2265a8] to-[#09437c] px-5 py-4 relative">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center ring-2 ring-white/30 ring-offset-2 ring-offset-[#2265a8]/20">
                      {employee.ProfileImageBase64 ? (
                        <img
                          src={`data:${employee.ProfileImageContentType};base64,${employee.ProfileImageBase64}`}
                          alt={employee.EmployeeName}
                          className="w-14 h-14 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-white text-2xl font-bold">
                          {employee.FirstName?.charAt(0) || employee.EmployeeName?.charAt(0) || 'E'}
                        </span>
                      )}
                    </div>
                    <span
                      className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${getStatusDot(
                        employee
                      )}`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-semibold text-lg truncate">
                      {employee.EmployeeName ||
                        `${employee.FirstName || ''} ${employee.LastName || ''}`}
                    </h3>
                    <p className="text-blue-100 text-sm font-mono">{employee.EmployeeCode}</p>
                    <span className="text-xs text-gray-100 truncate block">
                      {employee.Email || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="p-5">
                <div className="flex flex-wrap gap-2 mb-4">
                  <span
                    className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                      getAttendanceStatus(employee)
                    )}`}
                  >
                    {getAttendanceStatus(employee)}
                  </span>
                  {employee.WorkMode && (
                    <span className="px-3 py-1 text-xs font-semibold bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100">
                      🏢 {employee.WorkMode}
                    </span>
                  )}
                  {employee.EmployeeType && (
                    <span className="px-3 py-1 text-xs font-semibold bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100">
                      {employee.EmployeeType}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1">
                  <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                    <svg
                      className="w-4 h-4 text-[#2265a8]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                    <span className="text-sm text-gray-700">
                      {employee.DesignationName || 'N/A'}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                    <svg
                      className="w-4 h-4 text-[#2265a8]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                      />
                    </svg>
                    <span className="text-sm text-gray-700">
                      {employee.DepartmentName || 'N/A'}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                    <svg
                      className="w-4 h-4 text-[#2265a8]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span className="text-sm text-gray-700 whitespace-nowrap">
                      {employee.CheckInTime
                        ? new Date(employee.CheckInTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Not checked in'}
                    </span>
                  </div>

                  {employee.MobileNo && (
                    <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                      <svg
                        className="w-4 h-4 text-[#2265a8]"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                        />
                      </svg>
                      <span className="text-sm text-gray-700">{employee.MobileNo}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                        employee.EmploymentStatus === 'Active'
                          ? 'bg-green-50 text-green-700 border border-green-200'
                          : employee.EmploymentStatus === 'Inactive'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-gray-50 text-gray-700 border border-gray-200'
                      }`}
                    >
                      {employee.EmploymentStatus || 'Active'}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Joined</p>
                    <p className="text-xs font-medium text-gray-600">
                      {employee.JoiningDate
                        ? new Date(employee.JoiningDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No results message */}
      {filteredEmployees?.length === 0 && (
        <div className="text-center py-12">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No employees found</h3>
          <p className="mt-1 text-sm text-gray-500">Try adjusting your search or filter.</p>
        </div>
      )}

      {visible && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-hidden">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-7xl h-[90vh] overflow-hidden transform transition-all animate-in slide-in-from-bottom-4 duration-300 flex flex-col">
            {/* Modal Header - Fixed */}
            <div className="px-8 py-5 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-[#2265a8] to-[#09437c] flex-shrink-0">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center ring-2 ring-white/30 ring-offset-2 ring-offset-[#2265a8]/20">
                  {selectedEmployee?.ProfileImageBase64 ? (
                    <img
                      src={`data:${selectedEmployee?.ProfileImageContentType};base64,${selectedEmployee?.ProfileImageBase64}`}
                      alt={selectedEmployee?.EmployeeName}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-white text-xl font-bold">
                      {selectedEmployee?.FirstName?.charAt(0) ||
                        selectedEmployee?.EmployeeName?.charAt(0) ||
                        'E'}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">
                    {selectedEmployee?.EmployeeName ||
                      [selectedEmployee?.FirstName, selectedEmployee?.LastName]
                        .filter(Boolean)
                        .join(' ') ||
                      'Employee'}
                  </h3>
                  <p className="text-blue-100 text-sm">
                    {selectedEmployee?.EmployeeCode} • {selectedEmployee?.DesignationName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setVisible(false)}
                className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white/50"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Modal Body - Scrollable if needed */}
            <div className="flex-1 overflow-y-auto p-6">
              <EmployeeAttendaceDetailsCalander data={selectedEmployee} />
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={attendanceMarkModal}
        onClose={() => setAttendanceMarkModal(false)}
        title={'Mark Attendance'}
        maxWidth="max-w-3xl"
      >
        <AdminAttendanceMarked
          selectedEmployee={selectedEmployee}
          onClose={() => {
            setAttendanceMarkModal(false);
            queryClient.invalidateQueries({ queryKey: ['todayAbsentEmployees'] });
            queryClient.invalidateQueries({ queryKey: ['todayEmployeeDetails'] });
            getEmployeeDetails();
          }}
        />
      </Modal>
    </div>
  );
}

export default TodayAbsentEmployee;
