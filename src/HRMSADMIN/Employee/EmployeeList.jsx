import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import { getAllEmployeeListApi } from '../../../Api/hrms';
import {
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiX,
  FiUsers,
} from 'react-icons/fi';
import GlobalLoader from '../../components/GlobalLoader';
import Modal from '../../components/Modal'
import UpdateEmployee from './UpdateEmployee';
import EmployeeDetails from './EmployeeDetails';

function EmployeeList() {
  const { user } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const [allemployeeData, setEmployeeData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [departments, setDepartments] = useState([]);
  const [editModal,setEditModal] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [employeeDetailsModal,setEmployeeDetailsModal] = useState(false)
  const [selectedEmployeeDetailsId, setSelectedEmployeeDetailsId] = useState(null)

  useEffect(() => {
    allEmployeesList();
  }, [companyId, branchId]);

  useEffect(() => {
    // Extract unique departments for filter
    const deptList = [...new Set(allemployeeData.map((emp) => emp.DepartmentName))];
    setDepartments(['All', ...deptList]);
  }, [allemployeeData]);

  useEffect(() => {
    // Filter data based on search term, status, and department
    let filtered = allemployeeData;

    // Search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(
        (emp) =>
          emp.EmployeeName?.toLowerCase().includes(term) ||
          emp.EmployeeCode?.toLowerCase().includes(term) ||
          emp.Email?.toLowerCase().includes(term) ||
          emp.MobileNo?.includes(term) ||
          emp.DepartmentName?.toLowerCase().includes(term) ||
          emp.DesignationName?.toLowerCase().includes(term)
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

    setFilteredData(filtered);
    setCurrentPage(1); // Reset to first page when filtering
  }, [searchTerm, selectedStatus, selectedDepartment, allemployeeData]);

   const handleEditEmployee=(emp)=>{
      setEditModal(true)
      setSelectedEmployee(emp)
    }

    const handleViewEmployee = (emp)=>{
      setEmployeeDetailsModal(true)
      setSelectedEmployeeDetailsId(emp?.EmployeeId)
    }

  const allEmployeesList = async () => {
    setLoading(true);
    const payload = {
      companyId: companyId,
      branchId: branchId,
    };
    try {
      const response = await getAllEmployeeListApi(payload);
      console.log('Employee Response:', response);
      if (response?.status === 1 || response?.status === '1') {
        setEmployeeData(response?.data || []);
        setFilteredData(response?.data || []);
      } else {
        setEmployeeData([]);
        setFilteredData([]);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
      setEmployeeData([]);
      setFilteredData([]);
    } finally {
      setLoading(false);
    }
  };

  // Pagination calculations
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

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




  return (
    <div className=" min-h-screen">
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
        <button
          onClick={allEmployeesList}
          className="flex items-center gap-2 px-4 py-2 addButton text-white"
        >
          <FiRefreshCw className={`${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, code, department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 inputBox text-sm"
            />
          </div>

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
            <option value="Prmanent">Permanent</option>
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
      </div>

      {/* Table */}

      {loading ? (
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
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden xl:table-cell">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {currentItems.map((emp) => (
                    <tr key={emp.EmployeeId} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6  whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          {/* Profile Image / Initial */}
                          <div className="w-14 h-14 rounded-full bg-[#042E41] flex items-center justify-center  font-medium text-sm shadow-sm overflow-hidden flex-shrink-0">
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
                              <span className="!text-white text-xs">
                                {emp?.EmployeeName?.charAt(0)?.toUpperCase() || 'U'}
                              </span>
                            )}
                          </div>

                          {/* Employee Details */}
                          <div>
                            <p className="font-medium text-gray-800 text-sm">{emp?.EmployeeName}</p>

                            <p className="text-xs text-gray-500">{emp?.Email}</p>

                            <span className="text-[10px]">{emp?.EmployeeCode}</span>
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
                      <td className="px-6 py-4 whitespace-nowrap flex flex-col gap-2 ">
                        <button
                        onClick={()=>handleEditEmployee(emp)}
                        className='addButton p-1 px-4'>
                          Edit
                        </button>
                        <button
                        onClick={()=>handleViewEmployee(emp)}
                        className='addButton p-1 px-4'>
                          view
                        </button>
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
                Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredData.length)}{' '}
                of {filteredData.length} entries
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
      onClose={()=>setEditModal(false)}
      title="Update Employee Information"
      maxWidth={"max-w-7xl"}
      >
        
      <UpdateEmployee selectedEmployee={selectedEmployee}  onClose={()=>setEditModal(false)} />

      </Modal>

      <Modal
      isOpen={employeeDetailsModal}
      onClose={()=>setEmployeeDetailsModal(false)}
      title="Employee Details"
      maxWidth={"max-w-7xl"}
      >
        <EmployeeDetails EmployeeId={selectedEmployeeDetailsId} />

      </Modal>


    </div>
  );
}

export default EmployeeList;
