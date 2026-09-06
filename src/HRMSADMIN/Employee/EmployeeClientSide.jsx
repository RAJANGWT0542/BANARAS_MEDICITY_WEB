import React, { useEffect, useState, useMemo } from 'react'
import { useAuth } from '../../../hook/AuthContext'
import { extendDateClientSideCheckIn, getAllEmployeeClientSide } from '../../../Api/hrms'
import {
    Search,
    X,
    Calendar,
    User,
    Building2,
    Briefcase,
    Mail,
    Phone,
    Clock,
    CheckCircle,
    XCircle,
    AlertCircle,
    Eye,
    Edit,
    Save,
    Loader2,
    Filter,
    ChevronLeft,
    ChevronRight,
    Users
} from 'lucide-react'
import { toast } from 'react-toastify'
import DateRangePicker from '../../utils/DateRangePicker'
import Modal from '../../components/Modal'
import SelectEmployeeOnClientSide from './SelectEmployeeOnClientSide'

function EmployeeClientSide() {
    const { user, fromDate, toDate, setDateRange, refreshApp } = useAuth()
    const [employees, setEmployees] = useState([])
    const [loading, setLoading] = useState(false)
    const [selectedEmployee, setSelectedEmployee] = useState(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [filterStatus, setFilterStatus] = useState('all')
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [modifyDate, setModifyDate] = useState(null)
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage] = useState(10)
    const [showModal, setShoMadal] = useState(false)

    // Fetch data when fromDate or toDate changes
    useEffect(() => {
        if (fromDate && toDate) {
            console.log('Fetching data with dates:', fromDate, toDate)
            getAllEmployeeClientSideData()
        }
    }, [fromDate, toDate])

    const getAllEmployeeClientSideData = async () => {
        try {
            setLoading(true)
            console.log('API Payload:', {
                fromDate: fromDate,
                toDate: toDate,
            })
            const response = await getAllEmployeeClientSide({
                fromDate: fromDate,
                toDate: toDate,
            });
            console.log("client side response:", response)
            if (response?.data) {
                setEmployees(response.data)
            } else {
                setEmployees([])
            }
        } catch (error) {
            console.log("client side err", error)
            toast.error('Failed to fetch employee data')
            setEmployees([])
        } finally {
            setLoading(false)
        }
    }

    // Handle date range change - This updates the dates in AuthContext
    const handleDateChange = (newFromDate, newToDate) => {
        console.log('Date range changed:', newFromDate, newToDate)

        setDateRange({
            fromDate: newFromDate,
            toDate: newToDate
        })
        // The useEffect above will trigger a re-fetch
    }

    const formatDate = (date) => {
        if (!date) return '-'
        const d = new Date(date)
        return d.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: '2-digit'
        })
    }

    const formatDateForPayload = (date) => {
        if (!date) return null
        const d = new Date(date)
        const year = d.getFullYear()
        const month = String(d.getMonth() + 1).padStart(2, '0')
        const day = String(d.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
    }

    const getStatusBadge = (status) => {
        const styles = {
            'Active': 'bg-green-100 text-green-800 border-green-200',
            'Inactive': 'bg-red-100 text-red-800 border-red-200',
            'Pending': 'bg-yellow-100 text-yellow-800 border-yellow-200'
        }
        return styles[status] || 'bg-gray-100 text-gray-800 border-gray-200'
    }

    const getStatusIcon = (status) => {
        const icons = {
            'Active': <CheckCircle size={14} className="text-green-600" />,
            'Inactive': <XCircle size={14} className="text-red-600" />,
            'Pending': <Clock size={14} className="text-yellow-600" />
        }
        return icons[status] || <AlertCircle size={14} className="text-gray-600" />
    }

    const getStatusDotColor = (status) => {
        switch (status) {
            case 'Active':
                return 'bg-green-500'
            case 'Inactive':
                return 'bg-red-500'
            case 'Pending':
                return 'bg-yellow-500'
            default:
                return 'bg-gray-500'
        }
    }

    const handleViewDetails = (employee) => {
        setSelectedEmployee(employee)
        setModifyDate(employee.ToDate ? new Date(employee.ToDate) : new Date())
        setIsModalOpen(true)
    }

    const handleSaveDateModify = async () => {
        if (!selectedEmployee) return
        if (!modifyDate) {
            toast.error('Please select a date')
            return
        }

        setIsSubmitting(true)
        const formattedDate = formatDateForPayload(modifyDate)

        const payload = {
            permissionId: selectedEmployee.PermissionId,
            toDate: formattedDate,
            modifiedBy: user?.UserId
        }

        try {
            const response = await extendDateClientSideCheckIn(payload)
            console.log("response:", response)
            if (response?.status === 1) {
                toast.success(response?.message || 'Date extended successfully!')
                setIsModalOpen(false)
                setSelectedEmployee(null)
                // Refresh the data with current date range
                getAllEmployeeClientSideData()
                refreshApp()
            } else {
                toast.error(response?.message || 'Failed to extend date')
            }
        } catch (error) {
            console.log('Error updating date:', error)
            toast.error('Error processing request')
        } finally {
            setIsSubmitting(false)
        }
    }

    const closeModal = () => {
        setIsModalOpen(false)
        setSelectedEmployee(null)
        setModifyDate(null)
    }

    // Filter employees
    const filteredEmployees = useMemo(() => {
        let data = employees

        if (filterStatus !== 'all') {
            data = data.filter(item =>
                item.PermissionStatus?.toLowerCase() === filterStatus.toLowerCase()
            )
        }

        if (searchTerm.trim()) {
            const searchLower = searchTerm.toLowerCase().trim()
            data = data.filter((item) => {
                const employeeName = (item.EmployeeName || '').toLowerCase()
                const employeeCode = (item.EmployeeCode || '').toLowerCase()
                const department = (item.DepartmentName || '').toLowerCase()
                const designation = (item.DesignationName || '').toLowerCase()
                const email = (item.Email || '').toLowerCase()

                return (
                    employeeName.includes(searchLower) ||
                    employeeCode.includes(searchLower) ||
                    department.includes(searchLower) ||
                    designation.includes(searchLower) ||
                    email.includes(searchLower)
                )
            })
        }

        return data
    }, [employees, searchTerm, filterStatus])

    // Pagination
    const indexOfLastItem = currentPage * itemsPerPage
    const indexOfFirstItem = indexOfLastItem - itemsPerPage
    const currentItems = filteredEmployees.slice(indexOfFirstItem, indexOfLastItem)
    const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage)

    const paginate = (pageNumber) => setCurrentPage(pageNumber)

    const clearSearch = () => {
        setSearchTerm('')
        setCurrentPage(1)
    }

    // Employee Detail Modal
    const EmployeeDetailModal = () => {
        if (!selectedEmployee) return null

        const employee = selectedEmployee

        return (
            <div className="fixed inset-0 z-50 overflow-y-auto">
                <div
                    className="fixed inset-0 bg-black/50 bg-opacity-50 transition-opacity"
                    onClick={closeModal}
                ></div>

                <div className="flex items-center justify-center min-h-screen p-4">
                    <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <button
                            onClick={closeModal}
                            className="absolute top-4 pointer bgColor right-4 p-2 hover:bg-gray-100 rounded-full transition-colors z-10"
                        >
                            <X size={14} className="text-gray-50" />
                        </button>

                        <div className="p-6">
                            {/* Header */}
                            <div className="flex items-center gap-4 mb-6 pb-4 border-b border-gray-200">
                                <div className="h-16 w-16 rounded-full bg-gradient-to-r from-[#042E41] to-[#063a52] flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                                    {employee.ProfileImageBase64 ? (
                                        <img
                                            src={employee.ProfileImageBase64.startsWith('data:image')
                                                ? employee.ProfileImageBase64
                                                : `data:image/jpeg;base64,${employee.ProfileImageBase64}`}
                                            alt={employee.EmployeeName}
                                            className="w-full h-full object-cover rounded-full"
                                            onError={(e) => {
                                                e.target.style.display = 'none'
                                                e.target.parentElement.textContent = employee.EmployeeName?.charAt(0)?.toUpperCase() || '?'
                                            }}
                                        />
                                    ) : (
                                        employee.EmployeeName?.charAt(0)?.toUpperCase() || '?'
                                    )}
                                </div>
                                <div className="flex-1">
                                    <h2 className="empName font-semibold">{employee.EmployeeName}</h2>
                                    <p className="text-sm text-gray-500">{employee.EmployeeCode}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusBadge(employee.PermissionStatus)}`}>
                                            {employee.PermissionStatus}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Employee Details */}
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-gray-50 rounded-lg p-3">
                                        <p className="text-xs text-gray-500 flex items-center gap-1">
                                            <Building2 size={12} /> Department
                                        </p>
                                        <p className="text-sm font-medium">{employee.DepartmentName || '-'}</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-lg p-3">
                                        <p className="text-xs text-gray-500 flex items-center gap-1">
                                            <Briefcase size={12} /> Designation
                                        </p>
                                        <p className="text-sm font-medium">{employee.DesignationName || '-'}</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-lg p-3">
                                        <p className="text-xs text-gray-500 flex items-center gap-1">
                                            <Mail size={12} /> Email
                                        </p>
                                        <p className="text-sm font-medium">{employee.Email || '-'}</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-lg p-3">
                                        <p className="text-xs text-gray-500 flex items-center gap-1">
                                            <Phone size={12} /> Mobile
                                        </p>
                                        <p className="text-sm font-medium">{employee.MobileNo || '-'}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-blue-50 rounded-lg p-3">
                                        <p className="text-xs text-gray-500">From Date</p>
                                        <p className="text-sm font-medium text-blue-700">{formatDate(employee.FromDate)}</p>
                                    </div>
                                    <div className="bg-green-50 rounded-lg p-3">
                                        <p className="text-xs text-gray-500">To Date</p>
                                        <p className="text-sm font-medium text-green-700">{formatDate(employee.ToDate)}</p>
                                    </div>
                                </div>

                                {/* Modify Date Section */}
                                <div className="border-t border-gray-200 pt-4">
                                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Extend Date</h3>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="date"
                                            value={modifyDate ? formatDateForPayload(modifyDate) : ''}
                                            onChange={(e) => setModifyDate(e.target.value ? new Date(e.target.value) : null)}
                                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042E41] focus:border-transparent outline-none text-sm"
                                            min={formatDateForPayload(new Date())}
                                        />
                                        <button
                                            onClick={handleSaveDateModify}
                                            disabled={isSubmitting}
                                            className="px-4 py-2 bg-[#042E41] text-white rounded-lg hover:bg-[#063a52] transition-colors flex items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <Loader2 size={16} className="animate-spin" />
                                                    Saving...
                                                </>
                                            ) : (
                                                <>
                                                    <Save size={16} />
                                                    Save
                                                </>
                                            )}
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1">Set new end date for this employee</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-center">
                    <Loader2 className="animate-spin text-[#042E41] mx-auto mb-4" size={48} />
                    <p className="text-gray-600">Loading employee data...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen">
            {/* Header */}
            <div className="mb-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-md font-bold text-gray-900">Employee Client Side</h1>
                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                                <Building2 size={10} />
                                <span className='text-xs'>{user?.CompanyName || 'Company'}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <Briefcase size={10} />
                                <span className='text-xs'>{user?.BranchName || 'Branch'}</span>
                            </div>
                        </div>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 bg-gray-100 px-4 py-2 rounded-lg">
                            Total Employees: {filteredEmployees.length}
                        </div>
                        <button
                            onClick={() => setShoMadal(true)}
                            className='addButton px-2  py-1'>
                            Add New Employee
                        </button>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="mb-4 bg-white rounded-lg shadow-sm p-4 border border-gray-200">
                <div className="flex flex-col md:flex-row gap-3">
                    <div className="md:w-[250px]">
                        <DateRangePicker
                            fromDate={fromDate}
                            toDate={toDate}
                            onDateChange={handleDateChange}
                        />
                    </div>

                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name, code, department or designation..."
                            className="w-full pl-10 pr-8 py-2 inputBox text-sm"
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value)
                                setCurrentPage(1)
                            }}
                        />
                        {searchTerm && (
                            <button
                                onClick={clearSearch}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {/* <Filter size={18} className="text-gray-500" /> */}
                        <select
                            className="border border-gray-300 rounded-lg px-4 py-2 inputBox text-sm"
                            value={filterStatus}
                            onChange={(e) => {
                                setFilterStatus(e.target.value)
                                setCurrentPage(1)
                            }}
                        >
                            <option value="all">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                            <option value="Pending">Pending</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Table */}
            {filteredEmployees.length === 0 ? (
                <div className="bg-white rounded-xl shadow-md p-12 text-center">
                    <div className="text-gray-400 mb-4">
                        <Users size={48} className="mx-auto" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No employees found</h3>
                    <p className="text-gray-500">
                        {searchTerm ? 'Try adjusting your search criteria' : 'No employee data available for this period'}
                    </p>
                </div>
            ) : (
                <>
                    <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold textColor uppercase tracking-wider">
                                            Employee
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-bold textColor uppercase tracking-wider">
                                            Dep/Des
                                        </th>
                                        {/* <th className="px-4 py-3 text-left text-xs font-bold textColor uppercase tracking-wider">
                                            Designation
                                        </th> */}
                                        <th className="px-4 py-3 text-left text-xs font-bold textColor uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-bold textColor uppercase tracking-wider">
                                            From Date
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-bold textColor uppercase tracking-wider">
                                            To Date
                                        </th>
                                        <th className="px-4 py-3 text-center text-xs font-bold textColor uppercase tracking-wider">
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {currentItems.map((employee) => (
                                        <tr key={employee.PermissionId} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-full bg-gradient-to-r from-[#042E41] to-[#063a52] flex items-center justify-center text-white font-bold text-sm overflow-hidden flex-shrink-0">
                                                        {employee.ProfileImageBase64 ? (
                                                            <img
                                                                src={employee.ProfileImageBase64.startsWith('data:image')
                                                                    ? employee.ProfileImageBase64
                                                                    : `data:image/jpeg;base64,${employee.ProfileImageBase64}`}
                                                                alt={employee.EmployeeName}
                                                                className="w-full h-full object-cover"
                                                                onError={(e) => {
                                                                    e.target.style.display = 'none'
                                                                    e.target.parentElement.textContent = employee.EmployeeName?.charAt(0)?.toUpperCase() || '?'
                                                                }}
                                                            />
                                                        ) : (
                                                            employee.EmployeeName?.charAt(0)?.toUpperCase() || '?'
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="text-sm empName">
                                                            {employee.EmployeeName}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {employee.EmployeeCode}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-1 text-sm flex flex-col text-gray-600">
                                                <li className='whitespace-nowrap'> {employee.DepartmentName || '-'}</li>
                                                <li className='whitespace-nowrap'>  {employee.DesignationName || '-'}</li>
                                            </td>
                                            {/* <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                                {employee.DesignationName || '-'}
                                            </td> */}
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusBadge(employee.PermissionStatus)}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${getStatusDotColor(employee.PermissionStatus)}`}></span>
                                                    {employee.PermissionStatus || 'N/A'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                                {formatDate(employee.FromDate)}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                                {formatDate(employee.ToDate)}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-center">
                                                <div
                                                    onClick={() => handleViewDetails(employee)}
                                                    className='addButton py-1'>
                                                    <span className='text-xs'>Extend Date</span>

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
                        <div className="flex items-center justify-between px-4 py-3 bg-white border border-gray-200 rounded-b-lg mt-1">
                            <div className="text-sm text-gray-500">
                                Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredEmployees.length)} of {filteredEmployees.length} entries
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => paginate(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        onClick={() => paginate(page)}
                                        className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${currentPage === page
                                            ? 'bg-[#042E41] text-white'
                                            : 'border border-gray-300 hover:bg-gray-50'
                                            }`}
                                    >
                                        {page}
                                    </button>
                                ))}
                                <button
                                    onClick={() => paginate(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Modal */}
            {isModalOpen && <EmployeeDetailModal />}


            <Modal
                isOpen={showModal}
                onClose={() => setShoMadal(false)}
                title="Select Employee"
                subtitle="Select Employee"
                maxWidth="max-w-6xl"
            >
                <SelectEmployeeOnClientSide/>
            </Modal>
        </div>
    )
}

export default EmployeeClientSide
