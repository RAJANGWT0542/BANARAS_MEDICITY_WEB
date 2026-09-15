import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  Clock,
  LogOut,
  RefreshCw,
  Search,
  Building2,
  Timer,
  CalendarDays,
} from 'lucide-react';
import { useKAuth } from '../../../hook/KAuthContext';
import { getEmployeeAttendanceApi } from '../../../Api/kaizen';
import NoDataFound from '../../components/NoDataFound';

const BRAND = '#042E41';

/* ---------------- Helpers ---------------- */
const formatTime = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const formatDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getInitials = (name = '') => {
  const parts = name.trim().split(' ').filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase();
};

const calcWorkingHours = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return '—';
  const diffMs = new Date(checkOut) - new Date(checkIn);
  if (diffMs <= 0) return '—';
  const totalMin = Math.floor(diffMs / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}h ${m}m`;
};

/* Status badge */
const statusStyle = (status) => {
  const key = (status || '').toLowerCase();
  if (key === 'office')
    return {
      cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
      dot: 'bg-emerald-500',
      label: 'Office',
    };
  if (key === 'wfh' || key === 'remote')
    return {
      cls: 'bg-blue-50 text-blue-700 ring-blue-600/20',
      dot: 'bg-blue-500',
      label: 'Work From Home',
    };
  if (key === 'leave')
    return {
      cls: 'bg-amber-50 text-amber-700 ring-amber-600/20',
      dot: 'bg-amber-500',
      label: 'On Leave',
    };
  if (key === 'absent')
    return {
      cls: 'bg-red-50 text-red-700 ring-red-600/20',
      dot: 'bg-red-500',
      label: 'Absent',
    };
  if (key === 'half-day')
    return {
      cls: 'bg-purple-50 text-purple-700 ring-purple-600/20',
      dot: 'bg-purple-500',
      label: 'Half Day',
    };
  return {
    cls: 'bg-gray-100 text-gray-600 ring-gray-500/20',
    dot: 'bg-gray-400',
    label: status || '—',
  };
};

/* ---------------- Summary Tile ---------------- */
function SummaryTile({ icon: Icon, label, value, tone = 'brand' }) {
  const tones = {
    brand: 'bg-[#042E41]/10 text-[#042E41]',
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    blue: 'bg-blue-50 text-blue-700',
    rose: 'bg-rose-50 text-rose-700',
  };
  return (
    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-lg ${tones[tone]}`}
      >
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-gray-400 font-semibold">
          {label}
        </p>
        <p className="text-lg font-bold text-gray-800 truncate">{value}</p>
      </div>
    </div>
  );
}

/* ---------------- Main Component ---------------- */
function AdminGetEmployeeAttendance() {
  const { todayFromDate, todayToDate } = useKAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: 'name', dir: 'asc' });

  useEffect(() => {
    fetchAttendance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayFromDate, todayToDate]);

  const fetchAttendance = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getEmployeeAttendanceApi(todayFromDate, todayToDate);
      setRecords(res?.isSuccess && Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
      setError('Failed to load attendance. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ------------- Filter ------------- */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      const matchSearch =
        !q ||
        (r.name || r.employeeName || '').toLowerCase().includes(q) ||
        (r.department || '').toLowerCase().includes(q) ||
        String(r.employeeId || '').includes(q);

      const matchStatus =
        statusFilter === 'all' ||
        (r.status || '').toLowerCase() === statusFilter.toLowerCase();

      return matchSearch && matchStatus;
    });
  }, [records, search, statusFilter]);

  /* ------------- Sort ------------- */
  const sorted = useMemo(() => {
    const arr = [...filtered];
    const { key, dir } = sortConfig;
    arr.sort((a, b) => {
      const av =
        key === 'name' ? a.name || a.employeeName || '' : a[key] ?? '';
      const bv =
        key === 'name' ? b.name || b.employeeName || '' : b[key] ?? '';
      if (typeof av === 'number' && typeof bv === 'number')
        return dir === 'asc' ? av - bv : bv - av;
      return dir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
    return arr;
  }, [filtered, sortConfig]);

  /* ------------- Summary ------------- */
  const summary = useMemo(() => {
    return records.reduce(
      (acc, r) => {
        acc.total += 1;
        const s = (r.status || '').toLowerCase();
        if (s === 'office') acc.office += 1;
        else if (s === 'wfh' || s === 'remote') acc.wfh += 1;
        else if (s === 'leave') acc.leave += 1;
        else if (s === 'absent') acc.absent += 1;
        if (r.checkOutTime) acc.checkedOut += 1;
        return acc;
      },
      { total: 0, office: 0, wfh: 0, leave: 0, absent: 0, checkedOut: 0 }
    );
  }, [records]);

  const handleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' }
    );
  };

  const SortIcon = ({ col }) => {
    if (sortConfig.key !== col)
      return <span className="opacity-30 ml-1">↕</span>;
    return <span className="ml-1">{sortConfig.dir === 'asc' ? '▲' : '▼'}</span>;
  };

  return (
    <div className="space-y-5">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2
            className="text-base font-bold flex items-center gap-2"
            style={{ color: BRAND }}
          >
            <CalendarDays className="h-4 w-4" />
            Today's Attendance
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {formatDate(todayFromDate)} · Live employee check-in / check-out
            status
          </p>
        </div>

        <button
          onClick={fetchAttendance}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-semibold transition-colors shadow-sm"
          style={{ backgroundColor: BRAND }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = '#021d29')
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = BRAND)
          }
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <SummaryTile
          icon={Users}
          label="Total Employees"
          value={summary.total}
          tone="brand"
        />
        <SummaryTile
          icon={UserCheck}
          label="In Office"
          value={summary.office}
          tone="emerald"
        />
        <SummaryTile
          icon={Clock}
          label="WFH"
          value={summary.wfh}
          tone="blue"
        />
        <SummaryTile
          icon={LogOut}
          label="Checked Out"
          value={summary.checkedOut}
          tone="amber"
        />
      </div>

      {/* FILTER BAR */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-white rounded-xl border border-gray-200 px-4 py-3 shadow-sm">
        {/* Search */}
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, department, or ID…"
            className="w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#042E41]/20 focus:border-[#042E41]/40"
          />
        </div>

        {/* Status tabs */}
        <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1 overflow-x-auto">
  {["all", "office", "wfh", "leave", "absent"].map((s) => {
    const isActive = statusFilter === s;

    return (
      <button
        key={s}
        onClick={() => setStatusFilter(s)}
        className={`shrink-0 px-3 py-1.5 text-xs pointer font-semibold rounded-md transition-all capitalize ${
          isActive
            ? "addButton text-white"
            : "text-gray-600 hover:bg-white hover:text-[#042E41]"
        }`}
      >
        {s === "wfh" ? "WFH" : s}
      </button>
    );
  })}
</div>
      </div>

      {/* TABLE */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-auto max-h-[65vh]">
          <table className="min-w-full text-sm border-separate border-spacing-0">
            <thead className="sticky top-0 z-10">
              <tr>
                {[
                  { key: 'index', label: '#', align: 'text-center', w: 60 },
                  { key: 'name', label: 'Employee', align: 'text-left', w: 240 },
                  { key: 'department', label: 'Department', align: 'text-left', w: 180 },
                  { key: 'status', label: 'Status', align: 'text-left', w: 140 },
                  { key: 'checkInTime', label: 'Check In', align: 'text-left', w: 130 },
                  { key: 'checkOutTime', label: 'Check Out', align: 'text-left', w: 130 },
                  { key: 'hours', label: 'Working Hours', align: 'text-left', w: 140 },
                  { key: 'reason', label: 'Reason', align: 'text-left', w: 220 },
                ].map((col) => (
                  <th
                    key={col.key}
                    onClick={() =>
                      col.key !== 'index' &&
                      col.key !== 'hours' &&
                      col.key !== 'reason' &&
                      handleSort(col.key)
                    }
                    style={{
                      backgroundColor: '#F4F7F9',
                      color: BRAND,
                      borderColor: '#D6DEE3',
                      width: col.w,
                    }}
                    className={`sticky top-0 z-10 px-4 py-3 text-xs uppercase tracking-wide font-bold border-b whitespace-nowrap ${col.align} ${
                      col.key !== 'index' &&
                      col.key !== 'hours' &&
                      col.key !== 'reason'
                        ? 'cursor-pointer select-none hover:bg-[#042E41]/5'
                        : ''
                    }`}
                  >
                    <div
                      className={`flex items-center ${
                        col.align === 'text-center' ? 'justify-center' : ''
                      }`}
                    >
                      {col.label}
                      {col.key !== 'index' &&
                        col.key !== 'hours' &&
                        col.key !== 'reason' && (
                          <SortIcon col={col.key} />
                        )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center text-gray-500">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Loading attendance…
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center text-red-600">
                    {error}
                  </td>
                </tr>
              ) : sorted.length === 0 ? (
                <div className="p-5 flex items-center justify-center">
                <NoDataFound/>
                </div>
              ) : (
                sorted.map((r, idx) => {
                  const st = statusStyle(r.status);
                  const workingHours = calcWorkingHours(
                    r.checkInTime,
                    r.checkOutTime
                  );
                  const isCurrentlyWorking =
                    r.checkInTime && !r.checkOutTime;

                  return (
                    <tr
                      key={r.employeeId ?? idx}
                      className="hover:bg-[#042E41]/5 transition-colors"
                    >
                      <td className="px-4 py-3 text-center text-xs text-gray-500">
                        {idx + 1}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="shrink-0 flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold"
                            style={{
                              backgroundColor: '#E6EDF1',
                              color: BRAND,
                            }}
                          >
                            {getInitials(r.name || r.employeeName)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 truncate">
                              {r.name || r.employeeName || '—'}
                            </p>
                            <p className="text-[11px] text-gray-400 font-mono">
                              ID: #{r.employeeId}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 text-gray-700">
                          <Building2 className="h-3.5 w-3.5 text-gray-400" />
                          <span className="text-[13px]">
                            {r.department || '—'}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${st.cls}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${st.dot}`}
                          />
                          {st.label}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-[13px] text-gray-700">
                        {formatTime(r.checkInTime)}
                      </td>

                      <td className="px-4 py-3 text-[13px] text-gray-700">
                        {isCurrentlyWorking ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Working…
                          </span>
                        ) : (
                          formatTime(r.checkOutTime)
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Timer className="h-3.5 w-3.5 text-gray-400" />
                          <span className="text-[13px] font-semibold text-gray-700">
                            {workingHours}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <span className="text-[12px] text-gray-500 line-clamp-1">
                          {r.reason?.trim() || '—'}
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
    </div>
  );
}

export default AdminGetEmployeeAttendance;