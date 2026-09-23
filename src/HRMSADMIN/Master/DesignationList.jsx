import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import { getDepartments, getDesignations } from '../../../Api/hrms';
import Modal from '../../components/Modal';
import AddDesignation from './AddDesignation';
import { FiAward, FiBriefcase, FiPlus, FiSearch, FiEdit } from 'react-icons/fi';

function DesignationList() {
  const { user } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;

  const [departments, setDepartments] = useState([]);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState('');
  const [designations, setDesignations] = useState([]);
  
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [loadingDesignations, setLoadingDesignations] = useState(false);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editDesignationData, setEditDesignationData] = useState(null);

  // ================= FETCH DEPARTMENTS =================
  useEffect(() => {
    const fetchDeptList = async () => {
      if (!companyId || !branchId) return;
      try {
        setLoadingDepartments(true);
        const response = await getDepartments(companyId, branchId);
        if (response?.status === 1) {
          const list = response.data || [];
          setDepartments(list);
        } else {
          setDepartments([]);
        }
      } catch (error) {
        console.error('Error fetching departments:', error);
        setDepartments([]);
      } finally {
        setLoadingDepartments(false);
      }
    };

    fetchDeptList();
  }, [companyId, branchId]);

  // ================= FETCH DESIGNATIONS WHEN DEPARTMENT CHANGES =================
  const fetchDesignationsList = async (deptId) => {
    try {
      setLoadingDesignations(true);
      const response = await getDesignations(deptId || null);
      if (response?.status === 1) {
        setDesignations(response.data || []);
      } else {
        setDesignations([]);
      }
    } catch (error) {
      console.error('Error fetching designations:', error);
      setDesignations([]);
    } finally {
      setLoadingDesignations(false);
    }
  };

  useEffect(() => {
    fetchDesignationsList(selectedDepartmentId || null);
  }, [selectedDepartmentId]);

  const handleOpenAddModal = () => {
    setEditDesignationData(null);
    setIsModalOpen(true);
  };

  const handleEditDesignation = (desig) => {
    setEditDesignationData(desig);
    setIsModalOpen(true);
  };

  const filteredDesignations = designations.filter(
    (desig) =>
      desig.DesignationName?.toLowerCase().includes(search.toLowerCase()) ||
      desig.DesignationCode?.toLowerCase().includes(search.toLowerCase()) ||
      desig.DesignationShortName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full">
      {/* ============ HEADER ============ */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-md font-bold text-[#042E41] flex items-center gap-2">
            <FiAward className="text-[#0A5878]" />
            Designation List
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a department to view and manage its designations.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="px-3 py-2 text-xs font-semibold text-white addButton rounded-md transition"
        >
          <span className="text-base leading-none mx-1">+</span>
          Add New Designation
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        {/* Department Filter */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1.5">
            Select Department
          </label>
          <select
            value={selectedDepartmentId}
            onChange={(e) => setSelectedDepartmentId(e.target.value)}
            disabled={loadingDepartments}
            className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#042E41] transition"
          >
            {loadingDepartments ? (
              <option>Loading departments...</option>
            ) : (
              <>
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept.DepartmentId} value={dept.DepartmentId}>
                    {dept.DepartmentName} {dept.DepartmentCode ? `(${dept.DepartmentCode})` : ''}
                  </option>
                ))}
              </>
            )}
          </select>
        </div>

        {/* Search Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1.5">
         Search Designation
          </label>
          <div className="relative">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by designation name..."
              className="w-full h-11 pl-10 pr-4 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#042E41] transition"
            />
          </div>
        </div>
      </div>

      {/* ============ TABLE / LIST ============ */}
      {loadingDesignations ? (
        <div className="flex items-center justify-center h-40 text-slate-500 text-sm bg-white border border-slate-200 rounded-xl">
          <div className="inline-block w-5 h-5 border-2 border-gray-200 border-t-[#042E41] rounded-full animate-spin mr-2" />
          Loading designations...
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">#</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Designation Name</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Code / Short Name</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Description</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Status</th>
                <th className="px-4 py-3 text-center font-semibold whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDesignations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    No designations found for this department.
                  </td>
                </tr>
              ) : (
                filteredDesignations.map((desig, index) => (
                  <tr key={desig.DesignationId || index} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-3 text-slate-500">{index + 1}</td>
                    <td className="px-4 py-3 font-semibold text-[#042E41]">
                      {desig.DesignationName || '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {desig.DesignationShortName || desig.DesignationCode || '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-600 max-w-xs truncate">
                      {desig.Description || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                          desig.IsActive !== false
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {desig.IsActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleEditDesignation(desig)}
                        className="p-1.5 textColor pointer hover:bg-blue-50 rounded-md transition"
                        title="Edit Designation"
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
      )}

      {/* ============ MODAL ============ */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditDesignationData(null);
        }}
        title={editDesignationData ? 'Edit Designation' : 'Add New Designation'}
        maxWidth="max-w-4xl"
      >
        <AddDesignation
          selectedDepartmentId={selectedDepartmentId}
          editData={editDesignationData}
          onClose={() => {
            setIsModalOpen(false);
            fetchDesignationsList(null);
            setEditDesignationData(null);
            if (selectedDepartmentId) {
              fetchDesignationsList(selectedDepartmentId);
            }
          }}
        />
      </Modal>
    </div>
  );
}

export default DesignationList;