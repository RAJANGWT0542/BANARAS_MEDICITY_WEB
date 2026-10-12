// src/components/EmployeeClientSide.jsx
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useAuth } from '../../../hook/AuthContext';
import { extendDateClientSideCheckIn, getAllEmployeeClientSide } from '../../../Api/hrms';
import {
  Users,
  Search,
  X,
  Building2,
  Briefcase,
  Mail,
  Phone,
  Save,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Edit,
  CalendarDays,
  Filter,
  UserPlus,
  Inbox,
} from 'lucide-react';
import { toast } from 'react-toastify';
import DateRangePicker from '../../utils/DateRangePicker';
import Modal from '../../components/Modal';
import SelectEmployeeOnClientSide from './SelectEmployeeOnClientSide';
import GlobalLoader from '../../components/GlobalLoader';
import EditEmployeeClientSide from './EditEmployeeClientSide';

/* ================================================================
   Helpers
   ================================================================ */
const STATUS_STYLES = {
  Active: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
    label: 'Active',
  },
  Inactive: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
    label: 'Inactive',
  },
  Pending: {
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
    label: 'Pending',
  },
  default: {
    badge: 'bg-gray-50 text-gray-700 border-gray-200',
    dot: 'bg-gray-400',
    label: 'Unknown',
  },
};

const getStatusStyle = (status) => STATUS_STYLES[status] || STATUS_STYLES.default;

const formatDate = (date) => {
  if (!date) return '—';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
};

const formatDateForPayload = (date) => {
  if (!date) return null;
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

/* ================================================================
   Sub-components
   ================================================================ */

/* ---------- Status Badge ---------- */
const StatusBadge = ({ status, size = 'md' }) => {
  const style = getStatusStyle(status);
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium border w-fit ${sizeClass} ${style.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {status || 'N/A'}
    </span>
  );
};

/* ---------- Avatar ---------- */
const EmployeeAvatar = ({ employee, size = 'md' }) => {
  const sizeClass = size === 'lg' ? 'h-16 w-16 text-2xl' : 'h-10 w-10 text-sm';

  return (
    <div
      className={`rounded-full bg-gradient-to-br from-[#042E41] to-[#0a5275] flex items-center justify-center text-white font-semibold overflow-hidden flex-shrink-0 ${sizeClass}`}
    >
      {employee.ProfileImageBase64 ? (
        <img
          src={
            employee.ProfileImageBase64.startsWith('data:image')
              ? employee.ProfileImageBase64
              : `data:image/jpeg;base64,${employee.ProfileImageBase64}`
          }
          alt={employee.EmployeeName}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.style.display = 'none';
            e.target.parentElement.textContent = getInitials(employee.EmployeeName);
          }}
        />
      ) : (
        getInitials(employee.EmployeeName)
      )}
    </div>
  );
};

/* ---------- Empty State ---------- */
const EmptyState = ({ hasSearch }) => (
  <div className="bg-white rounded-2xl border border-gray-200 p-16 text-center shadow-sm">
    <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-gray-50 flex items-center justify-center">
      <Inbox size={36} className="text-gray-300" />
    </div>
    <h3 className="text-base font-semibold text-gray-800 mb-1.5">No employees found</h3>
    <p className="text-sm text-gray-500 max-w-sm mx-auto">
      {hasSearch
        ? 'No results matched your search. Try adjusting your filters or search terms.'
        : 'No employee data available for the selected period.'}
    </p>
  </div>
);

/* ---------- Toolbar ---------- */
const Toolbar = ({
  fromDate,
  toDate,
  onDateChange,
  filterStatus,
  onFilterChange,
  onAddNew,
  totalCount,
  searchValue,
  onSearchChange,
  onClearSearch,
}) => (
  <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-4">
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      {/* Left — title + count */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-[#042E41]/10 flex items-center justify-center">
          <Users size={18} className="text-[#042E41]" />
        </div>
        <div>
          <h1 className="text-base font-semibold text-gray-900">Employee Client Side</h1>
          <p className="text-xs text-gray-500">
            <span className="font-medium text-gray-700">{totalCount}</span> employees
          </p>
        </div>
      </div>

      {/* Right — filters */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            type="text"
            value={searchValue || ''}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search employees..."
            className="w-full sm:w-[220px] pl-9 pr-8 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-[#042E41] focus:ring-2 focus:ring-[#042E41]/10 transition"
          />
          {searchValue && (
            <button
              type="button"
              onClick={onClearSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-gray-100 transition"
              aria-label="Clear search"
            >
              <X size={12} className="text-gray-400" />
            </button>
          )}
        </div>

        {/* Date range */}
        <div className="w-[240px]">
          <DateRangePicker
            fromDate={fromDate}
            toDate={toDate}
            onDateChange={onDateChange}
            modal={true}
          />
        </div>

        {/* Status filter */}
        <div className="relative">
          <Filter
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <select
            className="pl-9 pr-8 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-[#042E41] focus:ring-2 focus:ring-[#042E41]/10 transition appearance-none bg-white cursor-pointer"
            value={filterStatus}
            onChange={(e) => onFilterChange(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        {/* Add button */}
        <button
          type="button"
          onClick={onAddNew}
          className="addButton inline-flex items-center gap-1.5 px-4 py-2 text-sm"
        >
          <UserPlus size={14} />
          <span>Add Employee</span>
        </button>
      </div>
    </div>
  </div>
);

/* ---------- Pagination ---------- */
const Pagination = ({ currentPage, totalPages, onPageChange, from, to, total }) => {
  const pageNumbers = useMemo(() => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [currentPage, totalPages]);

  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 mt-3 bg-white border border-gray-200 rounded-xl shadow-sm">
      <div className="text-xs text-gray-500">
        Showing <span className="font-medium text-gray-700">{from}</span> to{' '}
        <span className="font-medium text-gray-700">{to}</span> of{' '}
        <span className="font-medium text-gray-700">{total}</span> entries
      </div>
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="p-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
          aria-label="Previous page"
        >
          <ChevronLeft size={14} />
        </button>

        {pageNumbers[0] > 1 && (
          <>
            <PageBtn page={1} active={currentPage === 1} onClick={onPageChange} />
            {pageNumbers[0] > 2 && <span className="px-1 text-gray-400 text-sm">…</span>}
          </>
        )}

        {pageNumbers.map((page) => (
          <PageBtn
            key={page}
            page={page}
            active={currentPage === page}
            onClick={onPageChange}
          />
        ))}

        {pageNumbers[pageNumbers.length - 1] < totalPages && (
          <>
            {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
              <span className="px-1 text-gray-400 text-sm">…</span>
            )}
            <PageBtn
              page={totalPages}
              active={currentPage === totalPages}
              onClick={onPageChange}
            />
          </>
        )}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="p-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
          aria-label="Next page"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};

const PageBtn = ({ page, active, onClick }) => (
  <button
    onClick={() => onClick(page)}
    className={`min-w-[32px] h-8 px-2 rounded-lg text-xs font-medium transition ${
      active
        ? 'bg-[#042E41] text-white shadow-sm'
        : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
    }`}
  >
    {page}
  </button>
);

/* ---------- Employee Detail Modal ---------- */
const EmployeeDetailModal = ({ employee, modifyDate, setModifyDate, onSave, onClose, isSubmitting }) => {
  if (!employee) return null;

  const InfoTile = ({ icon: Icon, label, value, tone = 'gray' }) => {
    const toneClasses = {
      gray: 'bg-gray-50 text-gray-700',
      blue: 'bg-blue-50 text-blue-700',
      green: 'bg-emerald-50 text-emerald-700',
    };
    return (
      <div className={`rounded-xl p-3 ${toneClasses[tone]}`}>
        <p className="text-[11px] text-gray-500 flex items-center gap-1 mb-0.5">
          <Icon size={11} /> {label}
        </p>
        <p className="text-sm font-medium truncate" title={value}>
          {value || '—'}
        </p>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/80 hover:bg-gray-100 transition z-10 shadow-sm"
            aria-label="Close"
          >
            <X size={16} className="text-gray-600" />
          </button>

          <div className="p-6">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6 pb-5 border-b border-gray-100">
              <EmployeeAvatar employee={employee} size="lg" />
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-semibold text-gray-900 truncate">
                  {employee.EmployeeName}
                </h2>
                <p className="text-xs text-gray-500 mb-2">{employee.EmployeeCode}</p>
                <StatusBadge status={employee.PermissionStatus} size="sm" />
              </div>
            </div>

            {/* Info grid */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <InfoTile
                icon={Building2}
                label="Department"
                value={employee.DepartmentName}
              />
              <InfoTile
                icon={Briefcase}
                label="Designation"
                value={employee.DesignationName}
              />
              <InfoTile icon={Mail} label="Email" value={employee.Email} />
              <InfoTile icon={Phone} label="Mobile" value={employee.MobileNo} />
            </div>

            {/* Date range */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="rounded-xl p-3 bg-blue-50">
                <p className="text-[11px] text-gray-500 mb-0.5">From Date</p>
                <p className="text-sm font-semibold text-blue-700 flex items-center gap-1.5">
                  <CalendarDays size={13} />
                  {formatDate(employee.FromDate)}
                </p>
              </div>
              <div className="rounded-xl p-3 bg-emerald-50">
                <p className="text-[11px] text-gray-500 mb-0.5">To Date</p>
                <p className="text-sm font-semibold text-emerald-700 flex items-center gap-1.5">
                  <CalendarDays size={13} />
                  {formatDate(employee.ToDate)}
                </p>
              </div>
            </div>

            {/* Extend Date section */}
            <div className="border-t border-gray-100 pt-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Extend Date</h3>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <input
                  type="date"
                  value={modifyDate ? formatDateForPayload(modifyDate) : ''}
                  onChange={(e) =>
                    setModifyDate(e.target.value ? new Date(e.target.value) : null)
                  }
                  className="flex-1 px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042E41]/20 focus:border-[#042E41] outline-none text-sm transition"
                  min={formatDateForPayload(new Date())}
                />
                <button
                  onClick={onSave}
                  disabled={isSubmitting}
                  className="addButton px-5 py-2.5 inline-flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      Save
                    </>
                  )}
                </button>
              </div>
              <p className="text-[11px] text-gray-400 mt-2">
                Set a new end date for this employee's client-side access.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================================================================
   Main Component
   ================================================================ */
function EmployeeClientSide() {
  const {
    user,
    fromDate,
    toDate,
    setDateRange,
    refreshApp,
    globalSearch,
    setGlobalSearch,
  } = useAuth();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modifyDate, setModifyDate] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [editModal, setEditModal] = useState(false);

  /* ---------- Fetch ---------- */
  useEffect(() => {
    if (fromDate && toDate) {
      getAllEmployeeClientSideData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromDate, toDate]);

  const getAllEmployeeClientSideData = async () => {
    try {
      setLoading(true);
      const response = await getAllEmployeeClientSide({ fromDate, toDate });
      setEmployees(response?.data || []);
    } catch (error) {
      console.error('client side error:', error);
      toast.error('Failed to fetch employee data');
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Handlers ---------- */
  const handleDateChange = (newFromDate, newToDate) => {
    setDateRange({ fromDate: newFromDate, toDate: newToDate });
  };

  const handleViewDetails = (employee) => {
    setSelectedEmployee(employee);
    setModifyDate(employee.ToDate ? new Date(employee.ToDate) : new Date());
    setIsModalOpen(true);
  };

  const handleEditModal = (employee) => {
    setSelectedEmployee(employee);
    setEditModal(true);
  };

  const handleSaveDateModify = async () => {
    if (!selectedEmployee) return;
    if (!modifyDate) {
      toast.error('Please select a date');
      return;
    }

    setIsSubmitting(true);
    const payload = {
      permissionId: selectedEmployee.PermissionId,
      toDate: formatDateForPayload(modifyDate),
      modifiedBy: user?.UserId,
    };

    try {
      const response = await extendDateClientSideCheckIn(payload);
      if (response?.status === 1) {
        toast.success(response?.message || 'Date extended successfully!');
        closeModal();
        getAllEmployeeClientSideData();
        refreshApp();
      } else {
        toast.error(response?.message || 'Failed to extend date');
      }
    } catch (error) {
      console.error('Error updating date:', error);
      toast.error('Error processing request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedEmployee(null);
    setModifyDate(null);
  }, []);

  const clearSearch = useCallback(() => {
    if (setGlobalSearch) setGlobalSearch('');
    setCurrentPage(1);
  }, [setGlobalSearch]);

  /* ---------- Filtering ---------- */
  const filteredEmployees = useMemo(() => {
    let data = employees;

    if (filterStatus !== 'all') {
      data = data.filter(
        (item) => item.PermissionStatus?.toLowerCase() === filterStatus.toLowerCase()
      );
    }

    const searchVal = (globalSearch || '').trim().toLowerCase();
    if (searchVal) {
      data = data.filter((item) => {
        return (
          (item.EmployeeName || '').toLowerCase().includes(searchVal) ||
          (item.EmployeeCode || '').toLowerCase().includes(searchVal) ||
          (item.DepartmentName || '').toLowerCase().includes(searchVal) ||
          (item.DesignationName || '').toLowerCase().includes(searchVal) ||
          (item.Email || '').toLowerCase().includes(searchVal)
        );
      });
    }

    return data;
  }, [employees, globalSearch, filterStatus]);

  /* ---------- Pagination ---------- */
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredEmployees.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [globalSearch, filterStatus]);

  /* ---------- Render ---------- */
  if (loading) return <GlobalLoader />;

  return (
    <div className="min-h-screen">
      <Toolbar
        fromDate={fromDate}
        toDate={toDate}
        onDateChange={handleDateChange}
        filterStatus={filterStatus}
        onFilterChange={(v) => {
          setFilterStatus(v);
          setCurrentPage(1);
        }}
        onAddNew={() => setShowModal(true)}
        totalCount={filteredEmployees.length}
        searchValue={globalSearch}
        onSearchChange={(v) => setGlobalSearch(v)}
        onClearSearch={clearSearch}
      />

      {filteredEmployees.length === 0 ? (
        <EmptyState hasSearch={Boolean(globalSearch)} />
      ) : (
        <>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {['Employee', 'Department / Designation', 'Status', 'Date Range', 'Client', 'Action'].map(
                      (h) => (
                        <th
                          key={h}
                          className={`px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider ${
                            h === 'Action' ? 'text-center' : 'text-left'
                          }`}
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {currentItems.map((employee) => (
                    <tr
                      key={employee.PermissionId}
                      className="hover:bg-gray-50/60 transition-colors"
                    >
                      {/* Employee */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <EmployeeAvatar employee={employee} />
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-gray-900 truncate max-w-[160px]">
                              {employee.EmployeeName}
                            </div>
                            <div className="text-[11px] text-gray-500 font-mono">
                              {employee.EmployeeCode}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Department / Designation */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-sm text-gray-700 truncate max-w-[180px]">
                            {employee.DepartmentName || '—'}
                          </span>
                          <span className="text-[11px] text-gray-400 truncate max-w-[180px]">
                            {employee.DesignationName || '—'}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3 whitespace-nowrap align-middle">
                        <div className="flex flex-col gap-1.5">
                          <StatusBadge status={employee.PermissionStatus} />
                          {employee.CreatedByName ? (
                            <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                className="w-3 h-3 text-gray-400 flex-shrink-0"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              <span className="truncate max-w-[140px]" title={employee.CreatedByName}>
                                Action By:{' '}
                                <span className="font-medium text-gray-700">
                                  {employee.CreatedByName}
                                </span>
                              </span>
                            </div>
                          ) : (
                            <span className="text-[10px] text-gray-400 italic">
                              Action By: —
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Date Range */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex flex-col items-start gap-1">
                          <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md text-[11px] font-medium">
                            <CalendarDays size={11} />
                            {formatDate(employee.FromDate)}
                          </span>
                          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md text-[11px] font-medium">
                            <CalendarDays size={11} />
                            {formatDate(employee.ToDate)}
                          </span>
                        </div>
                      </td>

                      {/* Client */}
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                        <span className="truncate max-w-[160px] inline-block" title={employee?.HospitalName}>
                          {employee?.HospitalName || '—'}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-4 py-3 whitespace-nowrap align-middle">
                        <div className="flex flex-col items-center gap-1.5">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleViewDetails(employee)}
                              className="addButton px-3 py-1.5 text-[10px] !text-white inline-flex items-center gap-1"
                            >
                              <CalendarDays size={11} />
                              Extend Date
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEditModal(employee)}
                              className="p-1.5 rounded-md border pointer border-gray-200 hover:bg-gray-100 hover:border-gray-300 transition bg-gray-400 text-gray-600"
                              title="Edit"
                              aria-label="Edit"
                            >
                              <Edit size={13} />
                            </button>
                          </div>
                          {employee?.ModifiedByName && (
                            <span
                              className="text-[10px] text-gray-400 truncate max-w-[160px]"
                              title={employee.ModifiedByName}
                            >
                              Modified by: {employee.ModifiedByName}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            from={indexOfFirstItem + 1}
            to={Math.min(indexOfLastItem, filteredEmployees.length)}
            total={filteredEmployees.length}
          />
        </>
      )}

      {/* Detail Modal */}
      {isModalOpen && (
        <EmployeeDetailModal
          employee={selectedEmployee}
          modifyDate={modifyDate}
          setModifyDate={setModifyDate}
          onSave={handleSaveDateModify}
          onClose={closeModal}
          isSubmitting={isSubmitting}
        />
      )}

      {/* Add Employee Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Select Employee"
        subtitle="Select an employee to add to client side"
        maxWidth="max-w-6xl"
      >
        <SelectEmployeeOnClientSide onClose={() => setShowModal(false)} />
      </Modal>

      {/* Edit Employee Modal */}
      <Modal
        isOpen={editModal}
        onClose={() => setEditModal(false)}
        title="Edit Employee"
        subtitle="Update employee details"
        maxWidth="max-w-3xl"
      >
        <EditEmployeeClientSide
          selectedEmployee={selectedEmployee}
          onClose={() => setEditModal(false)}
        />
      </Modal>
    </div>
  );
}

export default EmployeeClientSide;