import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import { getAllEmployeeListApi } from '../../../Api/hrms';
import {
    Search,
    User,
    Briefcase,
    Calendar,
    Building,
    CheckCircle,
    XCircle,
    UserPlus,
    Clock,
    Mail,
    Phone,
    Users,
    Clipboard
} from 'lucide-react';
import { getProfileImage } from '../../utils/imgeUtils';

function SelectEmployeeOnClientSide() {
    const { user, allEmployees, setAllEmployees } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        employeeId: 0,
        hospitalId: 0,
        hospitalName: '',
        fromDate: new Date().toISOString(),
        toDate: new Date().toISOString(),
        isAllowed: true,
        isActive: true,
        reason: '',
        createdBy: 0,
    });

    const companyId = user?.CompanyId;
    const branchId = user?.BranchId;

    useEffect(() => {
        getAllEmployeeBranchWise();
    }, []);

    const getAllEmployeeBranchWise = async () => {
        const payload = {
            companyId: companyId,
            branchIds: String(branchId),
        };
        try {
            const response = await getAllEmployeeListApi(payload);
            if (response.status === 1) {
                setAllEmployees(response?.data);
            }
        } catch (error) {
            console.log('employees get error:', error);
        }
    };

    const filteredEmployees = allEmployees?.filter(
        (employee) =>
            employee.EmployeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employee.EmployeeCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employee.UserName?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    const handleEmployeeSelect = (employee) => {
        setSelectedEmployee(employee);
        setFormData({
            ...formData,
            employeeId: employee.EmployeeId,
            createdBy: user?.EmployeeId || 0,
        });
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1500));
        console.log('Payload to submit:', formData);
        setIsSubmitting(false);
        // Show success toast or notification here
    };

    return (
        <div className="">
            <div className="">


                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="">
                        <div className="p-5">
                            {/* Search Input */}
                            <div className="relative mb-4">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    className="w-full pl-10 pr-4 py-2.5 inputBox"
                                    placeholder="Search by name, code, or username..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            {/* Employee List */}
                            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1 custom-scrollbar">
                                {filteredEmployees.length > 0 ? (
                                    filteredEmployees.map((employee) => (
                                        <div
                                            key={employee.EmployeeId}
                                            className={`group p-4 rounded-xl border-1 cursor-pointer transition-all duration-200 ${selectedEmployee?.EmployeeId === employee.EmployeeId
                                                ? 'border-[#042E41] bg-[#042E41]/10 shadow-md'
                                                : 'border-slate-200 hover:border-[#042E41] hover:bg-[#042E41]/10'
                                                }`}
                                            onClick={() => handleEmployeeSelect(employee)}
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-[#042E41]/20 flex items-center justify-center textColor font-semibold text-sm overflow-hidden">
                                                        {employee?.ProfileImageBase64 ? (
                                                            <img
                                                                src={getProfileImage(employee?.ProfileImageBase64)}
                                                                alt={employee?.EmployeeName || "Employee"}
                                                                className="w-full h-full object-cover"
                                                                onError={(e) => {
                                                                    e.currentTarget.style.display = "none";
                                                                }}
                                                            />
                                                        ) : (
                                                            employee?.EmployeeName?.charAt(0)?.toUpperCase() || "?"
                                                        )}
                                                    </div>
                                                    <div>
                                                        <h6 className="font-medium text-slate-800 group-hover:text-[#042E41] empName transition-colors">
                                                            {employee.EmployeeName}
                                                        </h6>
                                                        <div className="flex items-center gap-3 text-sm text-slate-500">
                                                            <span className="flex items-center gap-1">
                                                                <Briefcase className="w-3.5 h-3.5" />
                                                                {employee.EmployeeCode}
                                                            </span>
                                                            <span className="flex items-center gap-1">
                                                                <User className="w-3.5 h-3.5" />
                                                                {employee.DesignationName}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${employee.EmploymentStatus === 'Active'
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : 'bg-amber-100 text-amber-700'
                                                            }`}
                                                    >
                                                        {employee.EmploymentStatus}
                                                    </span>
                                                    {selectedEmployee?.EmployeeId === employee.EmployeeId && (
                                                        <CheckCircle className="w-5 h-5 textColor" />
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-12">
                                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <Search className="w-8 h-8 text-slate-400" />
                                        </div>
                                        <p className="text-slate-500 font-medium">No employees found</p>
                                        <p className="text-slate-400 text-sm">Try adjusting your search</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Side - Selection Form */}
                    <div className=" border-l border-gray-200 pl-4">
                        <div className="p-6">
                            {selectedEmployee ? (
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {/* Selected Employee Info */}
                                    <div className="bg-gradient-to-r from-[#042E41]/10 to-[#042E41]/10 rounded-xl p-5 border border-[#042E41]/20">
                                        <div className="flex items-start gap-4">
                                            {console.log("selected emp", selectedEmployee)}
                                            <div className="w-14 h-14 rounded-full bg-[#042E41]/20 flex items-center justify-center textColor font-bold text-xl flex-shrink-0 overflow-hidden">
                                                {selectedEmployee?.ProfileImageBase64 ? (
                                                    <img
                                                        src={getProfileImage(selectedEmployee.ProfileImageBase64)}
                                                        alt={selectedEmployee?.EmployeeName || "Employee"}
                                                        className="w-full h-full object-cover rounded-full"
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = "none";
                                                        }}
                                                    />
                                                ) : (
                                                    <span>
                                                        {selectedEmployee?.EmployeeName?.charAt(0)?.toUpperCase() || "?"}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-slate-800 text-lg">
                                                    {selectedEmployee.EmployeeName}
                                                </h4>
                                                <div className="grid grid-cols-2 gap-1 mt-1 text-sm text-slate-600">
                                                    <span className="flex items-center gap-1">
                                                        <Briefcase className="w-3.5 h-3.5" />
                                                        {selectedEmployee.EmployeeCode}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <User className="w-3.5 h-3.5" />
                                                        {selectedEmployee.DesignationName}
                                                    </span>
                                                    {selectedEmployee.Email && (
                                                        <span className="flex items-center gap-1 col-span-2">
                                                            <Mail className="w-3.5 h-3.5" />
                                                            {selectedEmployee.Email}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                                        {/* <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                                Hospital ID
                                            </label>
                                            <input
                                                type="number"
                                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                                name="hospitalId"
                                                value={formData.hospitalId}
                                                onChange={handleInputChange}
                                                required
                                            />
                                            </div> */}
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                                Hospital Name
                                            </label>
                                            <input
                                                type="text"
                                                className="w-full px-4 py-2.5 inputBox w-full"
                                                name="hospitalName"
                                                value={formData.hospitalName}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                                From Date
                                            </label>
                                            <input
                                                type="datetime-local"
                                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                                name="fromDate"
                                                value={formData.fromDate.slice(0, 16)}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                                To Date
                                            </label>
                                            <input
                                                type="datetime-local"
                                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                                name="toDate"
                                                value={formData.toDate.slice(0, 16)}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            Reason
                                        </label>
                                        <textarea
                                            className="w-full px-4 py-2.5 inputBox"
                                            name="reason"
                                            rows="3"
                                            value={formData.reason}
                                            onChange={handleInputChange}
                                            placeholder="Enter reason for assignment..."
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className={`w-full py-3.5 px-4 addButton ${isSubmitting
                                            ? 'bg-indigo-400 cursor-not-allowed'
                                            : 'addButton'
                                            }`}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Submitting...
                                            </>
                                        ) : (
                                            <>
                                                Submit Assignment
                                            </>
                                        )}
                                    </button>
                                </form>
                            ) : (
                                <div className="text-center py-16">
                                    <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-5">
                                        <UserPlus className="w-12 h-12 text-slate-300" />
                                    </div>
                                    <h4 className="text-xl font-semibold text-slate-700 mb-2">
                                        No Employee Selected
                                    </h4>
                                    <p className="text-slate-400 max-w-sm mx-auto">
                                        Please select an employee from the directory on the left to
                                        begin the assignment process.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SelectEmployeeOnClientSide;