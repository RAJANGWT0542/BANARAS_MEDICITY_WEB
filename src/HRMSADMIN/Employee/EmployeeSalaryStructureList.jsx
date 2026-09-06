import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import { getEmployeeSalaryStructureBranchWise } from '../../../Api/hrms';
import {
    Search,
    Eye,
    Download,
    ChevronDown,
    ChevronUp,
    Users,
    Building2,
    Briefcase,
    IndianRupee,
    Filter,
    Loader2,
    X,
    User,
    Mail,
    Phone,
    Calendar,
    MapPin,
    DollarSign,
    CreditCard,
    FileText,
    Award,
    Clock,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';

function EmployeeSalaryStructureList() {
    const { user } = useAuth();
    const companyId = user?.CompanyId;
    const branchId = user?.BranchId;

    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [salaryStructures, setSalaryStructures] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedEmployeeData, setSelectedEmployeeData] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    useEffect(() => {
        if (companyId) {
            getEmployeeStructure();
        }
    }, [companyId, branchId, selectedEmployee]);

    const getEmployeeStructure = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await getEmployeeSalaryStructureBranchWise(
                companyId,
                branchId,
                selectedEmployee
            );

            console.log('salary structure:', response);

            if (response?.status && response?.data) {
                setSalaryStructures(response.data);
            } else {
                setError(response?.message || 'Failed to fetch salary structures');
            }
        } catch (error) {
            console.log('salary structure error:', error);
            setError(error?.message || 'An error occurred while fetching data');
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount || 0);
    };

    // Filter employees
    const filteredEmployees = salaryStructures.filter(employee => {
        const matchesSearch =
            employee.EmployeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employee.EmployeeCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employee.Email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employee.DepartmentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employee.DesignationName?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = filterStatus === 'all' || employee.EmploymentStatus === filterStatus;

        return matchesSearch && matchesStatus;
    });

    // Pagination
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredEmployees.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Active':
                return 'bg-green-100 text-green-800';
            case 'Inactive':
                return 'bg-red-100 text-red-800';
            case 'On Leave':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusDotColor = (status) => {
        switch (status) {
            case 'Active':
                return 'bg-green-500';
            case 'Inactive':
                return 'bg-red-500';
            case 'On Leave':
                return 'bg-yellow-500';
            default:
                return 'bg-gray-500';
        }
    };

    const handleRowClick = (employee) => {
        setSelectedEmployeeData(employee);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedEmployeeData(null);
    };

    const getImageSrc = (employee) => {
        if (!employee.ProfileImageBase64) return null;
        if (employee.ProfileImageBase64.startsWith('data:image')) {
            return employee.ProfileImageBase64;
        }
        let imageType = 'jpeg';
        if (employee.ProfileImageBase64.startsWith('/9j/')) {
            imageType = 'jpeg';
        } else if (employee.ProfileImageBase64.startsWith('iVBORw0KGgo')) {
            imageType = 'png';
        }
        return `data:image/${imageType};base64,${employee.ProfileImageBase64}`;
    };

    // Employee Detail Modal
    const EmployeeDetailModal = () => {
        if (!selectedEmployeeData) return null;
        const employee = selectedEmployeeData;
        return (
            <div className="fixed inset-0 z-50 overflow-y-auto">
                <div
                    className="fixed inset-0 bg-black/50 bg-opacity-50 transition-opacity"
                    onClick={closeModal}
                ></div>

                <div className="flex items-center justify-center min-h-screen p-4">
                    <div className="relative bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[97vh] overflow-y-auto">
                        <button
                            onClick={closeModal}
                            className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors z-10"
                        >
                            <X size={24} className="text-gray-500" />
                        </button>

                        <div className="p-8">
                            {/* Header Section */}
                            <div className="flex items-center gap-6 mb-6 pb-6 border-b border-gray-200">
                                <div className="flex-shrink-0">
                                    {employee.ProfileImageBase64 ? (
                                        <img
                                            src={getImageSrc(employee)}
                                            alt={employee.EmployeeName}
                                            className="w-24 h-24 rounded-full object-cover border-4 border-gray-200"
                                            onError={(e) => {
                                                e.target.style.display = 'none';
                                            }}
                                        />
                                    ) : (
                                        <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center border-4 border-blue-200">
                                            <span className="text-blue-600 font-bold text-3xl">
                                                {employee.EmployeeName?.charAt(0)?.toUpperCase() || '?'}
                                            </span>
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <h2 className="text-2xl font-bold text-gray-900">{employee.EmployeeName}</h2>
                                    <p className="text-gray-500">{employee.EmployeeCode}</p>
                                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(employee.EmploymentStatus)}`}>
                                            {employee.EmploymentStatus}
                                        </span>
                                        <span className="text-sm text-gray-500">
                                            <Calendar size={14} className="inline mr-1" />
                                            Joined: {new Date(employee.JoiningDate).toLocaleDateString('en-IN')}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Personal Information */}
                            <div className="mb-6">
                                <h3 className="text-md font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <User size={20} className="text-blue-600" />
                                    Personal Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 rounded-lg p-4">
                                    <div>
                                        <p className="text-xs text-gray-500">Email</p>
                                        <p className="text-sm font-medium">{employee.Email || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Phone</p>
                                        <p className="text-sm font-medium">{employee.Phone || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Department</p>
                                        <p className="text-sm font-medium">{employee.DepartmentName}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Designation</p>
                                        <p className="text-sm font-medium">{employee.DesignationName}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Employee Type</p>
                                        <p className="text-sm font-medium">{employee.EmployeeType}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Branch</p>
                                        <p className="text-sm font-medium">{employee.BranchName || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Salary Details */}
                            <div className="mb-6">
                                <h3 className="text-md font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <DollarSign size={20} className="text-green-600" />
                                    Salary Breakdown
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                    <div className="bg-blue-50 rounded-lg p-4">
                                        <p className="text-xs text-gray-500">Gross Salary</p>
                                        <p className="text-md font-bold text-blue-600">{formatCurrency(employee.GrossSalary)}</p>
                                    </div>
                                    <div className="bg-green-50 rounded-lg p-4">
                                        <p className="text-xs text-gray-500">Net Salary</p>
                                        <p className="text-md font-bold text-green-600">{formatCurrency(employee.NetSalary)}</p>
                                    </div>
                                    <div className="bg-red-50 rounded-lg p-4">
                                        <p className="text-xs text-gray-500">Total Deduction</p>
                                        <p className="text-md font-bold text-red-600">{formatCurrency(employee.TotalDeduction)}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 rounded-lg p-4">
                                    {Number(employee.BasicSalary) > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-500">Basic Salary</p>
                                            <p className="text-sm font-medium">{formatCurrency(employee.BasicSalary)}</p>
                                        </div>
                                    )}
                                    {Number(employee.HRA) > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-500">HRA</p>
                                            <p className="text-sm font-medium">{formatCurrency(employee.HRA)}</p>
                                        </div>
                                    )}
                                    {Number(employee.ConveyanceAllowance) > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-500">Conveyance</p>
                                            <p className="text-sm font-medium">{formatCurrency(employee.ConveyanceAllowance)}</p>
                                        </div>
                                    )}
                                    {Number(employee.MedicalAllowance) > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-500">Medical</p>
                                            <p className="text-sm font-medium">{formatCurrency(employee.MedicalAllowance)}</p>
                                        </div>
                                    )}
                                    {Number(employee.SpecialAllowance) > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-500">Special</p>
                                            <p className="text-sm font-medium">{formatCurrency(employee.SpecialAllowance)}</p>
                                        </div>
                                    )}
                                    {Number(employee.OtherAllowance) > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-500">Other</p>
                                            <p className="text-sm font-medium">{formatCurrency(employee.OtherAllowance)}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Deductions */}
                            <div>
                                <h3 className="text-md font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <CreditCard size={20} className="text-red-600" />
                                    Deductions
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 bg-gray-50 rounded-lg p-4">
                                    {Number(employee.PFEmployee) > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-500">PF</p>
                                            <p className="text-sm font-medium">{formatCurrency(employee.PFEmployee)}</p>
                                        </div>
                                    )}
                                    {Number(employee.ESICEmployee) > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-500">ESIC</p>
                                            <p className="text-sm font-medium">{formatCurrency(employee.ESICEmployee)}</p>
                                        </div>
                                    )}
                                    {Number(employee.ProfessionalTax) > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-500">Professional Tax</p>
                                            <p className="text-sm font-medium">{formatCurrency(employee.ProfessionalTax)}</p>
                                        </div>
                                    )}
                                    {Number(employee.TDS) > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-500">TDS</p>
                                            <p className="text-sm font-medium">{formatCurrency(employee.TDS)}</p>
                                        </div>
                                    )}
                                    {Number(employee.OtherDeduction) > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-500">Other</p>
                                            <p className="text-sm font-medium">{formatCurrency(employee.OtherDeduction)}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen">
            {/* Header */}
            <div className="mb-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-md font-bold text-gray-900">Employee Salary Structures</h1>
                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                                <Building2 size={14} />
                                <span>{user?.CompanyName || 'Company'}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <Briefcase size={14} />
                                <span>{user?.BranchName || 'Branch'}</span>
                            </div>
                        </div>
                    </div>
                    <div className="text-sm text-gray-500 bg-gray-100 px-4 py-2 rounded-lg">
                        Total Employees: {filteredEmployees.length}
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="mb-4 bg-white rounded-lg shadow-sm p-4 border border-gray-200">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name, employee code, email, department or designation..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042E41] focus:border-transparent outline-none text-sm"
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <Filter size={18} className="text-gray-500" />
                        <select
                            className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#042E41] focus:border-transparent outline-none text-sm"
                            value={filterStatus}
                            onChange={(e) => {
                                setFilterStatus(e.target.value);
                                setCurrentPage(1);
                            }}
                        >
                            <option value="all">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                            <option value="On Leave">On Leave</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Table */}
            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="text-center">
                        <Loader2 className="animate-spin text-[#042E41] mx-auto mb-4" size={48} />
                        <p className="text-gray-600">Loading salary structures...</p>
                    </div>
                </div>
            ) : error ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                    <p className="text-red-600">{error}</p>
                    <button
                        onClick={getEmployeeStructure}
                        className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                        Retry
                    </button>
                </div>
            ) : filteredEmployees.length === 0 ? (
                <div className="bg-white rounded-xl shadow-md p-12 text-center">
                    <div className="text-gray-400 mb-4">
                        <Users size={48} className="mx-auto" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No employees found</h3>
                    <p className="text-gray-500">
                        {searchTerm ? 'Try adjusting your search criteria' : 'No salary structures available for this branch'}
                    </p>
                </div>
            ) : (
                <>
                    <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-color uppercase tracking-wider">
                                            Employee
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-color uppercase tracking-wider">
                                            Dep/Des
                                        </th>
                                        {/* <th className="px-4 py-3 text-left text-xs font-bold text-color uppercase tracking-wider">
                                            Designation
                                        </th> */}
                                        <th className="px-4 py-3 text-left text-xs font-bold text-color uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-color uppercase tracking-wider">
                                            Gross Salary
                                        </th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-color uppercase tracking-wider">
                                            Net Salary
                                        </th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-color uppercase tracking-wider">
                                            Deduction
                                        </th>
                                        <th className="px-4 py-3 text-center text-xs font-bold text-color uppercase tracking-wider">
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {currentItems.map((employee) => {
                                        const imageSrc = getImageSrc(employee);
                                        return (
                                            <tr 
                                                key={employee.EmployeeId} 
                                                className="hover:bg-gray-50 transition-colors cursor-pointer"
                                                onClick={() => handleRowClick(employee)}
                                            >
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-14 w-14 rounded-full bg-gradient-to-r from-[#042E41] to-[#063a52] flex items-center justify-center text-white font-bold text-sm overflow-hidden flex-shrink-0">
                                                            {imageSrc ? (
                                                                <img
                                                                    src={imageSrc}
                                                                    alt={employee.EmployeeName}
                                                                    className="w-full h-full object-cover"
                                                                    onError={(e) => {
                                                                        e.target.style.display = 'none';
                                                                        e.target.parentElement.textContent = employee.EmployeeName?.charAt(0)?.toUpperCase() || '?';
                                                                        e.target.parentElement.className = "h-10 w-10 rounded-full bg-gradient-to-r from-[#042E41] to-[#063a52] flex items-center justify-center text-white font-bold text-sm flex-shrink-0";
                                                                    }}
                                                                />
                                                            ) : (
                                                                employee.EmployeeName?.charAt(0)?.toUpperCase() || '?'
                                                            )}
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {employee.EmployeeName}
                                                            </div>
                                                            <div className="text-[10px] text-gray-500">
                                                                {employee.EmployeeCode}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-sm flex flex-col text-gray-600">
                                                    <span className='whitespace-nowrap '> {employee.DepartmentName || '-'}</span>
                                                    <span className='whitespace-nowrap '> {employee.DesignationName || '-'}</span>
                                                </td>
                                                {/* <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                                    
                                                </td> */}
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(employee.EmploymentStatus)}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${getStatusDotColor(employee.EmploymentStatus)}`}></span>
                                                        {employee.EmploymentStatus || 'N/A'}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-blue-600 text-right">
                                                    {formatCurrency(employee.GrossSalary)}
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-green-600 text-right">
                                                    {formatCurrency(employee.NetSalary)}
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-red-600 text-right">
                                                    {formatCurrency(employee.TotalDeduction)}
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-center">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleRowClick(employee);
                                                        }}
                                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="View Details"
                                                    >
                                                        <Eye size={18} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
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
                                        className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                                            currentPage === page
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
        </div>
    );
}

export default EmployeeSalaryStructureList;