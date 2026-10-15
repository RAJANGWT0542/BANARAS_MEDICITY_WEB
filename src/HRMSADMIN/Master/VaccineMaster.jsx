import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Syringe, RefreshCw, Edit2, X, AlertCircle } from 'lucide-react';
import { getAllVaccinesApi } from '../../../Api/hrms.js';
import Modal from '../../components/Modal';
import AddNewVaccine from './AddNewVaccine';

const VaccineMaster = () => {
  const [vaccines, setVaccines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [errorMessage, setErrorMessage] = useState('');

  // Modal State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editVaccineData, setEditVaccineData] = useState(null);

  const fetchVaccines = async () => {
    try {
      setLoading(true);
      setErrorMessage('');

      const response = await getAllVaccinesApi();
      console.log('Get Vaccines Response:', response);

      const status = response?.Status ?? response?.status;
      const records = response?.data ?? response?.Data;

      if ((status === 1 || status === 200) && Array.isArray(records)) {
        setVaccines(records);
      } else if (Array.isArray(response)) {
        setVaccines(response);
      } else if (Array.isArray(response?.data?.data)) {
        setVaccines(response.data.data);
      } else {
        setVaccines([]);
        if (response?.Message || response?.message) {
          setErrorMessage(response.Message || response.message);
        }
      }
    } catch (error) {
      console.error('GET VACCINES ERROR:', error.response?.data ?? error);
      setErrorMessage('Unable to load vaccine records. Please try again.');
      setVaccines([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVaccines();
  }, []);

  const handleOpenAddModal = () => {
    setEditVaccineData(null);
    setAddModalOpen(true);
  };

  const handleOpenEditModal = (vaccine) => {
    setEditVaccineData(vaccine);
    setAddModalOpen(true);
  };

  const handleCloseModal = () => {
    setAddModalOpen(false);
    setEditVaccineData(null);
  };

  const handleSaveSuccess = () => {
    handleCloseModal();
    fetchVaccines();
  };

  // Filtered list
  const filteredVaccines = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return vaccines.filter((v) => {
      const name = (v.VaccineName || v.vaccineName || '').toLowerCase();
      const desc = (v.Description || v.description || '').toLowerCase();
      const matchesSearch = !q || name.includes(q) || desc.includes(q);

      const isActive = v.IsActive ?? v.isActive ?? true;
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Active' && isActive) ||
        (statusFilter === 'Inactive' && !isActive);

      return matchesSearch && matchesStatus;
    });
  }, [vaccines, searchTerm, statusFilter]);

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-none space-y-4">
        {/* ================= PAGE HEADER ================= */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#042e41]/10 p-3 text-[#042e41]">
              <Syringe size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-800">Vaccine Master</h1>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold border border-slate-200">
                  {filteredVaccines.length} of {vaccines.length}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage company-wide vaccination catalog and records
              </p>
            </div>
          </div>

          {/* Right Side Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search vaccine name or description..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-8 pr-8 text-xs outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41] cursor-pointer"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            {/* Refresh Button */}
            <button
              type="button"
              onClick={fetchVaccines}
              disabled={loading}
              title="Refresh vaccine list"
              className="p-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>

            {/* Add New Vaccine Button */}
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="addButton inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold shadow-xs transition cursor-pointer whitespace-nowrap"
            >
              <Plus size={15} />
              Add New Vaccine
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0 text-red-600" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={fetchVaccines}
              className="text-xs font-semibold text-red-800 hover:underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* ================= VACCINE LIST TABLE ================= */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto max-h-[calc(100vh-250px)]">
            <table className="w-full min-w-[700px] border-collapse text-left text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">S.No.</th>
                  <th className="px-4 py-3 font-semibold">Vaccine Name</th>
                  <th className="px-4 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Created By</th>
                  <th className="px-4 py-3 font-semibold">Created Date</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-16 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <div className="w-6 h-6 border-2 border-[#042e41] border-t-transparent rounded-full animate-spin" />
                        <span className="text-xs font-medium">Loading vaccine records...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredVaccines.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-16 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Syringe size={28} className="text-slate-300" />
                        <p className="text-sm font-semibold text-slate-700">No vaccine records found</p>
                        <p className="text-xs text-slate-400">
                          {searchTerm
                            ? `No records match your search "${searchTerm}"`
                            : 'Get started by adding your first vaccine.'}
                        </p>
                        {!searchTerm && (
                          <button
                            type="button"
                            onClick={handleOpenAddModal}
                            className="addButton mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg"
                          >
                            <Plus size={13} />
                            Add Vaccine
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredVaccines.map((vaccine, index) => {
                    const vacId = vaccine.VaccineId ?? vaccine.vaccineId ?? index;
                    const vacName = vaccine.VaccineName || vaccine.vaccineName || '-';
                    const vacDesc = vaccine.Description || vaccine.description || '-';
                    const vacIsActive = vaccine.IsActive ?? vaccine.isActive ?? true;
                    const createdBy =
                      vaccine.CreatedByEmployeeName ||
                      vaccine.CreatedByName ||
                      vaccine.createdByName ||
                      '-';
                    const createdDate = vaccine.CreatedDate || vaccine.createdDate;

                    return (
                      <tr
                        key={vacId}
                        className="transition hover:bg-slate-50/80"
                      >
                        <td className="whitespace-nowrap px-4 py-3 text-slate-500 font-mono">
                          {index + 1}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-800">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-yellow-500" />
                            {vacName}
                          </div>
                        </td>

                        <td className="max-w-xs px-4 py-3 text-slate-600 line-clamp-2">
                          {vacDesc}
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              vacIsActive
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            {vacIsActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                          {createdBy}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-slate-600 font-mono text-[11px]">
                          {createdDate
                            ? new Date(createdDate).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })
                            : '-'}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(vaccine)}
                            className="p-1.5 rounded-md text-slate-600 hover:text-[#042e41] hover:bg-slate-100 transition cursor-pointer"
                            title="Edit Vaccine"
                          >
                            <Edit2 size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ================= ADD / EDIT VACCINE MODAL ================= */}
      <Modal
        isOpen={addModalOpen}
        onClose={handleCloseModal}
        title={editVaccineData ? 'Edit Vaccine' : 'Add New Vaccine'}
        subtitle="Configure vaccine details for employee health and immunization records"
        maxWidth="max-w-xl"wh
      >
        <AddNewVaccine
          editData={editVaccineData}
          onClose={handleCloseModal}
          onSuccess={handleSaveSuccess}
        />
      </Modal>
    </div>
  );
};

export default VaccineMaster;
