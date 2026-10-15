import React, { useEffect, useMemo, useState } from "react";
import { FiSearch, FiCheck, FiBriefcase, FiPlus, FiX, FiEdit } from "react-icons/fi";
import { useAuth } from "../../../hook/AuthContext";
import { getDepartments } from "../../../Api/hrms";
import Modal from "../../components/Modal";
import AddDepartment from './AddDeprtment';

function DepartmentList({
    onSelect,
    selectedDepartment = null,
    placeholder = "Search department...",
    className = "",
    onAddNew, // 👈 new prop for handling add action
    showAddButton = true, // 👈 toggle if you don't want it in some places
}) {
    const { user } = useAuth();
    const companyId = user?.CompanyId;
    const branchId = user?.BranchId;
    const [departments, setDepartments] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");
    const [isAddNewDepartmentModal, setIsAddNewDepartmentModal] = useState(false);
    const [editDepartmentData, setEditDepartmentData] = useState(null);

    const fetchDepartments = async () => {
        if (!companyId || !branchId) return;
        try {
            setIsLoading(true);
            setError(null);
            const response = await getDepartments(companyId, branchId);
            if (response?.status === 1) {
                setDepartments(response?.data || []);
            } else {
                setDepartments([]);
            }
        } catch (err) {
            console.error("Department details error:", err);
            setError(err?.message || "Failed to load departments.");
            setDepartments([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchDepartments();
    }, [companyId, branchId]);

    const filteredDepartments = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return departments;

        return departments.filter(
            (dept) =>
                dept.DepartmentName?.toLowerCase().includes(q) ||
                dept.DepartmentCode?.toLowerCase().includes(q)
        );
    }, [departments, search]);

    const handleSelect = (dept) => {
        onSelect?.(dept);
    };

    const handleAddNew = () => {
      setEditDepartmentData(null);
      setIsAddNewDepartmentModal(true);
    };

    const handleEditDepartment = (dept) => {
      setEditDepartmentData(dept);
      setIsAddNewDepartmentModal(true);
    };

    return (
        <div className={`w-full flex flex-col gap-4 ${className}`}>
            {/* ============ HEADER ============ */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-2">
                <div>
                    <h1 className="text-lg font-bold text-[#042E41]">
                        Department List
                    </h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Total: {filteredDepartments.length} of {departments.length} department
                        {departments.length !== 1 ? 's' : ''}
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    {/* Search Bar */}
                    <div className="relative min-w-[240px]">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={placeholder}
                            className="w-full h-9 pl-9 pr-8 text-xs bg-gray-50 border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#042E41] focus:bg-white transition"
                        />
                        {search && (
                            <button
                                onClick={() => setSearch('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                <FiX className="text-xs" />
                            </button>
                        )}
                    </div>

                    {showAddButton && (
                        <button
                            type="button"
                            onClick={handleAddNew}
                            className="px-3 py-2 text-xs font-semibold text-white addButton rounded-md transition whitespace-nowrap"
                        >
                            <span className="text-base leading-none mr-1">+</span>
                            Add Department
                        </button>
                    )}
                </div>
            </div>

            {/* ============ DEPARTMENT LIST CONTAINER ============ */}
            <div className="w-full max-h-[60vh] overflow-y-auto border border-gray-200 rounded-xl divide-y divide-gray-100 bg-white shadow-sm">
                {/* Option for All Departments */}
                <button
                    type="button"
                    onClick={() => handleSelect(null)}
                    className={`w-full text-left px-4 py-3.5 text-sm font-medium transition flex items-center justify-between hover:bg-sky-50/70 ${
                        !selectedDepartment
                            ? "bg-sky-50 text-[#042E41] font-bold"
                            : "text-gray-700"
                    }`}
                >
                    <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center text-sm font-bold">
                            🏢
                        </span>
                        <div>
                            <p className="font-semibold text-gray-800">
                                All Departments
                            </p>
                            <p className="text-xs text-gray-400">
                                View overall attendance report
                            </p>
                        </div>
                    </div>
                    {!selectedDepartment && (
                        <span className="w-6 h-6 rounded-full bg-[#042E41] text-white flex items-center justify-center text-xs">
                            <FiCheck />
                        </span>
                    )}
                </button>

                {isLoading && (
                    <div className="py-12 text-center text-gray-500 text-sm">
                        <div className="inline-block w-6 h-6 border-2 border-gray-200 border-t-[#042E41] rounded-full animate-spin mb-2" />
                        <p>Loading departments...</p>
                    </div>
                )}

                {!isLoading && error && (
                    <div className="p-4 text-sm text-red-600 bg-red-50 text-center">
                        {error}
                    </div>
                )}

                {!isLoading && !error && filteredDepartments.length === 0 && (
                    <div className="py-10 text-center text-gray-400 text-sm">
                        No departments found.
                    </div>
                )}

                {!isLoading &&
                    !error &&
                    filteredDepartments.map((dept) => {
                        const isSelected =
                            selectedDepartment?.DepartmentId === dept.DepartmentId;

                        return (
                            <div
                                key={dept.DepartmentId}
                                className={`w-full px-4 py-3.5 text-sm transition flex items-center justify-between hover:bg-sky-50/70 ${
                                    isSelected
                                        ? "bg-sky-50 text-[#042E41] font-bold"
                                        : "text-gray-700"
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => handleSelect(dept)}
                                    className="flex items-center gap-3 flex-1 text-left"
                                >
                                    <span className="w-9 h-9 rounded-full bg-blue-50 text-[#042E41] flex items-center justify-center text-sm font-bold">
                                        <FiBriefcase />
                                    </span>
                                    <div>
                                        <p className="font-semibold text-gray-800">
                                            {dept.DepartmentName}
                                        </p>
                                        {dept.DepartmentCode && (
                                            <p className="text-xs text-gray-400">
                                                Code: {dept.DepartmentCode}
                                            </p>
                                        )}
                                    </div>
                                </button>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleEditDepartment(dept);
                                        }}
                                        className="p-1.5 textColor pointer hover:bg-blue-100 rounded-md transition"
                                        title="Edit Department"
                                    >
                                        <FiEdit className="text-sm" />
                                    </button>
                                    {isSelected && (
                                        <span className="w-6 h-6 rounded-full bg-[#042E41] text-white flex items-center justify-center text-xs">
                                            <FiCheck />
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
            </div>

            {/* ADD / EDIT DEPARTMENT MODAL */}
            <Modal
                isOpen={isAddNewDepartmentModal}
                onClose={() => {
                    setIsAddNewDepartmentModal(false);
                    setEditDepartmentData(null);
                }}
                title={editDepartmentData ? 'Edit Department' : 'Add New Department'}
                maxWidth="max-w-4xl"
            >
                <AddDepartment
                    editData={editDepartmentData}
                    onClose={() => {
                        setIsAddNewDepartmentModal(false);
                        setEditDepartmentData(null);
                        fetchDepartments();
                    }}
                />
            </Modal>
        </div>
    );
}

export default DepartmentList;