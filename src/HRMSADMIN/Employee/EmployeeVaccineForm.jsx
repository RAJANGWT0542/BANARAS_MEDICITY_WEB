import React, { useEffect, useMemo, useState } from 'react';
import {
  FaSearch,
  FaTimes,
  FaSyringe,
  FaCheck,
  FaArrowLeft,
  FaCalendarAlt,
  FaUser,
} from 'react-icons/fa';
import { getAllVaccinesApi, createUpdateNewVaccineEmployee } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import Modal from '../../components/Modal';
import AddNewVaccine from '../Master/AddNewVaccine';

function EmployeeVaccineForm({ selectedEmployee, onClose }) {
  const { refreshKey, setRefreshKey, user,refreshApp } = useAuth();
  const [vaccineList, setVaccineList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedVaccine, setSelectedVaccine] = useState(null);
  const [search, setSearch] = useState('');
  const [vaccinatedDateTime, setVaccinatedDateTime] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [showAddNewVaccineModal, setShowAddNewVaccineModal] = useState(false);
  const empId = Number(selectedEmployee?.EmployeeId ?? selectedEmployee?.employeeId);
  const empName = selectedEmployee?.EmployeeName ?? selectedEmployee?.employeeName ?? 'Employee';
  const empCode = selectedEmployee?.EmployeeCode ?? selectedEmployee?.employeeCode ?? '';
  const empDept = selectedEmployee?.DepartmentName ?? selectedEmployee?.departmentName ?? '';
  const empDesig = selectedEmployee?.DesignationName ?? selectedEmployee?.designationName ?? '';
  const existingVaccines = selectedEmployee?.Vaccinations ?? selectedEmployee?.vaccinations ?? [];

  useEffect(() => {
    fetchVaccineList();
  }, [refreshKey]);

  const fetchVaccineList = async () => {
    try {
      setLoading(true);
      const response = await getAllVaccinesApi();
      console.log('Vaccine Response:', response);
      if (response?.status === 1) {
        setVaccineList(response.data || []);
      } else {
        setVaccineList([]);
      }
    } catch (error) {
      console.error('Error fetching vaccines:', error);
      setVaccineList([]);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Filtered list (search) ---------- */
  const filteredVaccines = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return vaccineList;

    return vaccineList.filter(
      (v) =>
        (v.VaccineName || v.vaccineName)?.toLowerCase().includes(q) ||
        (v.Description || v.description)?.toLowerCase().includes(q)
    );
  }, [vaccineList, search]);

  /* ---------- Set default datetime when a vaccine is selected ---------- */
  useEffect(() => {
    if (selectedVaccine) {
      const now = new Date();
      const tzOffset = now.getTimezoneOffset() * 60000;
      const localISO = new Date(now.getTime() - tzOffset)
        .toISOString()
        .slice(0, 16); // 'YYYY-MM-DDTHH:mm'
      setVaccinatedDateTime(localISO);
      setSubmitError('');
      setSubmitSuccess('');
    } else {
      setVaccinatedDateTime('');
    }
  }, [selectedVaccine]);

  const isAlreadyVaccinated = (vaccine) => {
    const vId = Number(vaccine?.VaccineId ?? vaccine?.vaccineId);
    const vName = (vaccine?.VaccineName ?? vaccine?.vaccineName ?? '').trim().toLowerCase();
    return existingVaccines.some((ev) => {
      const evId = Number(ev?.VaccineId ?? ev?.vaccineId);
      const evName = (ev?.VaccineName ?? ev?.vaccineName ?? '').trim().toLowerCase();
      return (vId && evId && vId === evId) || (vName && evName && vName === evName);
    });
  };

  /* ---------- Handlers ---------- */
  const handleSelectVaccine = (vaccine) => {
    setSelectedVaccine(vaccine);
    setSubmitError('');
    setSubmitSuccess('');
  };

  const handleClearVaccine = () => {
    setSelectedVaccine(null);
    setVaccinatedDateTime('');
    setSubmitError('');
    setSubmitSuccess('');
  };

  /* ---------- Submit vaccination ---------- */
  const handleCreateVaccine = async () => {
    if (!empId) {
      setSubmitError('No employee selected.');
      return;
    }

    const vacId = Number(selectedVaccine?.VaccineId ?? selectedVaccine?.vaccineId);
    if (!vacId) {
      setSubmitError('Please select a vaccine.');
      return;
    }

    const userId = Number(user?.UserId ?? user?.userId ?? 0);

    const payload = {
      employeeId: empId,
      vaccineId: vacId,
      isVaccinated: true,
      vaccinatedDateTime: vaccinatedDateTime
        ? new Date(vaccinatedDateTime).toISOString()
        : new Date().toISOString(),
      createdBy: userId,
      modifiedBy: userId,
    };

    console.log('Vaccination Payload:', payload);

    try {
      setSubmitting(true);
      setSubmitError('');
      setSubmitSuccess('');

      const response = await createUpdateNewVaccineEmployee(payload);
      console.log('Vaccination Response:', response);

      if (response?.Status === 1) {
        setSubmitSuccess('Vaccination recorded successfully.');
        if (typeof setRefreshKey === 'function') {
          setRefreshKey((k) => (k || 0) + 1);
        }
        setTimeout(() => {
          onClose?.();
        }, 1200);
      } else {
        setSubmitError(response?.message || 'Failed to record vaccination.');
      }
    } catch (error) {
      console.error('Error recording vaccination:', error);
      setSubmitError(error?.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 p-1">
      {/* ================= Employee Header Banner ================= */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#042e41]/10 text-[#042e41] flex items-center justify-center font-bold text-sm shrink-0">
            <FaUser size={16} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-800 uppercase">{empName}</h3>
              {empCode && (
                <span className="text-xs px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 font-medium">
                  {empCode}
                </span>
              )}
            </div>
            {(empDept || empDesig) && (
              <p className="text-xs text-slate-500 mt-0.5">
                {empDept} {empDept && empDesig ? '•' : ''} {empDesig}
              </p>
            )}
          </div>
        </div>

        {/* Existing Vaccinations */}
        {existingVaccines.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-slate-500 font-medium">Recorded:</span>
            {existingVaccines.map((v, i) => (
              <span
                key={i}
                className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5 shadow-xs"
              >
                <FaCheck size={9} /> {v.VaccineName}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ================= STEP 1: Show All Vaccines By Default ================= */}
      {!selectedVaccine ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <FaSyringe className="text-yellow-500" />
                Select Vaccine
              </h4>
              <p className="text-xs text-slate-500">
                Choose a vaccine from the list below to proceed with recording vaccination.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <FaSearch
                size={12}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vaccine by name or description…"
                className="w-full pl-8 pr-8 py-2 text-xs rounded-lg border border-slate-300 bg-white outline-none focus:border-[#042e41] shadow-xs"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <FaTimes size={10} />
                </button>
              )}
            </div>
          </div>

          {/* List of Vaccines */}
          {loading ? (
            <div className="py-16 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
              <div className="w-8 h-8 border-3 border-[#042e41] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-medium">Loading vaccines list…</p>
            </div>
          ) : filteredVaccines.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center text-slate-500">
              <FaSyringe size={24} className="mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-medium">No vaccines found.</p>
              {search ? (
                <p className="text-xs text-slate-400 mt-1">
                  Try clearing your search query "{search}"
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowAddNewVaccineModal(true)}
                  className="addButton mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  + Add New Vaccine
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
              {filteredVaccines.map((v) => {
                const vaccineName = v.VaccineName || v.vaccineName;
                const vaccineDesc = v.Description || v.description;
                const isActive = v.IsActive ?? v.isActive ?? true;
                const alreadyTaken = isAlreadyVaccinated(v);

                return (
                  <div
                    key={v.VaccineId || v.vaccineId}
                    onClick={() => handleSelectVaccine(v)}
                    className="group relative flex items-start justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-white hover:border-[#042e41] hover:shadow-md transition-all cursor-pointer"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-yellow-50 text-yellow-600 group-hover:bg-yellow-100 flex items-center justify-center shrink-0 transition-colors">
                        <FaSyringe size={14} />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h5 className="text-sm font-bold text-slate-800 group-hover:text-[#042e41] transition-colors truncate">
                            {vaccineName}
                          </h5>
                          {alreadyTaken && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-100 text-emerald-700 flex items-center gap-1">
                              <FaCheck size={8} /> Already Given
                            </span>
                          )}
                          {!isActive && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                              Inactive
                            </span>
                          )}
                        </div>

                        {vaccineDesc ? (
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                            {vaccineDesc}
                          </p>
                        ) : (
                          <p className="text-xs text-slate-400 italic mt-1">No description provided</p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectVaccine(v);
                      }}
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-[#042e41]/5 text-[#042e41] group-hover:bg-[#042e41] group-hover:!text-white text-xs font-semibold transition-all cursor-pointer "
                    >
                      Select →
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Footer count */}
          {filteredVaccines.length > 0 && (
            <div className="flex items-center justify-between text-xs text-slate-500 px-1 pt-1 border-t border-slate-100">
              <span>Showing {filteredVaccines.length} of {vaccineList.length} vaccines</span>
              <div className='flex justify-end w-full items-center gap-5'>
                <span className="text-slate-400 italic">Click any vaccine to proceed</span>
                <span>Or</span>
                <button
                  type="button"
                  onClick={() => setShowAddNewVaccineModal(true)}
                  className='text-[#042e41] hover:underline cursor-pointer font-semibold'
                >
                  Add New Vaccine
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ================= STEP 2: Selected Vaccine -> Next Process ================= */
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClearVaccine}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <FaArrowLeft size={10} /> Back to List
              </button>
              <h4 className="text-sm font-bold text-slate-800">
                Record Vaccination
              </h4>
            </div>

            <button
              type="button"
              onClick={handleClearVaccine}
              className="text-xs text-[#042e41] hover:underline font-semibold"
            >
              Change Vaccine
            </button>
          </div>

          {/* Selected Vaccine Summary Card */}
          <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-yellow-50/60 border border-yellow-200/80">
            <div className="w-10 h-10 rounded-xl bg-yellow-100 text-yellow-700 flex items-center justify-center shrink-0">
              <FaSyringe size={16} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-yellow-800 uppercase tracking-wide">
                  Selected Vaccine
                </span>
                {isAlreadyVaccinated(selectedVaccine) && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-100 text-emerald-700 flex items-center gap-1">
                    <FaCheck size={8} /> Already Given Previously
                  </span>
                )}
              </div>
              <h4 className="text-base font-bold text-slate-800 truncate">
                {selectedVaccine.VaccineName || selectedVaccine.vaccineName}
              </h4>
              {(selectedVaccine.Description || selectedVaccine.description) && (
                <p className="text-xs text-slate-600 mt-0.5">
                  {selectedVaccine.Description || selectedVaccine.description}
                </p>
              )}
            </div>
          </div>

          {/* Date & Time Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <FaCalendarAlt className="text-[#042e41]" size={12} />
              Vaccinated Date &amp; Time <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              value={vaccinatedDateTime}
              onChange={(e) => setVaccinatedDateTime(e.target.value)}
              className="w-full sm:w-80 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41] shadow-xs"
            />
            <p className="text-xs text-slate-500 mt-1.5">
              Defaults to current time. Adjust if vaccination took place earlier.
            </p>
          </div>

          {/* Messages */}
          {submitError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-600">
              {submitError}
            </div>
          )}

          {submitSuccess && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700 flex items-center gap-2">
              <FaCheck className="text-emerald-600" />
              {submitSuccess}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleClearVaccine}
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCreateVaccine}
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-xs transition cursor-pointer"
            >
              {submitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <FaCheck size={11} />
                  Record Vaccination
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Add New Vaccine Modal */}
      <Modal
        isOpen={showAddNewVaccineModal}
        onClose={() => setShowAddNewVaccineModal(false)}
        title="Add New Vaccine"
        subtitle="Register a new vaccine to add to the employee vaccination options"
        maxWidth="max-w-xl"
      >
        <AddNewVaccine
          onClose={() => setShowAddNewVaccineModal(false)}
          onSuccess={() => {
            setShowAddNewVaccineModal(false);
            fetchVaccineList();
          }}
        />
      </Modal>
    </div>
  );
}

export default EmployeeVaccineForm;