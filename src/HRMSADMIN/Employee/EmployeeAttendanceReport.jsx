import React, { useEffect, useState, useMemo } from 'react'
import { getAllEmployeeAttandanceReportApi } from '../../../Api/hrms'
import { useAuth } from '../../../hook/AuthContext'
import {
    Search, X, Calendar, ChevronLeft, ChevronRight, User,
    MapPin, Smartphone, Globe, Clock, Eye,
    CheckCircle, XCircle, Clock as ClockIcon
} from 'lucide-react'
import { DateRangePicker } from 'react-date-range'
import 'react-date-range/dist/styles.css'
import 'react-date-range/dist/theme/default.css'

function EmployeeAttendanceReport() {
    const [attendanceData, setAttendanceData] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedEmployee, setSelectedEmployee] = useState(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [imageError, setImageError] = useState({})
    const [selectedRecord, setSelectedRecord] = useState(null)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [showDatePicker, setShowDatePicker] = useState(false)
    const [pagination, setPagination] = useState({
        pageNumber: 1,
        pageSize: 10,
        totalRecords: 0,
        totalPages: 0
    })
    const { user, fromDate, toDate } = useAuth()

    // Initialize date range from auth context or defaults
    const getInitialDateRange = () => {
        let startDate, endDate

        if (fromDate && toDate) {
            startDate = new Date(fromDate)
            endDate = new Date(toDate)
        } else {
            const today = new Date()
            const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
            startDate = firstDay
            endDate = today
        }

        return {
            startDate: startDate,
            endDate: endDate,
            key: 'selection'
        }
    }

    const [dateRange, setDateRange] = useState(getInitialDateRange())

    // Update date range when auth context changes
    useEffect(() => {
        if (fromDate && toDate) {
            setDateRange({
                startDate: new Date(fromDate),
                endDate: new Date(toDate),
                key: 'selection'
            })
        }
    }, [fromDate, toDate])

    // Format dates for API
    const formatDateForApi = (date) => {
        if (!date) return ''
        const d = new Date(date)
        return d.toISOString().split('T')[0]
    }

    useEffect(() => {
        getAttendanceReport()
    }, [dateRange, pagination.pageNumber, pagination.pageSize])

    const getAttendanceReport = async () => {
        const employeeId = selectedEmployee?.employeeId ?? null;
        const fromDateStr = formatDateForApi(dateRange.startDate)
        const toDateStr = formatDateForApi(dateRange.endDate)

        try {
            setLoading(true)
            const response = await getAllEmployeeAttandanceReportApi(
                employeeId,
                fromDateStr,
                toDateStr,
                pagination.pageNumber,
                pagination.pageSize
            )
            console.log("report :", response)
            if (response.status === 1) {
                setAttendanceData(response.data || [])
                setPagination({
                    pageNumber: response.pageNumber,
                    pageSize: response.pageSize,
                    totalRecords: response.totalRecords,
                    totalPages: response.totalPages
                })
            }
        } catch (error) {
            console.log('report error:', error)
        } finally {
            setLoading(false)
        }
    }

    // Filter attendance data based on search term
    const filteredData = useMemo(() => {
        if (!searchTerm.trim()) return attendanceData

        const searchLower = searchTerm.toLowerCase().trim()
        return attendanceData.filter((record) => {
            const employeeName = (record.EmployeeName || '').toLowerCase()
            const employeeCode = (record.EmployeeCode || '').toLowerCase()
            const address = (record.Address || '').toLowerCase()
            const checkInDevice = (record.CheckInDeviceName || '').toLowerCase()
            const checkOutDevice = (record.CheckOutDeviceName || '').toLowerCase()

            return (
                employeeName.includes(searchLower) ||
                employeeCode.includes(searchLower) ||
                address.includes(searchLower) ||
                checkInDevice.includes(searchLower) ||
                checkOutDevice.includes(searchLower)
            )
        })
    }, [attendanceData, searchTerm])



    const formatTime = (dateTime) => {
        if (!dateTime) return '-'
        const date = new Date(dateTime)
        return date.toLocaleString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        })
    }

    const formatDate = (dateTime) => {
        if (!dateTime) return '-'
        const date = new Date(dateTime)
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: '2-digit'
        })
    }

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            setPagination(prev => ({ ...prev, pageNumber: newPage }))
        }
    }

    const clearSearch = () => {
        setSearchTerm('')
    }

    const handleDateChange = (item) => {
        setDateRange(item.selection)
        setShowDatePicker(false)
    }

    const handleRowClick = (record) => {
        setSelectedRecord(record)
        setIsModalOpen(true)
    }

    const closeModal = () => {
        setIsModalOpen(false)
        setSelectedRecord(null)
    }

    // Modal Component
    const AttendanceModal = ({ isOpen, onClose, data }) => {
        if (!isOpen || !data) return null
        return (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
                {/* Backdrop */}
                <div
                    className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                    onClick={onClose}
                />

                {/* Modal */}
                <div
                    className="relative z-10 w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Modal Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-[#042E41] to-[#063a52] shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center overflow-hidden border-2 border-white/50">
                                {data.ProfileImageBase64 ? (
                                    <img
                                        src={
                                            data.ProfileImageBase64
                                                ? `data:image/jpeg;base64,${data.ProfileImageBase64}`
                                                : '/default-profile.png'
                                        }
                                        alt={data.EmployeeName || 'Employee'}
                                        className="h-full w-full object-cover"
                                        onError={() =>
                                            setImageError(prev => ({
                                                ...prev,
                                                [data.EmployeeId]: true
                                            }))
                                        }
                                    />
                                ) : (
                                    <User size={24} className="text-white" />
                                )}
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-white capitalize">
                                    {data.EmployeeName || 'Employee'}
                                </h2>
                                <p className="text-white/80 text-sm">
                                    {data.EmployeeCode || 'N/A'} • {formatDate(data.AttendanceDate)}
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-9 h-9 flex items-center justify-center rounded-full text-white/70 hover:text-white hover:bg-white/20 transition"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Modal Body */}
                    <div className="p-6 overflow-y-auto flex-1">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Check-In Card */}
                            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                                <div className="flex items-center gap-2 mb-3">
                                    <CheckCircle size={20} className="text-green-600" />
                                    <h3 className="font-semibold text-green-800">Check-In</h3>
                                </div>
                                {data.CheckInTime ? (
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-sm text-gray-700">
                                            <ClockIcon size={16} className="text-gray-400" />
                                            <span className="font-medium">{formatTime(data.CheckInTime)}</span>
                                        </div>
                                        <div className="flex items-start gap-2 text-sm text-gray-600">
                                            <MapPin size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
                                            <span className="text-xs">{data.Address || 'Address not available'}</span>
                                        </div>
                                        {data.Latitude && data.Longitude && (
                                            <div className="text-xs text-gray-500">
                                                📍 {data.Latitude.toFixed(4)}, {data.Longitude.toFixed(4)}
                                            </div>
                                        )}
                                        <div className="flex items-center gap-2 text-xs text-gray-500">
                                            <Smartphone size={14} />
                                            <span>{data.CheckInDeviceName || 'N/A'}</span>
                                            <span className="mx-1">•</span>
                                            <Globe size={14} />
                                            <span>{data.CheckInDeviceIP || 'N/A'}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-500">No check-in record found</p>
                                )}
                            </div>

                            {/* Check-Out Card */}
                            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                                <div className="flex items-center gap-2 mb-3">
                                    <XCircle size={20} className="text-red-600" />
                                    <h3 className="font-semibold text-red-800">Check-Out</h3>
                                </div>
                                {data.CheckOutTime ? (
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-sm text-gray-700">
                                            <ClockIcon size={16} className="text-gray-400" />
                                            <span className="font-medium">{formatTime(data.CheckOutTime)}</span>
                                        </div>
                                        <div className="flex items-start gap-2 text-sm text-gray-600">
                                            <MapPin size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
                                            <span className="text-xs">{data.Address || 'Address not available'}</span>
                                        </div>
                                        {data.Latitude && data.Longitude && (
                                            <div className="text-xs text-gray-500">
                                                📍 {data.Latitude.toFixed(4)}, {data.Longitude.toFixed(4)}
                                            </div>
                                        )}
                                        <div className="flex items-center gap-2 text-xs text-gray-500">
                                            <Smartphone size={14} />
                                            <span>{data.CheckOutDeviceName || 'N/A'}</span>
                                            <span className="mx-1">•</span>
                                            <Globe size={14} />
                                            <span>{data.CheckOutDeviceIP || 'N/A'}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-500">No check-out record found</p>
                                )}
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
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#042E41]"></div>
            </div>
        )
    }

    return (
        <div className="mx-auto">
            {/* Header Section */}
            <div className="mb-6">
                <h1 className="text-md font-bold text-gray-800">Employee Attendance Report</h1>
                <p className="text-xs text-gray-600 mt-1">
                    Total Records: {pagination.totalRecords} | Page {pagination.pageNumber} of {pagination.totalPages}
                </p>
            </div>

            {/* Filters Section */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-4 border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    {/* Search Input */}
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search size={16} className="text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by Name, Code, Address, Device..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-8 py-2 inputBox text-sm"
                        />
                        {searchTerm && (
                            <button
                                type="button"
                                onClick={clearSearch}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    {/* Date Range Picker */}
                    <div className="relative col-span-1 md:col-span-2">
                        <button
                            onClick={() => setShowDatePicker(!showDatePicker)}
                            className="w-full flex items-center justify-between px-4 py-2 inputBox text-sm"
                        >
                            <div className="flex items-center gap-2">
                                <Calendar size={16} className="text-gray-500" />
                                <span className="text-gray-700">
                                    {dateRange.startDate && dateRange.endDate ? (
                                        `${formatDate(dateRange.startDate)} - ${formatDate(dateRange.endDate)}`
                                    ) : (
                                        'Select Date Range'
                                    )}
                                </span>
                            </div>
                            <ChevronLeft
                                size={16}
                                className={`text-gray-400 transform transition-transform ${showDatePicker ? 'rotate-90' : '-rotate-90'}`}
                            />
                        </button>

                        {showDatePicker && (
                            <div className="absolute top-full left-0 mt-2 z-50 shadow-lg rounded-lg overflow-auto bg-white">
                                <div className="p-2 border-b border-gray-100 flex justify-end">
                                    <button
                                        onClick={() => setShowDatePicker(false)}
                                        className="text-sm text-gray-500 hover:text-gray-700"
                                    >
                                        Close
                                    </button>
                                </div>
                                <DateRangePicker
                                    ranges={[dateRange]}
                                    onChange={handleDateChange}
                                    moveRangeOnFirstSelection={false}
                                    months={2}
                                    direction="horizontal"
                                    showDateDisplay={false}
                                    className="custom-date-range"
                                />
                            </div>
                        )}
                    </div>

                    {/* Apply Button */}
                    <button
                        onClick={() => getAttendanceReport()}
                        className="px-4 py-2 bg-[#042E41] text-white rounded-lg hover:bg-[#063a52] transition-colors text-sm font-medium flex items-center justify-center gap-2"
                    >
                        <Calendar size={16} />
                        Apply
                    </button>
                </div>

                {/* Search Results Count */}
                {searchTerm && (
                    <div className="mt-3 text-sm text-gray-500">
                        Found {filteredData.length} record{filteredData.length !== 1 ? 's' : ''}
                        {filteredData.length === 0 && ' matching your search'}
                    </div>
                )}
            </div>

            {/* Table Section */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Employee
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Check-In
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Check-Out
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Location
                                </th>
                                {/* <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Action
                                </th> */}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredData.length > 0 ? (
                                filteredData.map((record) => {
                                    return (
                                        <tr
                                            key={record.EmployeeId}
                                            className="hover:bg-gray-50 transition-colors cursor-pointer"
                                            onClick={() => handleRowClick(record)}
                                        >
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-full bg-gray-100 border-2 border-gray-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                                                        {record.ProfileImageBase64 ? (
                                                            <img
                                                                src={
                                                                    record.ProfileImageBase64
                                                                        ? `data:image/jpeg;base64,${record.ProfileImageBase64}`
                                                                        : '/default-profile.png'
                                                                }
                                                                alt={record.EmployeeName || 'Employee'}
                                                                className="h-full w-full object-cover"
                                                                onError={() =>
                                                                    setImageError(prev => ({
                                                                        ...prev,
                                                                        [record.EmployeeId]: true
                                                                    }))
                                                                }
                                                            />
                                                        ) : (
                                                            <User size={20} className="text-gray-400" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900 capitalize">
                                                            {record.EmployeeName || '-'}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            ID: {record.EmployeeCode || '-'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="text-sm text-gray-900">
                                                    {formatDate(record.AttendanceDate)}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                {record.CheckInTime ? (
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-medium text-green-700">
                                                            {formatTime(record.CheckInTime)}
                                                        </span>
                                                        <span className="text-xs text-gray-500 truncate max-w-[150px]">
                                                            {record.CheckInDeviceName || 'N/A'}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-gray-400">-</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                {record.CheckOutTime ? (
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-medium text-red-700">
                                                            {formatTime(record.CheckOutTime)}
                                                        </span>
                                                        <span className="text-xs text-gray-500 truncate max-w-[150px]">
                                                            {record.CheckOutDeviceName || 'N/A'}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-gray-400">-</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                                    <MapPin size={14} className="flex-shrink-0" />
                                                    <span className="truncate max-w-[150px]">
                                                        {record.Address || '-'}
                                                    </span>
                                                </div>
                                            </td>
                                            {/* <td className="px-4 py-3 text-center">
                                                <button
                                                    className="p-2 bg-[#042E41] text-white rounded-lg hover:bg-[#063a52] transition-colors inline-flex items-center gap-1 text-xs"
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        handleRowClick(record)
                                                    }}
                                                >
                                                    <Eye size={14} />
                                                    View Details
                                                </button>
                                            </td> */}
                                        </tr>
                                    )
                                })
                            ) : (
                                <tr>
                                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                        <div className="flex flex-col items-center gap-2">
                                            <Search size={32} className="text-gray-300" />
                                            <span>No attendance records found</span>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Section */}
                {pagination.totalRecords > 0 && (
                    <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                            <div className="text-sm text-gray-700">
                                Showing <span className="font-medium">{filteredData.length}</span> of{' '}
                                <span className="font-medium">{pagination.totalRecords}</span> records
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    className="p-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    disabled={pagination.pageNumber <= 1}
                                    onClick={() => handlePageChange(pagination.pageNumber - 1)}
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <span className="px-4 py-1 text-sm bg-[#042E41] text-white rounded-lg">
                                    {pagination.pageNumber} / {pagination.totalPages}
                                </span>
                                <button
                                    className="p-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    disabled={pagination.pageNumber >= pagination.totalPages}
                                    onClick={() => handlePageChange(pagination.pageNumber + 1)}
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Summary Cards */}


            {/* Attendance Modal */}
            <AttendanceModal
                isOpen={isModalOpen}
                onClose={closeModal}
                data={selectedRecord}
            />
        </div>
    )
}

export default EmployeeAttendanceReport