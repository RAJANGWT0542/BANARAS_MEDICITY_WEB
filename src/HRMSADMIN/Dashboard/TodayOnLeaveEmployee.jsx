import React, { useEffect, useState } from 'react'
import { getAllEmployeeDetailsApi } from '../../../Api/hrms';
import EmployeeAttendaceDetailsCalander from './EmployeeAttendaceDetailsCalander';
import GlobalLoader from '../../components/GlobalLoader';
function TodayOnLeaveEmployee() {
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [visible, setVisible] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    useEffect(() => {
        getEmployeeDetails();
    }, []);

    const payload = {
        "status": 'OnLeave'
    }

    const getEmployeeDetails = async () => {
        try {
            setLoading(true);
            const response = await getAllEmployeeDetailsApi(payload);
            console.log("Employee today all:", response);
            if (response?.data) {
                setDashboardData(response.data);
            }
        } catch (error) {
            console.error("Error fetching employee details:", error);
        } finally {
            setLoading(false);
        }
    }

    // Get unique departments for filter
    const departments = dashboardData
        ? [...new Set(dashboardData.map(emp => emp.DepartmentName))].filter(Boolean)
        : [];

    // Filter employees based on search and department
    const filteredEmployees = dashboardData?.filter(emp => {
        const matchesSearch =
            emp.EmployeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.EmployeeCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.Email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.DesignationName?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesDepartment = filterStatus === 'All' || emp.DepartmentName === filterStatus;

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
        return 'Pending';
    };

    if (loading) {
        return <GlobalLoader fullScreen message="Loading employees..." />;
    }

    return (
        <div className="mx-auto">
            <div className="mb-2">
                <p className="text-gray-600 mt-1 text-xs">Today Present Employees: {dashboardData?.length || 0}</p>
            </div>

            {/* Search and Filter Section */}
            <div className="mb-2 flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search by name, code, email, or designation..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="inputBox w-full pl-10 pr-4"
                        />
                        <svg className="absolute left-3 top-3 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                </div>
                <div>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="w-full md:w-auto px-4 py-3 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#083a6d] focus:border-transparent"
                    >
                        <option value="All">All Departments</option>
                        {departments.map((dept, index) => (
                            <option key={index} value={dept}>{dept}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Employee Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEmployees?.map((employee) => (
                    <div
                        onClick={() => { setVisible(true); setSelectedEmployee(employee); }}
                        key={employee.EmployeeId} className="bg-white pointer rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-blue-200 group">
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
                                    {/* Status indicator dot */}
                                    <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white bg-green-500`}></span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-white font-semibold text-lg truncate">
                                        {employee.EmployeeName || employee.FirstName + ' ' + employee.LastName}
                                    </h3>
                                    <p className="text-blue-100 text-sm font-mono">{employee.EmployeeCode}</p>
                                    <span className="text-xs text-gray-100 truncate">{employee.Email || 'N/A'}</span>

                                </div>
                            </div>
                        </div>

                        {/* Body */}
                        <div className="p-5">
                            {/* Status Badges */}
                            <div className="flex flex-wrap gap-2 mb-4">
                                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(getAttendanceStatus(employee))}`}>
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

                            {/* Details Grid */}
                            <div className="grid grid-cols-1">
                                <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                    <svg className="w-4 h-4 text-[#2265a8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                    <span className="text-sm text-gray-700">{employee.DesignationName || 'N/A'}</span>
                                </div>

                                <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                    <svg className="w-4 h-4 text-[#2265a8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                    <span className="text-sm text-gray-700">{employee.DepartmentName || 'N/A'}</span>
                                </div>

                                <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                    <svg className="w-4 h-4 text-[#2265a8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-sm text-gray-700">
                                        {employee.CheckInTime ? new Date(employee.CheckInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Not checked in'}
                                    </span>
                                </div>

                                {employee.MobileNo && (
                                    <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                        <svg className="w-4 h-4 text-[#2265a8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                        </svg>
                                        <span className="text-sm text-gray-700">{employee.MobileNo}</span>
                                    </div>
                                )}
                            </div>


                        </div>
                    </div>
                ))}
            </div>

            {/* No results message */}
            {filteredEmployees?.length === 0 && (
                <div className="text-center py-12">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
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
                                            {selectedEmployee?.FirstName?.charAt(0) || selectedEmployee?.EmployeeName?.charAt(0) || 'E'}
                                        </span>
                                    )}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white">
                                        {selectedEmployee?.EmployeeName || selectedEmployee?.FirstName + ' ' + selectedEmployee?.LastName}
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
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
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
        </div>
    )
}

export default TodayOnLeaveEmployee