import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import { FiSearch, FiX, FiUser, FiCalendar, FiCheckCircle, FiPlus, FiTrash2, FiSave } from 'react-icons/fi';
import {
    FaUserCircle,
    FaRupeeSign,
    FaDollarSign,
    FaRegCalendarAlt,
} from 'react-icons/fa';
import { addNewEmployeeStructureApi } from '../../../Api/hrms';
import { toast } from 'react-toastify';


const EmployeeManageSalary = () => {
    const { allEmployees, user } = useAuth();

    // STATE

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [showEmployeeDropdown, setShowEmployeeDropdown] = useState(false);
    const [loading, setLoading] = useState(false);
    const [filteredEmployees, setFilteredEmployees] = useState([]);


    // Salary form state
    const [salaryData, setSalaryData] = useState({
        employeeId: 0,
        basicSalary: 0,
        hra: 0,
        ta: 0,
        da: 0,
        conveyanceAllowance: 0,
        medicalAllowance: 0,
        specialAllowance: 0,
        otherAllowance: 0,
        pfEmployee: 0,
        esicEmployee: 0,
        professionalTax: 0,
        tds: 0,
        otherDeduction: 0,
        effectiveFrom: new Date().toISOString(),
        createdBy: user?.UserId || 0,
    });

    // EFFECTS

    useEffect(() => {
        if (!allEmployees || !Array.isArray(allEmployees)) {
            setFilteredEmployees([]);
            return;
        }

        const searchLower = searchTerm.toLowerCase().trim();
        if (!searchLower) {
            setFilteredEmployees(allEmployees);
            return;
        }

        const filtered = allEmployees.filter(emp => {
            const name = (emp.EmployeeName || emp.firstName || '').toLowerCase();
            const code = (emp.EmployeeCode || '').toLowerCase();
            const email = (emp.email || '').toLowerCase();
            return name.includes(searchLower) ||
                code.includes(searchLower) ||
                email.includes(searchLower);
        });

        setFilteredEmployees(filtered);
    }, [searchTerm, allEmployees]);

    // Auto-calculate HRA, PF, ESIC when basic salary changes
    useEffect(() => {
        const basicSalary = parseFloat(salaryData.basicSalary) || 0;

        if (basicSalary > 0) {
            setSalaryData(prev => ({
                ...prev,
                hra: parseFloat((basicSalary * 0.4).toFixed(2)),
                pfEmployee: parseFloat((basicSalary * 0.12).toFixed(2)),
                esicEmployee: parseFloat((basicSalary * 0.0075).toFixed(2)),
            }));
        } else {
            setSalaryData(prev => ({
                ...prev,
                hra: 0,
                pfEmployee: 0,
                esicEmployee: 0,
            }));
        }
    }, [salaryData.basicSalary]);

    // HANDLERS

    const handleEmployeeSelect = (employee) => {
        setSelectedEmployee(employee);
        setSalaryData(prev => ({
            ...prev,
            employeeId: employee.EmployeeId || employee.id || 0,
        }));
        setShowEmployeeDropdown(false);
        setSearchTerm('');
    };

    const handleInputChange = (field, value) => {
        // Allow only numbers and decimals
        const numericValue = value.replace(/[^0-9.]/g, '');
        const parsedValue = numericValue === '' ? '' : parseFloat(numericValue);
        setSalaryData(prev => ({
            ...prev,
            [field]: parsedValue || 0,
        }));
    };

    const handleDateChange = (event) => {
        const date = event.target.value;
        if (date) {
            const dateObj = new Date(date);
            setSalaryData(prev => ({
                ...prev,
                effectiveFrom: dateObj.toISOString(),
            }));
        }
    };

    const handleSubmit = async () => {
        // Validation
        if (!selectedEmployee) {
            alert("Please select an employee");
            return;
        }

        if (!salaryData.basicSalary || salaryData.basicSalary <= 0) {
            alert("Please enter Basic Salary");
            return;
        }

        if (!salaryData.effectiveFrom) {
            alert("Please select Effective From date");
            return;
        }

        setLoading(true);

        try {
            const payload = {
                employeeId: Number(salaryData.employeeId),
                basicSalary: parseFloat(salaryData.basicSalary) || 0,
                hra: parseFloat(salaryData.hra) || 0,
                ta: parseFloat(salaryData.ta) || 0,
                da: parseFloat(salaryData.da) || 0,
                conveyanceAllowance:
                    parseFloat(salaryData.conveyanceAllowance) || 0,
                medicalAllowance:
                    parseFloat(salaryData.medicalAllowance) || 0,
                specialAllowance:
                    parseFloat(salaryData.specialAllowance) || 0,
                otherAllowance:
                    parseFloat(salaryData.otherAllowance) || 0,

                pfEmployee: parseFloat(salaryData.pfEmployee) || 0,
                esicEmployee: parseFloat(salaryData.esicEmployee) || 0,
                professionalTax:
                    parseFloat(salaryData.professionalTax) || 0,
                tds: parseFloat(salaryData.tds) || 0,
                otherDeduction:
                    parseFloat(salaryData.otherDeduction) || 0,

                effectiveFrom: salaryData.effectiveFrom,
                createdBy: Number(user?.UserId) || 0,
            };

            console.log("Salary Payload:", payload);
            const response = await addNewEmployeeStructureApi(payload);
            console.log("Salary API Response:", response);

            if (response?.data.status === 1) {
                toast.success(
                    response?.data?.message || "Salary Structure Created Successfully"
                );

                resetForm();
            } else {
                toast.warning(
                    response?.message || "Failed to create Salary Structure"
                );
            }

        } catch (error) {
            console.error(
                "Error saving salary:",
                error.response?.data || error.message
            );

            toast.error(
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Failed to save salary. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setSelectedEmployee(null);
        setSalaryData({
            employeeId: 0,
            basicSalary: 0,
            hra: 0,
            ta: 0,
            da: 0,
            conveyanceAllowance: 0,
            medicalAllowance: 0,
            specialAllowance: 0,
            otherAllowance: 0,
            pfEmployee: 0,
            esicEmployee: 0,
            professionalTax: 0,
            tds: 0,
            otherDeduction: 0,
            effectiveFrom: new Date().toISOString(),
            createdBy: user?.UserId || 0,
        });
    };

    // CALCULATIONS

    const calculateTotalEarnings = useCallback(() => {
        const earnings = [
            salaryData.basicSalary,
            salaryData.hra,
            salaryData.ta,
            salaryData.da,
            salaryData.conveyanceAllowance,
            salaryData.medicalAllowance,
            salaryData.specialAllowance,
            salaryData.otherAllowance,
        ];
        return earnings.reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
    }, [salaryData]);

    const calculateTotalDeductions = useCallback(() => {
        const deductions = [
            salaryData.pfEmployee,
            salaryData.esicEmployee,
            salaryData.professionalTax,
            salaryData.tds,
            salaryData.otherDeduction,
        ];
        return deductions.reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
    }, [salaryData]);

    const calculateNetSalary = useCallback(() => {
        return calculateTotalEarnings() - calculateTotalDeductions();
    }, [calculateTotalEarnings, calculateTotalDeductions]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        }).format(amount || 0);
    };

    const formatDateDisplay = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    // SALARY FIELDS CONFIGURATION

    const earningsFields = [
        { key: 'basicSalary', label: 'Basic Salary', placeholder: 'Enter basic salary', icon: '💰', required: true },
        { key: 'hra', label: 'HRA (40%)', placeholder: 'Auto-calculated', icon: '🏠', autoCalc: true },
        { key: 'ta', label: 'TA', placeholder: 'Enter TA', icon: '🚗' },
        { key: 'da', label: 'DA', placeholder: 'Enter DA', icon: '📊' },
        { key: 'conveyanceAllowance', label: 'Conveyance Allowance', placeholder: 'Enter conveyance', icon: '🚌' },
        { key: 'medicalAllowance', label: 'Medical Allowance', placeholder: 'Enter medical', icon: '🏥' },
        { key: 'specialAllowance', label: 'Special Allowance', placeholder: 'Enter special', icon: '⭐' },
        { key: 'otherAllowance', label: 'Other Allowance', placeholder: 'Enter other', icon: '➕' },
    ];

    const deductionFields = [
        { key: 'pfEmployee', label: 'PF (12%)', placeholder: 'Auto-calculated', icon: '🏦', autoCalc: true },
        { key: 'esicEmployee', label: 'ESIC (0.75%)', placeholder: 'Auto-calculated', icon: '🩺', autoCalc: true },
        { key: 'professionalTax', label: 'Professional Tax', placeholder: 'Enter professional tax', icon: '📋' },
        { key: 'tds', label: 'TDS', placeholder: 'Enter TDS', icon: '📉' },
        { key: 'otherDeduction', label: 'Other Deduction', placeholder: 'Enter other deduction', icon: '➖' },
    ];

    // RENDER HELPERS

    const renderField = (field, isEarning = true) => {
        const value = salaryData[field.key] || 0;
        const isAutoCalc = field.autoCalc || false;

        return (
            <div key={field.key} className="space-y-1">
                <label className="flex items-center gap-1 text-xs font-medium text-gray-700">
                    {field.label}
                    {field.required && <span className="text-red-500">*</span>}
                    {isAutoCalc && (
                        <span className="text-[10px] text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded">Auto</span>
                    )}
                </label>
                <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                        ₹
                    </span>
                    <input
                        type="text"
                        value={value || ''}
                        onChange={(e) => handleInputChange(field.key, e.target.value)}
                        placeholder={field.placeholder}
                        className={`
                            w-full pl-8 pr-3 py-2.5 text-sm inputBox
                            ${isAutoCalc
                                ? 'bg-gray-50 text-blue-600 font-semibold border-gray-200 cursor-not-allowed'
                                : 'bg-white border-gray-300 hover:border-gray-400'
                            }
            `}
                        readOnly={isAutoCalc}
                    />
                </div>
            </div>
        );
    };

    // MAIN RENDER

    return (
        <div className="min-h-screen ">
            <div className="">
                <div className="flex items-center justify-between mb-4 ">
                    <div>
                        <h1 className="text-lg font-bold text-gray-800 flex items-center gap-3">
                            <div className="p-2.5 bg-[#032e40] rounded-xl text-white">
                                <FaDollarSign size={20} />
                            </div>
                            Manage Salary
                        </h1>
                        <p className="text-xs text-gray-500 mt-1 ml-1">
                            Create and manage employee salary structures
                        </p>
                    </div>
                    <div className="relative overflow-hidden bg-gradient-to-r from-[#032e40] to-[#0a4a5e] rounded-2xl px-6 py-4 shadow-xl">
                        {/* Background Decorations */}
                        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="absolute bottom-0 left-0 w-36 h-36 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

                        <div className="relative z-10">
                            <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-white">

                                {/* Net Salary */}
                                <div className="text-center md:text-left">
                                    <p className="text-xs font-medium opacity-80 uppercase tracking-wider">
                                        Net Salary
                                    </p>

                                    <p className="text-lg font-bold mt-1">
                                        {formatCurrency(calculateNetSalary())}
                                    </p>
                                </div>

                                {/* Divider */}
                                <div className="hidden md:block w-px h-10 bg-white/20" />

                                {/* Earnings & Deductions */}
                                <div className="flex flex-col sm:flex-row items-center gap-5 md:gap-8 w-full md:w-auto">

                                    {/* Total Earnings */}
                                    <div className="text-center">
                                        <p className="text-[11px] opacity-70">
                                            Total Earnings
                                        </p>

                                        <p className="text-lg font-semibold text-green-300 mt-0.5">
                                            {formatCurrency(calculateTotalEarnings())}
                                        </p>
                                    </div>

                                    {/* Small Divider */}
                                    <div className="hidden sm:block w-px h-8 bg-white/20" />

                                    {/* Total Deductions */}
                                    <div className="text-center">
                                        <p className="text-[11px] opacity-70">
                                            Total Deductions
                                        </p>

                                        <p className="text-lg font-semibold text-red-300 mt-0.5">
                                            {formatCurrency(calculateTotalDeductions())}
                                        </p>
                                    </div>

                                </div>
                            </div>
                        </div>
                    </div>
                    {selectedEmployee && (
                        <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-sm border border-gray-200">
                            <div className="w-8 h-8 rounded-full bg-[#032e40]/10 flex items-center justify-center">
                                <span className="text-[#032e40] font-semibold text-sm">
                                    {(selectedEmployee.EmployeeName || '').charAt(0).toUpperCase()}
                                </span>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-800">
                                    {selectedEmployee.EmployeeName}
                                </p>
                                <p className="text-[10px] text-gray-400">
                                    {selectedEmployee.EmployeeCode}
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    {/* Employee Selection */}
                    <div className="">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Employee <span className="text-red-500">*</span>
                        </label>

                        <div className="relative">
                            <div className="relative">
                                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onFocus={() => setShowEmployeeDropdown(true)}
                                    placeholder="Search employee by name, code, or email..."
                                    className="w-full pl-10 pr-10 py-3 inputBox"
                                />
                                {searchTerm && (
                                    <button
                                        onClick={() => setSearchTerm('')}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                                    >
                                        <FiX size={18} />
                                    </button>
                                )}
                            </div>

                            {/* Employee Dropdown */}
                            {showEmployeeDropdown && (
                                <>
                                    <div
                                        className="fixed inset-0 z-40"
                                        onClick={() => setShowEmployeeDropdown(false)}
                                    />
                                    <div className="absolute z-50 w-full mt-2 bg-white rounded-xl shadow-xl border border-gray-200 max-h-80 overflow-y-auto">
                                        {filteredEmployees.length === 0 ? (
                                            <div className="p-6 text-center">
                                                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                                    <FiUser className="text-2xl text-gray-400" />
                                                </div>
                                                <p className="text-sm font-medium text-gray-600">No employees found</p>
                                                <p className="text-xs text-gray-400 mt-1">Try a different search term</p>
                                            </div>
                                        ) : (
                                            filteredEmployees.map((emp) => (
                                                <button
                                                    key={emp.EmployeeId || emp.id}
                                                    onClick={() => handleEmployeeSelect(emp)}
                                                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition border-b border-gray-100 last:border-0 text-left group"
                                                >
                                                    <div className="w-10 h-10 rounded-full bg-[#032e40]/10 flex items-center justify-center flex-shrink-0 group-hover:bg-[#032e40] transition">
                                                        <span className="text-[#032e40] font-semibold text-sm group-hover:text-white transition">
                                                            {(emp.EmployeeName || '').charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-medium text-gray-800 truncate">
                                                            {emp.EmployeeName}
                                                        </p>
                                                        <div className="flex items-center gap-2 text-xs text-gray-500">
                                                            <span className="bg-gray-100 px-2 py-0.5 rounded text-[10px] font-mono">
                                                                {emp.EmployeeCode}
                                                            </span>
                                                            <span className="text-gray-300">•</span>
                                                            <span className="truncate">{emp.DesignationName || 'N/A'}</span>
                                                        </div>
                                                    </div>
                                                    {selectedEmployee?.EmployeeId === emp.EmployeeId && (
                                                        <FiCheckCircle className="text-green-500 flex-shrink-0" size={18} />
                                                    )}
                                                </button>
                                            ))
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Effective Date */}
                    <div className="">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <span className="flex items-center gap-2">
                                <FaRegCalendarAlt className="text-[#032e40]" />
                                Effective From <span className="text-red-500">*</span>
                            </span>
                        </label>
                        <input
                            type="date"
                            value={salaryData.effectiveFrom ? new Date(salaryData.effectiveFrom).toISOString().split('T')[0] : ''}
                            onChange={handleDateChange}
                            max={new Date().toISOString().split('T')[0]}
                            className="w-full px-4 py-3 inputBox"
                        />
                        {salaryData.effectiveFrom && (
                            <p className="text-xs text-gray-400 mt-2">
                                Selected: {formatDateDisplay(salaryData.effectiveFrom)}
                            </p>
                        )}


                    </div>
                </div>

                {selectedEmployee && (
                    <div className="space-y-6">
                        {/* Earnings Section */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-md font-semibold text-gray-800 flex items-center gap-2">
                                    <div className="p-1.5 bg-green-100 rounded-lg">
                                        <FaRupeeSign className="text-green-600" size={16} />
                                    </div>
                                    Earnings
                                </h2>
                                <span className="text-xs text-gray-400">Amounts in ₹</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {earningsFields.map((field) => renderField(field, true))}
                            </div>

                            {/* Total Earnings */}

                        </div>

                        {/* Deductions Section */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-md font-semibold text-gray-800 flex items-center gap-2">
                                    <div className="p-1.5 bg-red-100 rounded-lg">
                                        <FiTrash2 className="text-red-600" size={16} />
                                    </div>
                                    Deductions
                                </h2>
                                <span className="text-xs text-gray-400">Amounts in ₹</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {deductionFields.map((field) => renderField(field, false))}
                            </div>
                        </div>


                        {/* Action Buttons */}
                        <div className='flex flex-row justify-end '>
                            <div className="flex flex-row justify-center gap-2 w-1/2 ">
                                {/* Reset Button - Left Side */}
                                <button
                                    onClick={resetForm}
                                    className="flex-1 px-6 py-3 cancleButton flex items-center justify-center gap-2"
                                >

                                    Reset
                                </button>

                                {/* Save Button - Right Side */}
                                <button
                                    onClick={handleSubmit}
                                    disabled={loading}
                                    className={`
                                flex-1 px-6 py-3 addButton 
                                ${loading ? 'opacity-70 cursor-not-allowed' : ''}
                                `}
                                >
                                    {loading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>

                                            Save
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* ============================================================
            NO EMPLOYEE SELECTED
        ============================================================ */}
                {!selectedEmployee && (
                    <div className="text-center py-20">
                        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FaUserCircle className="text-5xl text-gray-300" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-600">No Employee Selected</h3>
                        <p className="text-sm text-gray-400 mt-1">
                            Search and select an employee to manage their salary structure
                        </p>
                    </div>
                )}

            </div>
        </div>
    );
};

export default EmployeeManageSalary;
