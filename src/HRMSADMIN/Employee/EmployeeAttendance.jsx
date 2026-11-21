// src/pages/.../EmployeeAttendance.jsx
import { useState, useEffect } from 'react';
import { FiUser, FiPhone, FiClock, FiGrid, FiList } from 'react-icons/fi';
import { FaBuilding, FaIdBadge, FaFilter, FaTimes } from 'react-icons/fa';
import { getAllEmployeeListApi } from '../../../Api/hrms';
import GlobalLoader from '../../components/GlobalLoader';
import { useAuth } from '../../../hook/AuthContext';
import EmployeeAttendaceDetailsCalander from '../Dashboard/EmployeeAttendaceDetailsCalander';

const EmployeeAttendance = () => {
  const {
    user,
    globalSearch,
    selectedDepartmentIds,
    assignedDepartmentIds,
    assignedDeptsLoaded,
  } = useAuth();

  // STATES
  const [filteredData, setFilteredData] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortBy, setSortBy] = useState('EmployeeName');
  const [filterDrawerVisible, setFilterDrawerVisible] = useState(false);
  const [departments, setDepartments] = useState(['All']);
  const [statuses, setStatuses] = useState(['All']);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [modalMonthYear, setModalMonthYear] = useState('');

  // 👇 VIEW MODE: 'table' (default) | 'card'
  const [viewMode, setViewMode] = useState('table');
  const roleName = user?.RoleName;
  const isAdmin = String(roleName || '').trim().toLowerCase() === 'admin';
  const effectiveDepartmentIds =
    selectedDepartmentIds ||
    (isAdmin
      ? assignedDepartmentIds || (user?.DepartmentId ? String(user.DepartmentId) : null)
      : null);

  // INITIAL / REACTIVE API CALL
  useEffect(() => {
    if (!user?.CompanyId || !user?.BranchId) return;
    if (isAdmin && !assignedDeptsLoaded) return;
    getAllEmployees();
  }, [user?.CompanyId, user?.BranchId, effectiveDepartmentIds, isAdmin, assignedDeptsLoaded]);

  // APPLY FILTER WHEN STATE CHANGES
  useEffect(() => {
    applyFilters();
  }, [globalSearch, selectedDepartment, selectedStatus, sortBy, allEmployees]);

  // GET ALL EMPLOYEES
  const getAllEmployees = async () => {
    setLoading(true);
    const payload = {
      companyId: user?.CompanyId,
      branchIds: String(user?.BranchId),
      departmentIds: effectiveDepartmentIds || null,
      roleName: roleName,
    };

    try {
      const response = await getAllEmployeeListApi(payload);
      let employeesData = [];
      if (response && response.data) {
        if (Array.isArray(response.data)) {
          employeesData = response.data;
        } else if (response.data.employees && Array.isArray(response.data.employees)) {
          employeesData = response.data.employees;
        } else if (response.data.list && Array.isArray(response.data.list)) {
          employeesData = response.data.list;
        } else if (response.data.data && Array.isArray(response.data.data)) {
          employeesData = response.data.data;
        }
      }

      setAllEmployees(employeesData);

      if (employeesData.length > 0) {
        const uniqueDepts = [
          'All',
          ...new Set(employeesData.map((item) => item.DepartmentName).filter(Boolean)),
        ];
        const uniqueStatuses = ['All', 'Active', 'Inactive'];
        setDepartments(uniqueDepts);
        setStatuses(uniqueStatuses);
      }
    } catch (error) {
      console.error('Error fetching employees:', error?.response || error);
      setAllEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  // FILTER EMPLOYEES
  const applyFilters = () => {
    if (!allEmployees || !Array.isArray(allEmployees) || allEmployees.length === 0) {
      setFilteredData([]);
      return;
    }

    let filtered = [...allEmployees];
    const getStatusLabel = (item) => (item?.IsActive ? 'Active' : 'Inactive');

    const searchVal = (globalSearch || '').trim();
    if (searchVal) {
      const searchLower = searchVal.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          String(item?.EmployeeName || '')
            .toLowerCase()
            .includes(searchLower) ||
          String(item?.EmployeeCode || '')
            .toLowerCase()
            .includes(searchLower) ||
          String(item?.Email || '')
            .toLowerCase()
            .includes(searchLower) ||
          String(item?.MobileNo || '').includes(searchVal) ||
          String(item?.DepartmentName || '')
            .toLowerCase()
            .includes(searchLower) ||
          String(item?.DesignationName || '')
            .toLowerCase()
            .includes(searchLower) ||
          getStatusLabel(item).toLowerCase().includes(searchLower)
      );
    }

    if (selectedDepartment !== 'All') {
      filtered = filtered.filter((item) => item?.DepartmentName === selectedDepartment);
    }

    if (selectedStatus !== 'All') {
      filtered = filtered.filter((item) => getStatusLabel(item) === selectedStatus);
    }

    if (sortBy) {
      filtered.sort((a, b) => {
        let fieldA = a?.[sortBy];
        let fieldB = b?.[sortBy];

        if (sortBy === 'IsActive') {
          fieldA = fieldA ? 'Active' : 'Inactive';
          fieldB = fieldB ? 'Active' : 'Inactive';
        }

        const strA = String(fieldA || '').toLowerCase();
        const strB = String(fieldB || '').toLowerCase();
        return strA.localeCompare(strB);
      });
    }

    setFilteredData(filtered);
  };

  // CLEAR FILTERS
  const clearFilters = () => {
    setSelectedDepartment('All');
    setSelectedStatus('All');
    setSortBy('EmployeeName');
  };

  // FILTER DRAWER
  const openFilterDrawer = () => {
    setFilterDrawerVisible(true);
    document.body.style.overflow = 'hidden';
  };

  const closeFilterDrawer = () => {
    setFilterDrawerVisible(false);
    document.body.style.overflow = 'unset';
  };

  // EMPLOYEE MODAL
  const handleCardClick = (item) => {
    setSelectedEmployee({
      ...item,
      FirstName: item?.FirstName || item?.EmployeeName?.split(' ')[0] || '',
      LastName: item?.LastName || item?.EmployeeName?.split(' ').slice(1).join(' ') || '',
    });
    setModalVisible(true);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedEmployee(null);
    document.body.style.overflow = 'unset';
  };

  // FORMAT TIME
  const formatTime = (timeString) => {
    if (!timeString) return 'Not checked in';
    try {
      const date = new Date(timeString);
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return timeString;
    }
  };

  // ATTENDANCE STATUS
  const getAttendanceLabel = (item) => {
    if (item?.AttendanceStatus) return item.AttendanceStatus;
    if (item?.TodayStatus) return item.TodayStatus;
    return 'Pending';
  };

  const getAttendanceStyle = (attendanceStatus) => {
    switch (attendanceStatus) {
      case 'Present':
        return 'bg-green-100 text-green-700';
      case 'Absent':
        return 'bg-red-100 text-red-700';
      case 'Late':
        return 'bg-yellow-100 text-yellow-700';
      case 'On Leave':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  /* ----------------------------------------------------------------- */
  /* CARD VIEW                                                          */
  /* ----------------------------------------------------------------- */
  const EmployeeCard = ({ item }) => {
    const isActive = item?.IsActive;
    const attendanceStatus = getAttendanceLabel(item);

    return (
      <div
        onClick={() => handleCardClick(item)}
        className="bg-white rounded-xl overflow-hidden cursor-pointer border border-blue-200 shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
      >
        {/* Blue Header */}
        <div className="relative px-7 py-4 text-white bg-gradient-to-r from-[#2868aa] to-[#08447f]">
          <div className="flex items-center gap-5">
            <div className="relative flex-shrink-0">
              <div className="w-12 h-12 rounded-full p-1 bg-white/20 ring-2 ring-white/20">
                <div className="w-full h-full rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                  {item?.ProfileImageBase64 ? (
                    <img
                      src={`data:${item?.ProfileImageContentType || 'image/jpeg'};base64,${item?.ProfileImageBase64}`}
                      alt={item?.EmployeeName || 'Employee'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xl font-bold text-gray-600">
                      {item?.EmployeeName?.charAt(0)?.toUpperCase() || 'E'}
                    </span>
                  )}
                </div>
              </div>
              <span
                className={`absolute right-0 bottom-1 w-3 h-3 rounded-full border-[4px] border-white ${
                  isActive ? 'bg-green-500' : 'bg-red-500'
                }`}
              />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm md:text-md empName ">
                {item?.EmployeeName.toUpperCase() || `${item?.FirstName || ''} ${item?.LastName || ''}`}
              </h3>
              <p className="text-sm md:text-md">{item?.EmployeeCode || 'N/A'}</p>
              <p className="text-sm md:text-md">{item?.Email || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Card Body */}
        <div className="px-7 py-2">
          <div className="flex flex-wrap gap-2 mb-2">
            <span
              className={`px-4 py-1 rounded-full text-xs ${getAttendanceStyle(attendanceStatus)}`}
            >
              {attendanceStatus}
            </span>
            <span className="px-4 py-1 rounded-full text-xs bg-[#c7d0d9]">
              🏢 {item?.WorkMode || 'Office'}
            </span>
          </div>

          <div className="flex items-center gap-5 mb-6">
            <div className="w-8 flex justify-center flex-shrink-0">
              <FaIdBadge size={10} className="text-[#2265a8]" />
            </div>
            <span className="text-xs md:text-sm text-gray-700 truncate">
              {item?.DesignationName || 'N/A'}
            </span>
          </div>

          <div className="flex items-center gap-5 mb-6">
            <div className="w-8 flex justify-center flex-shrink-0">
              <FaBuilding size={10} className="text-[#2265a8]" />
            </div>
            <span className="text-xs md:text-sm text-gray-700 truncate">
              {item?.DepartmentName || 'N/A'}
            </span>
          </div>

          <div className="flex items-center gap-5 mb-6">
            <div className="w-8 flex justify-center flex-shrink-0">
              <FiClock size={10} className="text-[#2265a8]" />
            </div>
            <span className="text-xs md:text-sm text-gray-700">
              {formatTime(item?.CheckInTime)}
            </span>
          </div>

          <div className="flex items-center gap-5">
            <div className="w-8 flex justify-center flex-shrink-0">
              <FiPhone size={10} className="text-[#2265a8]" />
            </div>
            <span className="text-xs md:text-sm text-gray-700">{item?.MobileNo || 'N/A'}</span>
          </div>
        </div>
      </div>
    );
  };

  const EmployeeTable = () => (
    <div className="bg-white rounded-xl border border-blue-200 shadow-sm overflow-hidden">
      {/* Scrollable wrapper: max height + vertical & horizontal scroll */}
      <div className="max-h-[calc(100vh-150px)] overflow-y-auto overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          {/* Sticky header */}
          <thead className="sticky top-0 z-10 bg-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-semibold whitespace-nowrap bg-gray-100 border-b border-gray-200">
                Employee
              </th>
              <th className="text-left px-4 py-3 font-semibold whitespace-nowrap bg-gray-100 border-b border-gray-200">
                Code
              </th>
              <th className="text-left px-4 py-3 font-semibold whitespace-nowrap bg-gray-100 border-b border-gray-200">
                Designation
              </th>
              <th className="text-left px-4 py-3 font-semibold whitespace-nowrap bg-gray-100 border-b border-gray-200">
                Department
              </th>
              <th className="text-left px-4 py-3 font-semibold whitespace-nowrap bg-gray-100 border-b border-gray-200">
                Mobile
              </th>
              <th className="text-left px-4 py-3 font-semibold whitespace-nowrap bg-gray-100 border-b border-gray-200">
                Attendance
              </th>
              <th className="text-left px-4 py-3 font-semibold whitespace-nowrap bg-gray-100 border-b border-gray-200">
                Status
              </th>
            </tr>
          </thead>

          <tbody>
            {filteredData.map((item, index) => {
              const attendanceStatus = getAttendanceLabel(item);
              const isActive = item?.IsActive;

              return (
                <tr
                  key={item?.EmployeeCode || item?.EmployeeId || index}
                  onClick={() => handleCardClick(item)}
                  className="cursor-pointer border-b border-gray-100 hover:bg-blue-50/50 transition-colors"
                >
                  {/* Employee */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 min-w-[220px]">
                      <div className="relative flex-shrink-0">
                        <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                          {item?.ProfileImageBase64 ? (
                            <img
                              src={`data:${item?.ProfileImageContentType || 'image/jpeg'};base64,${item?.ProfileImageBase64}`}
                              alt={item?.EmployeeName || 'Employee'}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-sm font-bold text-gray-600">
                              {item?.EmployeeName?.charAt(0)?.toUpperCase() || 'E'}
                            </span>
                          )}
                        </div>
                        <span
                          className={`absolute right-0 bottom-0 w-2.5 h-2.5 rounded-full border-2 border-white ${
                            isActive ? 'bg-green-500' : 'bg-red-500'
                          }`}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-800 truncate max-w-[200px]">
                          {item?.EmployeeName || 'N/A'}
                        </p>
                        <p className="text-xs text-gray-500 truncate max-w-[200px]">
                          {item?.Email || '—'}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Code */}
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                    {item?.EmployeeCode || 'N/A'}
                  </td>

                  {/* Designation */}
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                    {item?.DesignationName || 'N/A'}
                  </td>

                  {/* Department */}
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                    {item?.DepartmentName || 'N/A'}
                  </td>

                  {/* Mobile */}
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                    {item?.MobileNo || 'N/A'}
                  </td>

                  {/* Attendance */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getAttendanceStyle(
                        attendanceStatus
                      )}`}
                    >
                      {attendanceStatus}
                    </span>
                  </td>

                  {/* Active Status */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  // FILTER OPTION
  const FilterOption = ({ label, options, selected, onSelect }) => (
    <div className="mb-4">
      <h4 className="text-sm font-semibold text-gray-700 mb-2">{label}</h4>
      <div className="flex flex-wrap gap-2">
        {options.map((option, index) => (
          <button
            key={index}
            type="button"
            onClick={() => onSelect(option)}
            className={`px-3 py-2 border rounded-lg text-sm transition ${
              selected === option
                ? 'bg-[#032e40] text-white border-[#032e40]'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );

  // FILTER DRAWER
  const FilterDrawer = () => {
    if (!filterDrawerVisible) return null;

    return (
      <>
        <div className="fixed inset-0 bg-black/50 z-50" onClick={closeFilterDrawer} />
        <div className="fixed top-0 right-0 h-full w-[85%] max-w-md bg-white shadow-2xl z-50 overflow-y-auto">
          <div className="p-4">
            <div className="flex justify-between items-center mb-6 pb-3 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Filter Employees</h2>
              <button
                type="button"
                onClick={closeFilterDrawer}
                className="p-1 hover:bg-gray-100 rounded-lg transition"
              >
                <FaTimes size={24} className="text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <FilterOption
                label="Department"
                options={departments}
                selected={selectedDepartment}
                onSelect={setSelectedDepartment}
              />

              <FilterOption
                label="Status"
                options={statuses}
                selected={selectedStatus}
                onSelect={setSelectedStatus}
              />

              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Sort By</h4>
                <div className="flex flex-wrap gap-2">
                  {['EmployeeName', 'DepartmentName', 'DesignationName', 'IsActive'].map(
                    (field) => (
                      <button
                        key={field}
                        type="button"
                        onClick={() => setSortBy(field)}
                        className={`px-3 py-2 rounded-lg text-sm capitalize transition ${
                          sortBy === field
                            ? 'bg-[#032e40] text-white'
                            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        {field}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="bg-gray-50 p-3 rounded-xl">
                <h4 className="text-xs font-semibold text-gray-500 mb-2">Active Filters</h4>
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs text-gray-600">Dept: {selectedDepartment}</span>
                  <span className="text-xs text-gray-600">Status: {selectedStatus}</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  Showing {filteredData.length} of {allEmployees.length} employees
                </p>
              </div>

              <div className="flex gap-3 mt-4">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex-1 py-3 rounded-xl border border-gray-300 text-gray-600 font-semibold hover:bg-gray-50 transition"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={closeFilterDrawer}
                  className="flex-1 py-3 rounded-xl bg-[#032e40] text-white font-semibold hover:bg-[#032e40]/90 transition"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  };

  // EMPLOYEE MODAL
  const EmployeeModal = () => {
    if (!modalVisible || !selectedEmployee) return null;

    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-hidden">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-[97vw] 2xl:max-w-[1750px] h-[94vh] overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-[#2265a8] to-[#09437c] flex-shrink-0">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center ring-2 ring-white/30">
                {selectedEmployee?.ProfileImageBase64 ? (
                  <img
                    src={`data:${selectedEmployee?.ProfileImageContentType || 'image/jpeg'};base64,${selectedEmployee?.ProfileImageBase64}`}
                    alt={selectedEmployee?.EmployeeName}
                    className="w-11 h-11 rounded-full object-cover"
                  />
                ) : (
                  <span className="text-white text-lg font-bold">
                    {selectedEmployee?.FirstName?.charAt(0) ||
                      selectedEmployee?.EmployeeName?.charAt(0) ||
                      'E'}
                  </span>
                )}
              </div>
              <div>
                <h3 className="text-lg md:text-xl font-bold text-white">
                  Monthly Attendance Overview —{' '}
                  {modalMonthYear ||
                    new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </h3>
                <p className="text-blue-100 text-xs md:text-sm mt-0.5">
                  Employee:{' '}
                  {selectedEmployee?.EmployeeName ||
                    `${selectedEmployee?.FirstName || ''} ${selectedEmployee?.LastName || ''}`.trim() ||
                    'Employee'}{' '}
                  ({selectedEmployee?.EmployeeCode || 'N/A'})
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeModal}
              className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-full transition cursor-pointer"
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

          <div className="flex-1 overflow-y-auto p-2 sm:p-4">
            <EmployeeAttendaceDetailsCalander
              data={selectedEmployee}
              onMonthChange={(d) =>
                setModalMonthYear(
                  d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                )
              }
            />
          </div>
        </div>
      </div>
    );
  };

  // MAIN UI
  return (
    <div className="min-h-screen">
      <div className="mx-auto">
        {/* Filter + View Toggle */}
        <div className="flex items-center justify-end gap-3 mb-3">
          <div className="flex items-center gap-2">
            {/* 👇 View Toggle */}
            <div className="flex items-center bg-white border border-gray-200 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                title="Table view"
                className={`flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition ${
                  viewMode === 'table'
                    ? 'bg-[#032e40] text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <FiList size={16} />
                <span className="hidden sm:inline">Table</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('card')}
                title="Card view"
                className={`flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition ${
                  viewMode === 'card' ? 'bg-[#032e40] text-white' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <FiGrid size={16} />
                <span className="hidden sm:inline">Card</span>
              </button>
            </div>

            {/* Filter */}
            <button
              type="button"
              onClick={openFilterDrawer}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bgColor text-white rounded-xl pointer transition min-w-[100px]"
            >
              <FaFilter size={18} />
              <span className="text-sm font-semibold">Filter</span>
              {(selectedDepartment !== 'All' || selectedStatus !== 'All') && (
                <span className="bg-red-500 min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center text-white text-[10px] font-bold">
                  {(selectedDepartment !== 'All' ? 1 : 0) + (selectedStatus !== 'All' ? 1 : 0)}
                </span>
              )}
            </button>
          </div>
        </div>

        <p className="text-xs text-gray-500 mt-1 ml-1">{filteredData.length} employees found</p>

        {/* Employee List */}
        {loading ? (
          <GlobalLoader message="Loading..." />
        ) : filteredData.length === 0 ? (
          <div className="text-center py-16">
            <FiUser size={64} className="text-gray-300 mx-auto" />
            <h3 className="text-lg font-semibold text-gray-700 mt-4">No employees found</h3>
            <p className="text-sm text-gray-500 mt-1">
              {globalSearch || selectedDepartment !== 'All' || selectedStatus !== 'All'
                ? 'Try adjusting your search or filters'
                : 'No employees available'}
            </p>
            {(globalSearch || selectedDepartment !== 'All' || selectedStatus !== 'All') && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 bgColor pointer px-6 py-2 rounded-lg text-white font-semibold hover:bg-[#032e40]/90 transition"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : viewMode === 'table' ? (
          /* ---------- TABLE (default) ---------- */
          <EmployeeTable />
        ) : (
          /* ---------- CARD ---------- */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredData.map((item, index) => (
              <EmployeeCard key={item?.EmployeeCode || item?.EmployeeId || index} item={item} />
            ))}
          </div>
        )}
      </div>

      <FilterDrawer />
      <EmployeeModal />
    </div>
  );
};

export default EmployeeAttendance;
