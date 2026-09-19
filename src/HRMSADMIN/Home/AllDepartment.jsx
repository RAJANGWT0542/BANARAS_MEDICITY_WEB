import React, { useEffect, useMemo, useState } from "react";
import { getDepartments } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";
import { FiSearch, FiCheck, FiBriefcase } from "react-icons/fi";

function AllDepartment({
    onSelect,
    selectedDepartment = null,
    placeholder = "Search department...",
    className = "",
}) {
    const { user } = useAuth();

    const companyId = user?.CompanyId;
    const branchId = user?.BranchId;

    const [departments, setDepartments] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");

    useEffect(() => {
        if (!companyId || !branchId) return;

        let cancelled = false;

        const load = async () => {
            try {
                setIsLoading(true);
                setError(null);

                const response = await getDepartments(
                    companyId,
                    branchId
                );

                if (cancelled) return;

                if (response?.status === 1) {
                    setDepartments(response?.data || []);
                } else {
                    setDepartments([]);
                }
            } catch (err) {
                if (cancelled) return;
                console.error(
                    "Department details error:",
                    err
                );
                setError(
                    err?.message ||
                        "Failed to load departments."
                );
                setDepartments([]);
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        load();

        return () => {
            cancelled = true;
        };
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

    return (
        <div className={`w-full flex flex-col gap-4 ${className}`}>
            {/* Search Input */}
            <div className="relative w-full">
                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={placeholder}
                    className="w-full h-11 pl-10 pr-4 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#042E41] focus:bg-white transition"
                    autoFocus
                />
            </div>

            {/* Department List Container */}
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
                            <p className="font-semibold text-gray-800">All Departments</p>
                            <p className="text-xs text-gray-400">View overall attendance report</p>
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
                            <button
                                key={dept.DepartmentId}
                                type="button"
                                onClick={() => handleSelect(dept)}
                                className={`w-full text-left px-4 py-3.5 text-sm transition flex items-center justify-between hover:bg-sky-50/70 ${
                                    isSelected
                                        ? "bg-sky-50 text-[#042E41] font-bold"
                                        : "text-gray-700"
                                }`}
                            >
                                <div className="flex items-center gap-3">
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
                                </div>
                                {isSelected && (
                                    <span className="w-6 h-6 rounded-full bg-[#042E41] text-white flex items-center justify-center text-xs">
                                        <FiCheck />
                                    </span>
                                )}
                            </button>
                        );
                    })}
            </div>
        </div>
    );
}

export default AllDepartment;