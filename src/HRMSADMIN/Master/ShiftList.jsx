import React, { useEffect, useMemo, useState } from 'react';
import { getAllShifts } from '../../../Api/hrms';
import Modal from '../../components/Modal';
import AddShift from './AddShift';
import { FiClock, FiPlus, FiRefreshCw, FiSearch, FiX, FiMoon, FiSun, FiEdit } from 'react-icons/fi';

function ShiftList() {
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editShiftData, setEditShiftData] = useState(null);

  const fetchShifts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllShifts();
      console.log('Shifts API Response:', response);

      if (response?.status === 1) {
        setShifts(response.data || []);
      } else if (Array.isArray(response)) {
        setShifts(response);
      } else {
        setShifts([]);
        setError(response?.message || 'Failed to fetch shifts');
      }
    } catch (err) {
      console.error('Error fetching shifts:', err);
      setError(err?.response?.data?.message || err?.message || 'Failed to load shifts');
      setShifts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShifts();
  }, []);

  const filteredShifts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return shifts;

    return shifts.filter(
      (s) =>
        s.ShiftName?.toLowerCase().includes(q) ||
        s.ShiftCode?.toLowerCase().includes(q) ||
        s.StartTime?.toLowerCase().includes(q) ||
        s.EndTime?.toLowerCase().includes(q)
    );
  }, [shifts, search]);

  const formatTimeDisplay = (timeStr) => {
    if (!timeStr) return '-';
    const parts = timeStr.split(':');
    if (parts.length >= 2) {
      const h = parseInt(parts[0], 10);
      const m = parts[1];
      const ampm = h >= 12 ? 'PM' : 'AM';
      const formattedH = h % 12 || 12;
      return `${formattedH}:${m} ${ampm}`;
    }
    return timeStr;
  };

  const handleOpenAddModal = () => {
    setEditShiftData(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (shift) => {
    setEditShiftData(shift);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditShiftData(null);
  };

  return (
    <div className="w-full">
      {/* ============ HEADER ============ */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-lg font-bold text-[#042E41] flex items-center gap-2">
            <FiClock className="text-[#0A5878]" />
            Shift List
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Total: {filteredShifts.length} of {shifts.length} shift
            {shifts.length !== 1 ? 's' : ''}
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
              placeholder="Search shift..."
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
              type="button"
              onClick={handleOpenAddModal}
              className="px-3 py-2 text-xs font-semibold text-white addButton rounded-md transition whitespace-nowrap"
            >
              <span className="text-base leading-none mr-1">+</span>
              Add Shift
            </button>

            <button
              type="button"
              onClick={fetchShifts}
              className="px-3 py-2 text-xs font-semibold text-white addButton rounded-md transition flex items-center gap-1.5"
            >
              <FiRefreshCw className="text-xs" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* ============ TABLE ============ */}
      {loading ? (
        <div className="flex items-center justify-center h-40 text-slate-500 text-sm bg-white border border-slate-200 rounded-md">
          <div className="inline-block w-5 h-5 border-2 border-gray-200 border-t-[#042E41] rounded-full animate-spin mr-2" />
          Loading shifts...
        </div>
      ) : error ? (
        <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={fetchShifts}
            className="text-xs font-semibold text-red-700 hover:underline"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-md bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">#</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Shift Name</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Shift Code</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Timings (Start - End)</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Working Hours</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Grace Time</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Night Shift</th>
                <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Status</th>
                <th className="px-4 py-3 text-center font-semibold whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredShifts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                    No shifts found.
                  </td>
                </tr>
              ) : (
                filteredShifts.map((shift, index) => (
                  <tr key={shift.ShiftId || index} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-3 text-slate-500">{index + 1}</td>
                    <td className="px-4 py-3 font-semibold text-[#042E41]">
                      {shift.ShiftName || '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-700 font-mono text-xs">
                      {shift.ShiftCode ? (
                        <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-700 font-semibold">
                          {shift.ShiftCode}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 font-medium">
                        <span>{formatTimeDisplay(shift.StartTime)}</span>
                        <span className="text-slate-400">-</span>
                        <span>{formatTimeDisplay(shift.EndTime)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      <span className="font-semibold text-slate-800">{shift.WorkingHours ?? '-'}</span> hrs
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {shift.GraceTimeInMinutes != null ? `${shift.GraceTimeInMinutes} mins` : '-'}
                    </td>
                    <td className="px-4 py-3">
                      {shift.IsNightShift ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-700">
                          <FiMoon className="text-xs" /> Yes
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full bg-slate-100 text-slate-600">
                          <FiSun className="text-xs text-amber-500" /> No
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                          shift.IsActive !== false
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {shift.IsActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(shift)}
                        className="p-1.5 textColor pointer hover:bg-blue-50 rounded-lg transition"
                        title="Edit Shift"
                      >
                        <FiEdit className="text-base" />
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
        onClose={handleCloseModal}
        title={editShiftData ? 'Edit Shift' : 'Add New Shift'}
        maxWidth="max-w-4xl"
      >
        <AddShift
          editData={editShiftData}
          onClose={handleCloseModal}
          onSuccess={() => {
            fetchShifts();
          }}
        />
      </Modal>
    </div>
  );
}

export default ShiftList;