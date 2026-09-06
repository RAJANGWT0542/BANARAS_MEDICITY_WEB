import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import { getAllLeaveTypesApi,allocateLeaveApi } from '../../../Api/hrms';
import { toast } from 'react-toastify';

const AllocateLeave = ({ empData, onClose, onSuccess }) => {
    const [leaveTypes, setLeaveTypes] = useState([]);
    const [selectedLeaveType, setSelectedLeaveType] = useState(null);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [allocatedLeaves, setAllocatedLeaves] = useState('');
    const [isFocus, setIsFocus] = useState(false);
    const [loading, setLoading] = useState(false);
    const [fetchingLeaveTypes, setFetchingLeaveTypes] = useState(false);
    const [yearList, setYearList] = useState([]);
    const { user } = useAuth();

    // Get employee data
    const employeeId = empData?.employeeId || empData?.EmployeeId;
    const currentUserId = user?.UserId || user?.userId || empData?.userId;

    useEffect(() => {
        generateYearList();
        getLeaveType();
    }, []);

    // Generate year list (current year and next 10 years)
    const generateYearList = () => {
        const currentYear = new Date().getFullYear();
        const years = [];
        for (let i = 0; i < 10; i++) {
            years.push({
                label: (currentYear + i).toString(),
                value: currentYear + i,
            });
        }
        setYearList(years);
    };

    // Check if leave type is already allocated for selected year
    const getExistingAllocation = (leaveTypeId, year) => {
        if (!empData?.leaveDetails || !Array.isArray(empData.leaveDetails)) {
            return null;
        }
        return empData.leaveDetails.find(
            detail =>
                (detail.LeaveTypeId === leaveTypeId || detail.leaveTypeId === leaveTypeId) &&
                (detail.Year === year || detail.year === year)
        );
    };

    // Get all leave types
    const getLeaveType = async () => {
        setFetchingLeaveTypes(true);
        try {
            const response = await getAllLeaveTypesApi();
            console.log('Leave Types Response:', response);
            let typesArray = [];
            if (Array.isArray(response?.data)) {
                typesArray = response.data;
            } else if (Array.isArray(response?.data?.data)) {
                typesArray = response.data.data;
            } else if (Array.isArray(response)) {
                typesArray = response;
            }

            const formattedTypes = typesArray.map(type => {
                const leaveName = type.LeaveName || type.leaveName || 'Leave';
                const leaveCode = type.LeaveCode || type.leaveCode || '';
                const maxDays = type.MaxDaysPerYear || type.maxDaysPerYear || '';
                const value =
                    type.LeaveTypeId || type.leaveTypeId || type.id || type.Id;

                const existing = getExistingAllocation(value, selectedYear);
                let label = `${leaveName}${leaveCode ? ` (${leaveCode})` : ''}${maxDays ? ` - Max ${maxDays} Days/Yr` : ''
                    }`;

                if (existing) {
                    label += ` [Already Allocated: ${existing.OpeningBalance ?? existing.RemainingLeaves ?? 0} Days]`;
                }

                return {
                    label,
                    value,
                    ...type,
                };
            });
            setLeaveTypes(formattedTypes);
        } catch (error) {
            console.log('Error in getLeaveType:', error);
        } finally {
            setFetchingLeaveTypes(false);
        }
    };

    // Dynamic dropdown data based on selectedYear
    const formattedDropdownTypes = leaveTypes.map(type => {
        const leaveName = type.LeaveName || type.leaveName || 'Leave';
        const leaveCode = type.LeaveCode || type.leaveCode || '';
        const maxDays = type.MaxDaysPerYear || type.maxDaysPerYear || '';
        const existing = getExistingAllocation(type.value, selectedYear);

        let label = `${leaveName}${leaveCode ? ` (${leaveCode})` : ''}${maxDays ? ` - Max ${maxDays} Days/Yr` : ''
            }`;

        if (existing) {
            label += ` [Already Allocated: ${existing.OpeningBalance ?? existing.RemainingLeaves ?? 0} Days]`;
        }

        return {
            ...type,
            label,
            isAlreadyAllocated: !!existing,
            existingAlloc: existing,
        };
    });

    // Handle leave type change - auto fill default & warn if already allocated
    const handleLeaveTypeChange = (item) => {
        if (item.isAlreadyAllocated) {
            return;
        }

        setSelectedLeaveType(item.value);
        const leaveName = item.LeaveName || item.leaveName || 'Selected Leave';
        const existing = getExistingAllocation(item.value, selectedYear);

        // Get max days from the selected item
        const maxDays = item.MaxDaysPerYear || item.maxDaysPerYear;

        if (existing) {
            const allocatedDays = existing.OpeningBalance ?? existing.RemainingLeaves ?? '';
            alert(
                `Leave "${leaveName}" is ALREADY ALLOCATED for year ${selectedYear} (${allocatedDays} Days).`
            );
            if (existing.OpeningBalance != null) {
                setAllocatedLeaves(existing.OpeningBalance.toString());
            } else {
                // If no opening balance, try to set max days
                if (maxDays) {
                    setAllocatedLeaves(maxDays.toString());
                } else {
                    setAllocatedLeaves('');
                }
            }
        } else {
            // Auto-fill with max days if available - FIXED: ensure this runs
            if (maxDays) {
                console.log('Setting max days:', maxDays); // Debug log
                setAllocatedLeaves(maxDays.toString());
            } else {
                console.log('No max days found, clearing input'); // Debug log
                setAllocatedLeaves('');
            }
        }
    };

    // Handle leave count input change with max cap check
    const handleAllocatedLeavesChange = (text) => {
        const selectedTypeObj = leaveTypes.find(t => t.value === selectedLeaveType);
        const maxDays = selectedTypeObj?.MaxDaysPerYear || selectedTypeObj?.maxDaysPerYear;

        if (maxDays && text && parseInt(text, 10) > parseInt(maxDays, 10)) {
            alert(`Maximum allowed leaves for this type is ${maxDays}.`);
            setAllocatedLeaves(maxDays.toString());
            return;
        }
        setAllocatedLeaves(text);
    };

    // Handle year change
    const handleYearChange = (item) => {
        const newYear = item.value;
        setSelectedYear(newYear);

        if (selectedLeaveType) {
            const existing = getExistingAllocation(selectedLeaveType, newYear);
            if (existing) {
                const selectedObj = leaveTypes.find(t => t.value === selectedLeaveType);
                const leaveName = selectedObj?.LeaveName || selectedObj?.leaveName || 'Selected Leave';
                const allocatedDays = existing.OpeningBalance ?? existing.RemainingLeaves ?? '';
                alert(
                    `Leave "${leaveName}" is ALREADY ALLOCATED for year ${newYear} (${allocatedDays} Days).`
                );
                setSelectedLeaveType(null);
                setAllocatedLeaves('');
            }
        }
    };

    // Handle allocate leave with full validation
    const handleAllocateLeave = async () => {
        if (!selectedLeaveType) {
            toast.warning('Please select a leave type.');
            return;
        }
        if (!selectedYear) {
            toast.warning('Please select a year.');
            return;
        }
        if (
            !allocatedLeaves ||
            isNaN(allocatedLeaves) ||
            parseInt(allocatedLeaves, 10) <= 0
        ) {
            toast.warning('Please enter a valid number of leaves.');
            return;
        }

        const selectedTypeObj = leaveTypes.find(t => t.value === selectedLeaveType);
        const maxDays = selectedTypeObj?.MaxDaysPerYear || selectedTypeObj?.maxDaysPerYear;
        if (maxDays && parseInt(allocatedLeaves, 10) > parseInt(maxDays, 10)) {
            toast.warning(`Number of leaves cannot exceed max allowed days (${maxDays}).`);
            return;
        }

        const existing = getExistingAllocation(selectedLeaveType, selectedYear);
        if (existing) {
            toast.warning(
                `Leave "${selectedTypeObj?.LeaveName || 'Selected Leave'}" is already allocated for year ${selectedYear}.`
            );
            return;
        }

        setLoading(true);
        try {
            const payload = {
                employeeId: employeeId,
                leaveTypeId: selectedLeaveType,
                year: parseInt(selectedYear, 10),
                allocatedLeaves: parseInt(allocatedLeaves, 10),
                updatedBy: currentUserId,
            };
            console.log('Allocate Leave Payload:', payload);
            const response = await allocateLeaveApi(payload);
            console.log('Allocate Leave Response:', response);
            if (response?.status === 1) {
                toast.success(response?.message || 'Leave allocated successfully.');
                resetForm();
                if (onSuccess) onSuccess();
                if (onClose) onClose();
            } else {
                toast.warning(response?.message || 'Failed to allocate leave.');
            }
        } catch (error) {
            console.log('Error allocating leave:', error);
            toast.error('Error allocating leave. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Reset form
    const resetForm = () => {
        setSelectedLeaveType(null);
        setAllocatedLeaves('');
        setSelectedYear(new Date().getFullYear());
    };

    const selectedLeaveTypeObj = leaveTypes.find(t => t.value === selectedLeaveType);
    const currentMaxDays = selectedLeaveTypeObj?.MaxDaysPerYear || selectedLeaveTypeObj?.maxDaysPerYear;
    const existingAllocation = getExistingAllocation(selectedLeaveType, selectedYear);

    // For web React, you might want to use a different dropdown component
    // Here's a simple implementation using native select
    const renderDropdown = (data, value, onChange, placeholder, searchable = false) => {
        return (
            <select
                className="w-full px-3 py-2 inputBox outline-none bg-white text-gray-900 text-sm"
                value={value || ''}
                onChange={(e) => {
                    const selectedValue = e.target.value;
                    const selectedItem = data.find(item => String(item.value) === selectedValue);
                    if (selectedItem) {
                        onChange(selectedItem);
                    }
                }}
            >
                <option value="">{placeholder}</option>
                {data.map((item) => (
                    <option key={item.value} value={item.value} disabled={item.isAlreadyAllocated}>
                        {item.label}
                    </option>
                ))}
            </select>
        );
    };

    // For web React, you might want to use a different approach for the employee image
    const getEmployeeInitial = () => {
        return empData?.firstName?.charAt(0) ||
            empData?.employeeName?.charAt(0) ||
            'E';
    };

    return (
        <div className="flex-1">
            <div className="flex-1 px-4 pt-4 overflow-y-auto">
                {/* Employee Info Card */}
                <div className="bg-white p-4 rounded-xl shadow-lg border border-[#042E41]/20 mb-4">
                    <div className="flex items-center">
                        <div className="h-12 w-12 rounded-full flex items-center justify-center bg-[#042E41]/20 border border-[##042E41]/40 mr-3">
                            {empData?.profilePhoto ? (
                                <img
                                    src={empData.profilePhoto}
                                    alt={empData?.employeeName || 'Employee'}
                                    className="h-12 w-12 rounded-full object-cover"
                                />
                            ) : (
                                <span className="textColor font-bold text-lg">
                                    {getEmployeeInitial()}
                                </span>
                            )}
                        </div>
                        <div className="flex-1">
                            <div className="text-base font-semibold text-gray-900 capitalize">
                                {empData?.employeeName || empData?.firstName || 'N/A'}
                            </div>
                            <div className="text-gray-400 text-xs mt-0.5">
                                {empData?.employeeCode || 'N/A'} • {empData?.designationName || 'N/A'}
                            </div>
                            <div className="text-gray-400 text-xs mt-0.5">
                                {empData?.departmentName || 'N/A'} • {empData?.branchName || 'N/A'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Leave Type Dropdown */}
                <div className="mb-4">
                    <label className="text-gray-900 text-sm font-medium mb-2 block">
                        Leave Type <span className="text-red-500">*</span>
                    </label>
                    {fetchingLeaveTypes ? (
                        <div className="py-3 flex items-center justify-center gap-2">
                            <span className="text-xs text-gray-400">Loading leave types...</span>
                        </div>
                    ) : (
                        renderDropdown(
                            formattedDropdownTypes,
                            selectedLeaveType,
                            handleLeaveTypeChange,
                            'Select Leave Type'
                        )
                    )}
                </div>

                {/* Existing Allocation Warning Banner */}
                {existingAllocation && (
                    <div className="bg-amber-500/15 border border-amber-500/30 p-3 rounded-xl mb-4 flex items-center gap-2">
                        <span className="text-amber-600 text-xl">⚠️</span>
                        <div className="flex-1">
                            <div className="text-amber-700 text-xs font-bold">
                                Already Allocated for Year {selectedYear}
                            </div>
                            <div className="text-amber-600 text-xs mt-0.5">
                                Opening: {existingAllocation.OpeningBalance ?? 'N/A'} Days | Availed: {existingAllocation.AvailedLeaves ?? 0} Days | Remaining: {existingAllocation.RemainingLeaves ?? 'N/A'} Days
                            </div>
                        </div>
                    </div>
                )}

                {/* Year Dropdown */}
                <div className="mb-4">
                    <label className="text-gray-900 text-sm font-medium mb-2 block">
                        Year <span className="text-red-500">*</span>
                    </label>
                    {renderDropdown(
                        yearList,
                        selectedYear,
                        handleYearChange,
                        'Select Year'
                    )}
                </div>

                {/* Number of Leaves Input */}
                <div className="mb-4">
                    <label className="text-gray-900 text-sm font-medium mb-2 block">
                        Number of Leaves <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center border border-gray-300 rounded-xl px-3 py-2 bg-white">
                        <span className="text-gray-400 mr-2">#</span>
                        <input
                            type="number"
                            className="flex-1 text-sm py-1 outline-none bg-transparent text-gray-900"
                            placeholder="Enter number of leaves"
                            value={allocatedLeaves}
                            onChange={(e) => handleAllocatedLeavesChange(e.target.value)}
                            min="0"
                        />
                    </div>
                    {currentMaxDays && (
                        <div className="text-xs text-blue-500 mt-1 ml-1 font-medium">
                            Default max limit for this leave type: {currentMaxDays} days
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 mb-8 mt-2">
                    <button
                        className={`flex-1 py-3 addButton text-sm transition-colors ${loading ? 'opacity-70 cursor-not-allowed' : ''
                            }`}
                        onClick={handleAllocateLeave}
                        disabled={loading}
                    >
                        {loading ? (
                            <span>Loading...</span>
                        ) : (
                            <span>✓</span>
                        )}
                        <span>{loading ? 'Allocating...' : 'Allocate Leave'}</span>
                    </button>

                    
                </div>
            </div>
        </div>
    );
};

export default AllocateLeave;
