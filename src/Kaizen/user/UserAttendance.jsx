import React, { useEffect, useState, useMemo } from 'react';
import {
  FaUserClock,
  FaCheckCircle,
  FaTimesCircle,
  FaHourglassHalf,
  FaBuilding,
  FaFilter,
  FaSyncAlt,
  FaMapMarkerAlt,
  FaUser,
  FaInbox,
  FaChevronDown,
  FaCheck,
} from 'react-icons/fa';
import { useKAuth } from '../../../hook/KAuthContext';
import { getAttendanceApi } from '../../../Api/kaizen';
import DateRangePicker from '../../utils/DateRangePicker';

/* ---------------- CUSTOM DROPDOWN ---------------- */
function FilterDropdown({ value, options, onChange, allLabel }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);

  React.useEffect(() => {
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
        className="inline-flex items-center justify-between gap-2 min-w-[180px] rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 hover:border-[#042E41] focus:outline-none focus:ring-1 focus:ring-[#042E41]"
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
            <li>
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-4 py-3 text-sm text-left transition ${
                  !value
                    ? 'bg-gray-50 text-[#042E41] font-medium'
                    : 'text-gray-800 hover:bg-gray-50'
                }`}
              >
                <span>{allLabel}</span>
                {!value && <FaCheck className="h-4 w-4" />}
              </button>
            </li>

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
                        ? 'bg-gray-50 text-[#042E41] font-medium'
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

/* ---------------- WORK LOCATION OPTIONS ---------------- */
const WORK_LOCATION_OPTIONS = ['Office', 'Work From Home', 'Client Side'];

/* ---------------- GROUP BY OPTIONS ---------------- */
const GROUP_BY_OPTIONS = ['Employee', 'Department', 'Status', 'Location'];

function UserAttendance() {
  const { todayFromDate, todayToDate, globalSearch } = useKAuth();

  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);

  // Date range state
  const [fromDate, setFromDate] = useState(todayFromDate || '');
  const [toDate, setToDate] = useState(todayToDate || '');

  // Local filters
  const [filterWorkLocation, setFilterWorkLocation] = useState('');
  const [groupBy, setGroupBy] = useState('');

  useEffect(() => {
    if (fromDate && toDate) {
      getAttendance(fromDate, toDate);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromDate, toDate]);

  const getAttendance = async (from, to) => {
    try {
      setLoading(true);
      const response = await getAttendanceApi(from, to);
      console.log(response?.data, 'respons');
      setAttendance(response?.data || []);
    } catch (error) {
      console.log(error);
      setAttendance([]);
    } finally {
      setLoading(false);
    }
  };

  // ---------------- HELPERS ----------------
  const formatTime = (value) => {
    if (!value) return '—';
    return new Date(value).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (value) => {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const statusStyle = (status) => {
    const key = status?.trim().toLowerCase();
    if (key === 'present')
      return 'bg-green-50 text-green-700 ring-green-600/20';
    if (key === 'absent') return 'bg-red-50 text-red-700 ring-red-600/20';
    if (key === 'half day' || key === 'halfday')
      return 'bg-yellow-50 text-yellow-700 ring-yellow-600/20';
    if (key === 'leave')
      return 'bg-purple-50 text-purple-700 ring-purple-600/20';
    return 'bg-blue-50 text-blue-700 ring-blue-600/20';
  };

  // ---------------- FILTERED ----------------
  const filtered = useMemo(() => {
    const q = (globalSearch || '').trim().toLowerCase();
    return attendance.filter((item) => {
      const matchesSearch =
        !q ||
        [item.employeeName, item.department, item.reason, item.workLocation]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));

      const matchesWorkLocation =
        !filterWorkLocation ||
        item.workLocation?.trim().toLowerCase() ===
          filterWorkLocation.trim().toLowerCase();

      return matchesSearch && matchesWorkLocation;
    });
  }, [attendance, globalSearch, filterWorkLocation]);

  // ---------------- GROUPED ----------------
  const groupedData = useMemo(() => {
    if (!groupBy) return null;

    const keyMap = {
      Employee: 'employeeName',
      Department: 'department',
      Status: 'status',
      Location: 'workLocation',
    };

    const key = keyMap[groupBy];
    const groups = {};

    filtered.forEach((item) => {
      const groupKey = item[key]?.trim() || 'Unknown';
      if (!groups[groupKey]) groups[groupKey] = [];
      groups[groupKey].push(item);
    });

    return groups;
  }, [filtered, groupBy]);

  // ---------------- STATS ----------------
  const presentCount = filtered.filter(
    (a) => a.status?.trim().toLowerCase() === 'present'
  ).length;
  const absentCount = filtered.filter(
    (a) => a.status?.trim().toLowerCase() === 'absent'
  ).length;
  const pendingCount = filtered.filter((a) => !a.checkOutTime).length;

  const stats = [
    {
      label: 'Total Records',
      value: filtered.length,
      icon: <FaUserClock className="h-5 w-5 text-white" />,
      iconBg: 'bg-gradient-to-br from-[#042E41] to-[#679FB9]',
    },
    {
      label: 'Present',
      value: presentCount,
      icon: <FaCheckCircle className="h-5 w-5 text-white" />,
      iconBg: 'bg-gradient-to-br from-emerald-400 to-green-600',
    },
    {
      label: 'Absent',
      value: absentCount,
      icon: <FaTimesCircle className="h-5 w-5 text-white" />,
      iconBg: 'bg-gradient-to-br from-rose-400 to-red-600',
    },
    {
      label: 'Still Checked In',
      value: pendingCount,
      icon: <FaHourglassHalf className="h-5 w-5 text-white" />,
      iconBg: 'bg-gradient-to-br from-amber-400 to-orange-500',
    },
  ];

  const hasActiveFilters =
    filterWorkLocation ||
    groupBy ||
    fromDate !== todayFromDate ||
    toDate !== todayToDate;

  const clearFilters = () => {
    setFilterWorkLocation('');
    setGroupBy('');
    setFromDate(todayFromDate || '');
    setToDate(todayToDate || '');
  };

  // ---------------- ROW RENDERER ----------------
  const renderRow = (item, idx) => (
    <tr key={idx} className="hover:bg-gray-50 transition">
      {/* Employee */}
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#042E41] to-[#679FB9] text-white text-xs font-semibold">
            {item.employeeName ? (
              item.employeeName
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()
            ) : (
              <FaUser className="h-3.5 w-3.5" />
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">
              {item.employeeName || '—'}
            </p>
            <p className="text-xs text-gray-500">
              ID: {item.employeeId || '—'}
            </p>
          </div>
        </div>
      </td>

      {/* Department */}
      <td className="px-6 py-4 text-sm text-gray-700">
        <span className="inline-flex items-center gap-1.5">
          <FaBuilding className="h-3 w-3 text-gray-400" />
          {item.department || '—'}
        </span>
      </td>

      {/* Work Location */}
      <td className="px-6 py-4 text-sm text-gray-700">
        <span className="inline-flex items-center gap-1.5 capitalize">
          <FaMapMarkerAlt className="h-3 w-3 text-gray-400" />
          {item.workLocation || '—'}
        </span>
      </td>

      {/* Date */}
      <td className="px-6 py-4 text-sm text-gray-700">
        {formatDate(item.checkInTime)}
      </td>

      {/* Check In */}
      <td className="px-6 py-4 text-sm text-gray-700">
        {formatTime(item.checkInTime)}
      </td>

      {/* Check Out */}
      <td className="px-6 py-4 text-sm text-gray-700">
        {formatTime(item.checkOutTime)}
      </td>

      {/* Status */}
      <td className="px-6 py-4">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyle(
            item.status
          )}`}
        >
          {item.status?.trim() || 'Unknown'}
        </span>
      </td>

      {/* Reason */}
      <td className="px-6 py-4 text-sm text-gray-700 max-w-xs truncate">
        {item.reason?.trim() || '—'}
      </td>
    </tr>
  );

  return (
    <div className="w-full space-y-6">
      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex items-center gap-4 rounded-2xl bg-white border border-gray-100 shadow-sm px-5 py-4 hover:shadow-md transition"
          >
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconBg}`}
            >
              {stat.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">{stat.label}</p>
              <p className="text-xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Attendance</h2>
          <p className="text-sm text-gray-500">
            Track employee attendance records within a date range.
          </p>
        </div>

        <button
          onClick={() => getAttendance(fromDate, toDate)}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <FaSyncAlt className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* FILTERS */}
      <div className="rounded-2xl bg-white border border-gray-100 shadow-sm px-4 py-3 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
            <FaFilter className="h-3.5 w-3.5" />
            Filters
          </div>

          {/* DATE RANGE PICKER */}
          <DateRangePicker
            fromDate={fromDate}
            toDate={toDate}
            onDateChange={(from, to) => {
              setFromDate(from);
              setToDate(to);
            }}
          />

          {/* WORK LOCATION */}
          <FilterDropdown
            value={filterWorkLocation}
            options={WORK_LOCATION_OPTIONS}
            onChange={setFilterWorkLocation}
            allLabel="All Locations"
          />

          {/* GROUP BY */}
          <FilterDropdown
            value={groupBy}
            options={GROUP_BY_OPTIONS}
            onChange={setGroupBy}
            allLabel="Group By: None"
          />

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-gray-600 hover:text-gray-900 underline"
            >
              Clear
            </button>
          )}
        </div>

        <div className="text-xs text-gray-500">
          Showing {filtered.length} of {attendance.length} records
          {groupBy && ` • Grouped by ${groupBy}`}
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden bg-white border border-gray-200 rounded-2xl shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {[
                  'Employee',
                  'Department',
                  'Work Location',
                  'Date',
                  'Check In',
                  'Check Out',
                  'Status',
                  'Reason',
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
                    Loading attendance…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-14 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
                        <FaInbox className="h-6 w-6 text-gray-400" />
                      </div>
                      <p className="text-sm font-medium text-gray-700">
                        No attendance records found
                      </p>
                      <p className="text-xs text-gray-500">
                        Try adjusting the date range or filters.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : groupedData ? (
                Object.entries(groupedData).map(([groupName, rows]) => (
                  <React.Fragment key={groupName}>
                    <tr className="bg-gray-100/70">
                      <td
                        colSpan={8}
                        className="px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-gray-600"
                      >
                        {groupName}{' '}
                        <span className="ml-2 text-gray-400 font-normal normal-case">
                          ({rows.length})
                        </span>
                      </td>
                    </tr>
                    {rows.map((item, idx) => renderRow(item, idx))}
                  </React.Fragment>
                ))
              ) : (
                filtered.map((item, idx) => renderRow(item, idx))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default UserAttendance;