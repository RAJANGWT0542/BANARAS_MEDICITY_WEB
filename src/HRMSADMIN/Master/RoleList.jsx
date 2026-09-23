import React, { useEffect, useMemo, useState } from 'react';
import { getAllRoles } from '../../../Api/hrms';
import { FiRefreshCw, FiShield, FiPlus, FiSearch, FiX, FiEdit } from 'react-icons/fi';
import Modal from '../../components/Modal';
import AddRole from './AddRole';

function RoleList({ onAddNew }) {
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [addRoleModal, setAddRoleModal] = useState(false);
    const [editRoleData, setEditRoleData] = useState(null);
    const [search, setSearch] = useState('');

    useEffect(() => {
        handleGetAllRole();
    }, []);

    const handleGetAllRole = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await getAllRoles();
            console.log('roles:', response);

            if (response?.status === 1) {
                setRoles(response?.data || []);
            } else {
                setError(response?.message || 'Failed to fetch roles');
                setRoles([]);
            }
        } catch (err) {
            console.log('roles error:', err);
            setError(
                err?.response?.data?.message ||
                err?.message ||
                'Something went wrong while fetching roles.'
            );
            setRoles([]);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenAddModal = () => {
        setEditRoleData(null);
        setAddRoleModal(true);
    };

    const handleEditRole = (role) => {
        setEditRoleData(role);
        setAddRoleModal(true);
    };

    const filteredRoles = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return roles;

        return roles.filter(
            (r) =>
                r.RoleName?.toLowerCase().includes(q) ||
                r.Description?.toLowerCase().includes(q)
        );
    }, [roles, search]);

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    // ============ LOADING ============
    if (loading) {
        return (
            <div className="flex items-center justify-center h-40 text-slate-500 text-sm">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-6 h-6 border-2 border-slate-200 border-t-[#0A5878] rounded-full animate-spin" />
                    <span>Loading roles...</span>
                </div>
            </div>
        );
    }

    // ============ ERROR ============
    if (error) {
        return (
            <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm flex items-center justify-between">
                <span>{error}</span>
                <button
                    onClick={handleGetAllRole}
                    className="text-xs font-semibold text-red-700 hover:underline"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="w-full">
            {/* ============ HEADER ============ */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <div>
                    <h1 className="text-lg font-bold text-[#042E41]">
                        Role List
                    </h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Total: {filteredRoles.length} of {roles.length} role{roles.length !== 1 ? 's' : ''}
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
                            placeholder="Search role..."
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

                    <div className="flex gap-2">
                        <button
                            onClick={handleOpenAddModal}
                            className="px-3 py-2 text-xs font-semibold text-white addButton rounded-md transition whitespace-nowrap"
                        >
                            <span className="text-base leading-none mr-1">+</span>
                            Add new Role
                        </button>

                        <button
                            onClick={handleGetAllRole}
                            className="px-3 py-2 text-xs font-semibold text-white addButton rounded-md transition"
                        >
                            Refresh
                        </button>
                    </div>

                    {onAddNew && (
                        <button
                            type="button"
                            onClick={onAddNew}
                            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0A5878] hover:bg-[#042E41] rounded-md transition"
                        >
                            <FiPlus className="text-base" />
                            Add Role
                        </button>
                    )}
                </div>
            </div>

            {/* ============ TABLE ============ */}
            <div className="overflow-x-auto border border-slate-200 rounded-md">
                <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                        <tr>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">
                                #
                            </th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">
                                Role Name
                            </th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">
                                Description
                            </th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">
                                Created Date
                            </th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">
                                Status
                            </th>
                            <th className="px-4 py-3 text-center font-semibold whitespace-nowrap">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredRoles.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-4 py-8 text-center text-slate-400"
                                >
                                    No roles found.
                                </td>
                            </tr>
                        ) : (
                            filteredRoles.map((role, index) => (
                                <tr
                                    key={role.RoleId}
                                    className="hover:bg-slate-50 transition"
                                >
                                    <td className="px-4 py-3 text-slate-500">
                                        {index + 1}
                                    </td>

                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <span className="w-8 h-8 rounded-full bg-[#0A5878]/10 text-[#0A5878] flex items-center justify-center flex-shrink-0">
                                                <FiShield className="text-sm" />
                                            </span>
                                            <span className="font-semibold text-[#042E41]">
                                                {role.RoleName || '-'}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="px-4 py-3 text-slate-700 max-w-md">
                                        <p
                                            className="truncate"
                                            title={role.Description || ''}
                                        >
                                            {role.Description || '-'}
                                        </p>
                                    </td>

                                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                                        {formatDate(role.CreatedDate)}
                                    </td>

                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-semibold rounded-full ${
                                                role.IsActive
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-red-100 text-red-700'
                                            }`}
                                        >
                                            <span
                                                className={`w-1.5 h-1.5 rounded-full ${
                                                    role.IsActive
                                                        ? 'bg-green-500'
                                                        : 'bg-red-500'
                                                }`}
                                            />
                                            {role.IsActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>

                                    <td className="px-4 py-3 text-center">
                                        <button
                                            type="button"
                                            onClick={() => handleEditRole(role)}
                                            className="p-1.5 textColor pointer hover:bg-blue-50 rounded-md transition"
                                            title="Edit Role"
                                        >
                                            <FiEdit className="text-sm" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            <Modal
                isOpen={addRoleModal}
                onClose={() => {
                    setAddRoleModal(false);
                    setEditRoleData(null);
                }}
                title={editRoleData ? 'Edit Role' : 'Add New Role'}
                maxWidth="max-w-3xl"
            >
                <AddRole
                    editData={editRoleData}
                    onClose={() => {
                        setAddRoleModal(false);
                        setEditRoleData(null);
                    }}
                    onSuccess={() => {
                        handleGetAllRole();
                    }}
                />
            </Modal>
        </div>
    );
}

export default RoleList;