import React, { useEffect, useState } from "react";
import {
    Search,
    Users,
    Building2,
    Briefcase,
    Loader2,
    Plus,
    X,
    ChevronDown,
    ChevronUp,
} from "lucide-react";

import { formatDate } from "../../utils/dateUtils";
import { allemployeesForAllocateLeaveApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";
import AllocateLeave from "./AllocateLeave";
import Modal from "../../components/Modal";

const EmployeeAllocateLeave = () => {
    const { user } = useAuth();

    const branchIds = user?.BranchId;

    const [data, setData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);

    const [loading, setLoading] = useState(false);

    const [searchQuery, setSearchQuery] = useState("");

    const [expandedId, setExpandedId] = useState(null);

    const [allocateLeaveModal, setAllocateLeaveModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    const [activeFilter, setActiveFilter] = useState("all");

    // =========================================================
    // GET EMPLOYEE LIST
    // =========================================================
    useEffect(() => {
        if (branchIds) {
            getAllocateLeaveListEmployee();
        }
    }, [branchIds]);

    const getAllocateLeaveListEmployee = async () => {
        if (!branchIds) return;

        setLoading(true);

        try {
            const response = await allemployeesForAllocateLeaveApi(branchIds);

            const employees = response?.data || [];

            setData(employees);
            setFilteredData(employees);

            console.log("Employee Allocate Leave List:", response);
        } catch (error) {
            console.error("Error fetching employee list:", error);

            setData([]);
            setFilteredData([]);
        } finally {
            setLoading(false);
        }
    };

    // =========================================================
    // TOGGLE ACCORDION
    // =========================================================
    const toggleAccordion = (employeeId) => {
        setExpandedId((prev) => (prev === employeeId ? null : employeeId));
    };

    // =========================================================
    // SEARCH
    // =========================================================
    const handleSearch = (text) => {
        setSearchQuery(text);

        if (text.trim() === "") {
            setFilteredData(data);
            return;
        }

        const lowerCaseQuery = text.toLowerCase().trim();

        const filtered = data.filter((employee) => {
            return (
                employee.employeeName?.toLowerCase().includes(lowerCaseQuery) ||
                employee.employeeCode?.toLowerCase().includes(lowerCaseQuery) ||
                employee.firstName?.toLowerCase().includes(lowerCaseQuery) ||
                employee.lastName?.toLowerCase().includes(lowerCaseQuery) ||
                employee.departmentName?.toLowerCase().includes(lowerCaseQuery) ||
                employee.designationName?.toLowerCase().includes(lowerCaseQuery) ||
                employee.branchName?.toLowerCase().includes(lowerCaseQuery) ||
                employee.officialEmail?.toLowerCase().includes(lowerCaseQuery) ||
                employee.userEmail?.toLowerCase().includes(lowerCaseQuery) ||
                employee.mobileNo?.toString().includes(lowerCaseQuery) ||
                employee.employeeType?.toLowerCase().includes(lowerCaseQuery) ||
                employee.employmentStatus?.toLowerCase().includes(lowerCaseQuery)
            );
        });

        setFilteredData(filtered);
    };

    // =========================================================
    // CLEAR SEARCH
    // =========================================================
    const clearSearch = () => {
        setSearchQuery("");
        setFilteredData(data);
        setActiveFilter("all");
        setExpandedId(null);
    };

    // =========================================================
    // FILTER
    // =========================================================
    const applyFilter = (filterType) => {
        setActiveFilter(filterType);

        let filtered = [];

        switch (filterType) {
            case "active":
                filtered = data.filter((emp) => emp.employeeIsActive === true);
                break;

            case "inactive":
                filtered = data.filter((emp) => emp.employeeIsActive === false);
                break;

            case "permanent":
                filtered = data.filter(
                    (emp) => emp.employeeType?.toLowerCase() === "permanent"
                );
                break;

            case "contract":
                filtered = data.filter(
                    (emp) => emp.employeeType?.toLowerCase() === "contract"
                );
                break;

            default:
                filtered = data;
                break;
        }

        setFilteredData(filtered);
        setSearchQuery("");
        setExpandedId(null);
    };

    // =========================================================
    // GET LEAVE BALANCE
    // =========================================================
    const getLeaveBalance = (employee) => {
        if (employee?.leaveDetails && employee.leaveDetails.length > 0) {
            const leave = employee.leaveDetails[0];

            return leave?.RemainingLeaves ?? 0;
        }

        return 0;
    };

    // =========================================================
    // GET LEAVE NAME
    // =========================================================
    const getLeaveName = (employee) => {
        if (employee?.leaveDetails && employee.leaveDetails.length > 0) {
            return employee.leaveDetails[0]?.LeaveName || "N/A";
        }

        return "N/A";
    };

    // =========================================================
    // STATUS COLOR
    // =========================================================
    const getStatusColor = (status) => {
        if (!status) return "#9ca3af";

        const lowerStatus = status.toLowerCase();

        if (lowerStatus === "active" || lowerStatus === "permanent") {
            return "#22c55e";
        }

        if (lowerStatus === "inactive" || lowerStatus === "terminated") {
            return "#ef4444";
        }

        if (lowerStatus === "probation") {
            return "#eab308";
        }

        return "#9ca3af";
    };

    // =========================================================
    // IMAGE SOURCE
    // =========================================================
    const getImageSrc = (employee) => {
        if (!employee?.profilePhoto) {
            return null;
        }

        if (employee.profilePhoto.startsWith("data:image")) {
            return employee.profilePhoto;
        }

        if (employee.profilePhoto.startsWith("/9j/")) {
            return `data:image/jpeg;base64,${employee.profilePhoto}`;
        }

        if (employee.profilePhoto.startsWith("iVBORw0KGgo")) {
            return `data:image/png;base64,${employee.profilePhoto}`;
        }

        return employee.profilePhoto;
    };

 
    // =========================================================
    // TABLE ROW
    // =========================================================
    const TableRow = ({ employee, isExpanded, onToggle, onAllocate }) => {
        const [imageError, setImageError] = useState(false);

        const statusHex = getStatusColor(employee?.employmentStatus);

        return (
            <>
                {/* Main Row */}
                <tr className="hover:bg-gray-50 transition-colors">
                    {/* Employee */}
                    <td className="px-4 py-3">
                        <div className="flex items-center">
                            <div className="h-14 w-14 rounded-full flex items-center justify-center bg-[#042E41] border-1 border-[#042E41]/20 mr-3 flex-shrink-0 overflow-hidden">
                                {employee?.profilePhoto && !imageError ? (
                                    <img
                                        src={getImageSrc(employee)}
                                        alt={employee?.employeeName || "Employee"}
                                        className="h-full w-full rounded-full object-cover"
                                        onError={() => setImageError(true)}
                                    />
                                ) : (
                                    <span className="font-bold text-xs uppercase text-white">
                                        {employee?.firstName?.charAt(0) ||
                                            employee?.employeeName?.charAt(0) ||
                                            "E"}
                                    </span>
                                )}
                            </div>

                            <div>
                                <div className="font-medium text-gray-900 capitalize">
                                    {employee?.employeeName || employee?.firstName || "N/A"}
                                </div>

                                <div className="text-gray-500 text-xs">
                                    {employee?.employeeCode || "N/A"}
                                </div>
                            </div>
                        </div>
                    </td>

                    {/* Department */}
                    <td className="px-4 py-3 text-sm flex flex-col text-gray-700">
                        <span>{employee?.departmentName || ""}</span>
                        <span> {employee?.designationName || ""}</span>
                    </td>

                    {/* Designation */}
                    {/* <td className="px-4 py-3 text-gray-700">
                        {employee?.designationName || ""}
                    </td> */}
                    {/* Branch */}
                    <td className="px-4 py-3 text-gray-700">
                        {employee?.branchName || "N/A"}
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                        <div className="flex items-center">
                            <span
                                className="w-2 h-2 rounded-full mr-2"
                                style={{ backgroundColor: statusHex }}
                            />

                            <span
                                className={`text-xs font-medium ${employee?.employeeIsActive ? "text-green-600" : "text-red-600"
                                    }`}
                            >
                                {employee?.employeeIsActive ? "Active" : "Inactive"}
                            </span>
                        </div>
                    </td>

                    {/* Leave Balance */}
                    <td className="px-4 py-3">
                        <div>
                            <span className="text-yellow-600 font-bold">
                                {getLeaveBalance(employee)}
                            </span>

                            <span className="text-gray-400 text-xs ml-1">
                                ({getLeaveName(employee)})
                            </span>
                        </div>
                    </td>

                    {/* Allocate */}
                    <td className="px-4 py-3 text-center">
                        <button
                            type="button"
                            className="px-3 py-1.5 addButton mx-auto text-xs"
                            onClick={() => onAllocate(employee)}
                        >
                            <span>Allocate</span>
                        </button>
                    </td>

                    {/* Expand */}
                    <td className="px-4 py-3 text-center">
                        <button
                            type="button"
                            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors pointer"
                            onClick={() => onToggle(employee?.employeeId)}
                        >
                            {isExpanded ? (
                                <ChevronUp size={18} className="text-gray-500" />
                            ) : (
                                <ChevronDown size={18} className="text-gray-500" />
                            )}
                        </button>
                    </td>
                </tr>

                {/* Expanded Row */}
                {isExpanded && (
                    <tr>
                        <td colSpan="8" className="px-4 py-3 bg-gray-50">
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                {/* Joining Date */}
                                <div>
                                    <p className="text-gray-400 text-xs">Joining Date</p>

                                    <p className="text-gray-900">
                                        {formatDate(employee?.joiningDate) || "N/A"}
                                    </p>
                                </div>

                                {/* Employee Type */}
                                <div>
                                    <p className="text-gray-400 text-xs">Employee Type</p>
                                    <p className="text-gray-900">
                                        {employee?.employeeType || "N/A"}
                                    </p>
                                </div>

                                {/* Email */}
                                <div>
                                    <p className="text-gray-400 text-xs">Email</p>
                                    <p className="text-gray-900 truncate">
                                        {employee?.officialEmail || employee?.userEmail || "N/A"}
                                    </p>
                                </div>

                                {/* Mobile */}
                                <div>
                                    <p className="text-gray-400 text-xs">Mobile</p>
                                    <p className="text-gray-900">{employee?.mobileNo || "N/A"}</p>
                                </div>

                                {/* Gender */}
                                <div>
                                    <p className="text-gray-400 text-xs">Gender</p>
                                    <p className="text-gray-900">{employee?.gender || "N/A"}</p>
                                </div>

                                {/* PAN */}
                                {employee?.panNo && (
                                    <div>
                                        <p className="text-gray-400 text-xs">PAN</p>
                                        <p className="text-gray-900">{employee.panNo}</p>
                                    </div>
                                )}

                                {/* Aadhaar */}
                                {employee?.aadhaarNo && (
                                    <div>
                                        <p className="text-gray-400 text-xs">Aadhaar</p>

                                        <p className="text-gray-900">{employee.aadhaarNo}</p>
                                    </div>
                                )}

                                {/* Blood Group */}
                                {employee?.bloodGroup && (
                                    <div>
                                        <p className="text-gray-400 text-xs">Blood Group</p>

                                        <p className="text-gray-900">{employee.bloodGroup}</p>
                                    </div>
                                )}

                                {/* Marital Status */}
                                {employee?.maritalStatus && (
                                    <div>
                                        <p className="text-gray-400 text-xs">Marital Status</p>

                                        <p className="text-gray-900">{employee.maritalStatus}</p>
                                    </div>
                                )}

                                {/* Leave Details */}
                                {employee?.leaveDetails && employee.leaveDetails.length > 0 && (
                                    <div className="md:col-span-4 mt-2 pt-3 border-t border-gray-200">
                                        <p className="text-gray-400 text-xs font-semibold mb-2">
                                            Allocated Leaves ({employee.leaveDetails[0]?.Year}):
                                        </p>

                                        <div className="flex flex-wrap gap-2">
                                            {employee.leaveDetails.map((leave, lIdx) => (
                                                <div
                                                    key={leave?.BalanceId || lIdx}
                                                    className="bg-[#042E41]/10 border border-[#042E41] px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                                                >
                                                    <span className="textColor font-bold text-xs">
                                                        {leave?.LeaveCode || leave?.LeaveName || "Leave"}:
                                                    </span>

                                                    <span className="text-gray-700 text-xs">
                                                        {leave?.RemainingLeaves ?? leave?.OpeningBalance ?? 0}/
                                                        {leave?.MaxDaysPerYear ?? leave?.OpeningBalance ?? 0} Days
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </td>
                    </tr>
                )}
            </>
        );
    };

    return (
        <div className="min-h-screen">
            <div className="mx-auto ">
                <div className="mb-4">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-3">
                        <div>
                            <h1 className="text-md font-bold text-gray-900">Allocate Leave</h1>
                            <p className="text-gray-500 text-xs mt-0.5">
                                Total Employees: {filteredData.length}
                                {searchQuery && ` (Filtered from ${data.length})`}
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            {/* Company */}
                            <div className="flex items-center gap-2 text-sm text-gray-600 bg-white px-3 py-1.5 rounded-lg shadow-sm">
                                <Building2 size={16} />

                                <span>{user?.CompanyName || "Company"}</span>
                            </div>

                            {/* Branch */}
                            <div className="flex items-center gap-2 text-sm text-gray-600 bg-white px-3 py-1.5 rounded-lg shadow-sm">
                                <Briefcase size={16} />

                                <span>{user?.BranchName || "Branch"}</span>
                            </div>
                        </div>
                    </div>

                    <div className="relative mb-3">
                        <Search
                            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                            size={20}
                        />

                        <input
                            type="text"
                            placeholder="Search by name, code, department, email..."
                            className="w-full pl-10 pr-10 py-2.5 inputBox"
                            value={searchQuery}
                            onChange={(e) => handleSearch(e.target.value)}
                        />

                        {searchQuery.length > 0 && (
                            <button
                                type="button"
                                onClick={clearSearch}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                <X size={20} />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-2 mb-1">
                        {/* All */}
                        <button
                            type="button"
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold pointer transition-colors ${activeFilter === "all"
                                    ? "bgColor text-white"
                                    : "bg-[#042E41]/10 textColor hover:bg-[#042E41]/30"
                                }`}
                            onClick={() => applyFilter("all")}
                        >
                            Show All
                        </button>

                        {/* Active */}
                        <button
                            type="button"
                            className={`px-3 py-1.5 pointer rounded-full text-xs font-semibold transition-colors ${activeFilter === "active"
                                    ? "bg-green-500 text-white"
                                    : "bg-green-50 text-green-600 hover:bg-green-100"
                                }`}
                            onClick={() => applyFilter("active")}
                        >
                            Active
                        </button>

                        {/* Inactive */}
                        <button
                            type="button"
                            className={`px-3 py-1.5 pointer rounded-full text-xs font-semibold transition-colors ${activeFilter === "inactive"
                                    ? "bg-red-500 text-white"
                                    : "bg-red-50 text-red-600 hover:bg-red-100"
                                }`}
                            onClick={() => applyFilter("inactive")}
                        >
                            Inactive
                        </button>

                        {/* Permanent */}
                        <button
                            type="button"
                            className={`px-3 py-1.5 pointer rounded-full text-xs font-semibold transition-colors ${activeFilter === "permanent"
                                    ? "bg-green-600 text-white"
                                    : "bg-green-50 text-green-600 hover:bg-green-100"
                                }`}
                            onClick={() => applyFilter("permanent")}
                        >
                            Permanent
                        </button>

                        {/* Contract */}
                        <button
                            type="button"
                            className={`px-3 py-1.5 pointer rounded-full text-xs font-semibold transition-colors ${activeFilter === "contract"
                                    ? "bg-yellow-600 text-white"
                                    : "bg-yellow-50 text-yellow-600 hover:bg-yellow-100"
                                }`}
                            onClick={() => applyFilter("contract")}
                        >
                            Contract
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="text-center">
                            <Loader2 className="animate-spin text-blue-600 mx-auto mb-4" size={48} />

                            <p className="text-gray-600">Loading employees...</p>
                        </div>
                    </div>
                ) : filteredData.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-md p-12 text-center">
                        <Users size={48} className="text-gray-400 mx-auto mb-4" />

                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            {searchQuery ? "No matching employees found" : "No employees found"}
                        </h3>

                        {searchQuery && (
                            <button
                                type="button"
                                onClick={clearSearch}
                                className="text-blue-600 font-semibold hover:underline"
                            >
                                Clear search
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-md overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                {/* Table Header */}
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-semibold textColor uppercase tracking-wider">
                                            Employee
                                        </th>

                                        <th className="px-4 py-3 text-left text-xs font-semibold textColor uppercase tracking-wider">
                                            Dep/Des
                                        </th>

                                        {/* <th className="px-4 py-3 text-left text-xs font-semibold textColor uppercase tracking-wider">
                                            Designation
                                        </th> */}

                                        <th className="px-4 py-3 text-left text-xs font-semibold textColor uppercase tracking-wider">
                                            Branch
                                        </th>

                                        <th className="px-4 py-3 text-left text-xs font-semibold textColor uppercase tracking-wider">
                                            Status
                                        </th>

                                        <th className="px-4 py-3 text-left text-xs font-semibold textColor uppercase tracking-wider">
                                            Leave Balance
                                        </th>

                                        <th className="px-4 py-3 text-center text-xs font-semibold textColor uppercase tracking-wider">
                                            Action
                                        </th>

                                        <th className="px-4 py-3 text-center text-xs font-semibold textColor uppercase tracking-wider">
                                            Expand
                                        </th>
                                    </tr>
                                </thead>

                                {/* Table Body */}
                                <tbody className="divide-y divide-gray-200">
                                    {filteredData.map((employee) => (
                                        <TableRow
                                            key={employee?.employeeId}
                                            employee={employee}
                                            isExpanded={expandedId === employee?.employeeId}
                                            onToggle={toggleAccordion}
                                            onAllocate={(emp) => {
                                                setSelectedEmployee(emp);
                                                setAllocateLeaveModal(true);
                                            }}
                                        />
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* ALLOCATE LEAVE MODAL */}
            <Modal
                isOpen={allocateLeaveModal}
                onClose={() => {
                    setAllocateLeaveModal(false);
                    setSelectedEmployee(null);
                }}
                title="Allocate Leave"
            >
                <AllocateLeave
                    empData={selectedEmployee}
                    onClose={() => {
                        setAllocateLeaveModal(false);
                        setSelectedEmployee(null);
                    }}
                    onSuccess={() => {
                        setAllocateLeaveModal(false);
                        setSelectedEmployee(null);

                        if (branchIds) {
                            getAllocateLeaveListEmployee();
                        }
                    }}
                />
            </Modal>
        </div>
    );
};

export default EmployeeAllocateLeave;