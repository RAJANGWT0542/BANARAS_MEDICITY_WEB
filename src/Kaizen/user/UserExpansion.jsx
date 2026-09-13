import React, { useEffect, useState, useMemo, useRef } from 'react';
import { getExpensionsApi } from '../../../Api/kaizen';
import Modal from '../../components/Modal';
import AddExpense from './AddExpense';
import { useKAuth } from '../../../hook/KAuthContext';
import {
  FaWallet,
  FaClock,
  FaCheckCircle,
  FaPlus,
  FaBoxOpen,
  FaFilter,
  FaTimes,
  FaCheck,
  FaChevronDown,
} from 'react-icons/fa';

/* ---------------- PAYOUT FILTER OPTIONS ---------------- */
const PAYOUT_STATUS_OPTIONS = ['Pending', 'Approved', 'Rejected', 'Paid'];

/* ---------------- CUSTOM DROPDOWN ---------------- */
function FilterDropdown({ value, options, onChange, allLabel }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayLabel = value || allLabel;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="inline-flex items-center justify-between gap-2 min-w-[170px] rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 hover:border-[#042E41] focus:outline-none focus:ring-1 focus:ring-[#042E41]"
      >
        <span className="truncate">{displayLabel}</span>
        <FaChevronDown
          className={`h-3 w-3 text-gray-400 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute z-30 mt-1 w-full min-w-[220px] rounded-lg border border-gray-200 bg-white shadow-xl overflow-hidden">
          <ul className="max-h-72 overflow-y-auto">
            {/* ALL OPTION */}
            <li>
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-4 py-3 text-sm text-left transition ${
                  !value
                    ? 'bg-gray-50 textColor font-medium'
                    : 'text-gray-800 hover:bg-gray-50'
                }`}
              >
                <span>{allLabel}</span>
                {!value && <FaCheck className="h-4 w-4" />}
              </button>
            </li>

            {/* OPTIONS */}
            {options.map((opt) => {
              const isActive = value === opt;
              return (
                <li key={opt} className="border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between px-4 py-3 text-sm text-left transition ${
                      isActive
                        ? 'bg-gray-50 text-indigo-600 font-medium'
                        : 'text-gray-800 hover:bg-gray-50'
                    }`}
                  >
                    <span>{opt}</span>
                    {isActive && <FaCheck className="h-4 w-4" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function UserExpansion() {
  const { refreshKey, globalSearch } = useKAuth();
  const [expensions, setExpensions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Local filters
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    getExpensions();
  }, [refreshKey]);

  const getExpensions = async () => {
    try {
      setLoading(true);
      const response = await getExpensionsApi();
      console.log('response====', response);
      setExpensions(response?.data ?? []);
    } catch (err) {
      console.error('Failed to fetch expansions:', err);
      setExpensions([]);
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => setIsAddOpen(true);
  const closeAddModal = () => setIsAddOpen(false);

  const formatDate = (value) => {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatPrice = (value) => {
    if (value === null || value === undefined) return '—';
    return `₹${Number(value).toFixed(2)}`;
  };

  // ---------------- PAYOUT / STATUS COLOR ----------------
  const payoutColor = (label) => {
    const key = label?.toLowerCase();
    if (key === 'paid')
      return 'bg-green-50 text-green-700 ring-green-600/20';
    if (key === 'approved')
      return 'bg-blue-50 text-blue-700 ring-blue-600/20';
    if (key === 'rejected')
      return 'bg-red-50 text-red-700 ring-red-600/20';
    return 'bg-yellow-50 text-yellow-700 ring-yellow-600/20';
  };

  const getPayoutStatus = (item) => {
    if (Number(item.isPayoutDone) === 1) {
      return { label: 'Paid', className: payoutColor('Paid') };
    }
    return { label: 'Pending', className: payoutColor('Pending') };
  };

  // ---------------- UNIQUE FILTER OPTIONS ----------------
  const categoryList = useMemo(() => {
    const set = new Set();
    expensions.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return Array.from(set).sort();
  }, [expensions]);

  // ---------------- FILTERED DATA ----------------
  const filteredExpensions = useMemo(() => {
    const search = (globalSearch || '').trim().toLowerCase();

    return expensions.filter((item) => {
      const matchesSearch =
        !search ||
        [
          item.name,
          item.category,
          item.subCategory,
          item.currentHolder,
          item.status,
          item.description,
          item.remark,
        ]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(search));

      const matchesCategory =
        !filterCategory || item.category === filterCategory;

      // Status filter now matches payout status (Pending / Approved / Rejected / Paid)
      const payout = getPayoutStatus(item).label;
      const matchesStatus =
        !filterStatus ||
        payout.toLowerCase() === filterStatus.toLowerCase();

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [expensions, globalSearch, filterCategory, filterStatus]);

  // ---------------- STATS ----------------
  const totalExpense = filteredExpensions.reduce(
    (sum, item) => sum + (Number(item.price) || 0),
    0
  );

  const pendingCount = filteredExpensions.filter(
    (item) => getPayoutStatus(item).label === 'Pending'
  ).length;

  const paidCount = filteredExpensions.filter(
    (item) => getPayoutStatus(item).label === 'Paid'
  ).length;

  const stats = [
    {
      label: 'Total Expenses',
      value: formatPrice(totalExpense),
      icon: <FaWallet className="h-6 w-6 text-white" />,
      iconBg: 'bg-gradient-to-br from-[#042E41] to-[#679FB9]',
    },
    {
      label: 'Pending',
      value: pendingCount,
      icon: <FaClock className="h-6 w-6 text-gray-400" />,
      iconBg: 'bg-gray-100',
    },
    {
      label: 'Paid',
      value: paidCount,
      icon: <FaCheckCircle className="h-6 w-6 text-white" />,
      iconBg: 'bg-gradient-to-br from-cyan-400 to-sky-500',
    },
  ];

  const hasActiveFilters = filterCategory || filterStatus;

  const clearFilters = () => {
    setFilterCategory('');
    setFilterStatus('');
  };

  return (
    <div className="w-full space-y-6">
      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex items-center gap-4 rounded-2xl bg-white border border-gray-100 shadow-sm px-5 py-4 hover:shadow-md transition"
          >
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.iconBg}`}
            >
              {stat.icon}
            </div>

            <div>
              <p className="text-sm font-medium text-gray-700">
                {stat.label}
              </p>
              <p className="text-xl font-bold text-gray-900">
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Expansions
          </h2>
          <p className="text-sm text-gray-500">
            Manage user expansions and their status.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 addButton px-4 py-2"
        >
          <FaPlus className="h-4 w-4" />
          Add Expansion
        </button>
      </div>

      {/* FILTERS */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl bg-white border border-gray-100 shadow-sm px-4 py-3">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
          <FaFilter className="h-3.5 w-3.5" />
          Filters
        </div>

        {/* Category Dropdown */}
        <FilterDropdown
          value={filterCategory}
          options={categoryList}
          onChange={setFilterCategory}
          allLabel="All Categories"
        />

        {/* Payout / Status Dropdown */}
        <FilterDropdown
          value={filterStatus}
          options={PAYOUT_STATUS_OPTIONS}
          onChange={setFilterStatus}
          allLabel="All"
        />

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50"
          >
            <FaTimes className="h-3 w-3" />
            Clear
          </button>
        )}

        <span className="ml-auto text-xs text-gray-500">
          Showing {filteredExpensions.length} of {expensions.length}
        </span>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden bg-white border border-gray-200 rounded-2xl shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {[
                  'Name',
                  'Category',
                  'Sub Category',
                  'Price',
                  'Expansion Date',
                  'Current Holder',
                  'Status',
                  'Payout',
                ].map((head) => (
                  <th
                    key={head}
                    className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 bg-white">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-10 text-center text-sm text-gray-500"
                  >
                    Loading expansions…
                  </td>
                </tr>
              ) : filteredExpensions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-14 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
                        <FaBoxOpen className="h-6 w-6 text-gray-400" />
                      </div>
                      <p className="text-sm font-medium text-gray-700">
                        No expansions found
                      </p>
                      <p className="text-xs text-gray-500">
                        {hasActiveFilters || globalSearch
                          ? 'Try adjusting your filters or search.'
                          : 'Click "Add Expansion" to create your first one.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredExpensions.map((item) => {
                  const payout = getPayoutStatus(item);
                  return (
                    <tr key={item.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {item.name || '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {item.category || '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {item.subCategory || '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {formatPrice(item.price)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {formatDate(item.expensionDate)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {item.currentHolder || '—'}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${payout.className}`}
                        >
                          {item.status?.trim() || 'Unknown'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${payout.className}`}
                        >
                          {payout.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD MODAL */}
      <Modal
        isOpen={isAddOpen}
        onClose={closeAddModal}
        title="Add Expansion"
      >
        <AddExpense onClose={closeAddModal} />
      </Modal>
    </div>
  );
}

export default UserExpansion;