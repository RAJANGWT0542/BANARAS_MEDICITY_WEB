import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  RefreshCw,
  Mail,
  Phone,
  MapPin,
  User,
  TrendingUp,
  Clock,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  X,
  Plus,
} from 'lucide-react';
import { getAllClientForAdminApi } from '../../../Api/kaizen';
import { useKAuth } from '../../../hook/KAuthContext';
import Modal from '../../components/Modal';
import AddClient from './AddClient';

const BRAND = '#042E41';
const DEBUG_STATS = true; // ← set to false to disable console logs

/* ---------------- Stat Filter Config ---------------- */
const STAT_FILTERS = {
  all: { label: 'All Clients', color: '#c3e1fa' },
  active: { label: 'Active Clients', color: '#a3d6a6' },
  inactive: { label: 'Inactive Clients', color: '#f5c1c7' },
  new: { label: 'New This Month', color: '#eaebb0' },
};

/* ---------------- Helpers ---------------- */
const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase();
};

const truncate = (str, n = 40) =>
  !str ? '—' : str.length > n ? str.slice(0, n) + '…' : str;

const ownerColor = (owner = '') => {
  const palette = [
    { bg: '#E6EDF1', fg: '#042E41' },
    { bg: '#E8F0FE', fg: '#1A4D80' },
    { bg: '#E6F4EC', fg: '#1E7A4A' },
    { bg: '#FEF3E2', fg: '#8A5A00' },
    { bg: '#F3E8FF', fg: '#5B21B6' },
  ];
  const idx =
    String(owner)
      .split('')
      .reduce((a, c) => a + c.charCodeAt(0), 0) % palette.length;
  return palette[idx];
};

/* ---------------- Stat Card (clickable) ---------------- */
function StatCard({
  icon: Icon,
  value,
  label,
  color,
  trailing = null,
  onClick,
  active = false,
  title,
}) {
  // Convert hex to rgba for a soft 10% background tint
  const tint = (hex, alpha = 0.12) => {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const isClickable = typeof onClick === 'function';
  const Comp = isClickable ? 'button' : 'div';

  return (
    <Comp
      {...(isClickable
        ? {
            type: 'button',
            onClick,
            title: title || `Filter: ${label}`,
            'aria-pressed': active,
          }
        : {})}
      className={[
        'flex w-full items-center gap-4 rounded-2xl bg-white px-5 py-5 text-left transition-all duration-150',
        isClickable
          ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#042E41]/40'
          : '',
        active ? 'shadow-md' : 'shadow-sm',
      ].join(' ')}
      style={
        active
          ? {
              boxShadow: `0 0 0 2px ${color}, 0 6px 16px rgba(4,46,65,0.08)`,
            }
          : undefined
      }
    >
      <div
        className="shrink-0 flex h-10 w-10 rounded-full items-center justify-center"
        style={{
          backgroundColor: tint(color, 0.14),
          color: color,
        }}
      >
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-md font-extrabold leading-none text-gray-900">
          {value}
        </p>
        <p className="text-xs text-gray-500 font-medium mt-1">{label}</p>
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </Comp>
  );
}

/* ---------------- NEW Badge Stat Card (clickable) ---------------- */
function NewBadgeStatCard({
  value,
  label = 'New This Month',
  onClick,
  active = false,
}) {
  const isClickable = typeof onClick === 'function';
  const Comp = isClickable ? 'button' : 'div';

  return (
    <Comp
      {...(isClickable
        ? {
            type: 'button',
            onClick,
            title: `Filter: ${label}`,
            'aria-pressed': active,
          }
        : {})}
      className={[
        'flex w-full items-center gap-4 rounded-2xl bg-white px-5 py-5 text-left transition-all duration-150',
        isClickable
          ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#042E41]/40'
          : '',
        active ? 'shadow-md' : 'shadow-sm',
      ].join(' ')}
      style={
        active
          ? {
              boxShadow: `0 0 0 2px ${BRAND}, 0 6px 16px rgba(4,46,65,0.08)`,
            }
          : undefined
      }
    >
      <div
        className="shrink-0 flex h-10 w-10 rounded-full items-center justify-center"
        style={{ backgroundColor: '#042E41' }}
      >
        <span className="text-[10px] font-extrabold tracking-wider px-1.5 py-0.5 rounded text-[#dfd8d1]">
          N
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-md font-extrabold leading-none text-gray-900">
          {value}
        </p>
        <p className="text-sm text-gray-500 font-medium mt-1">{label}</p>
      </div>
      <div className="shrink-0">
        <Clock className="h-8 w-8 text-gray-200" strokeWidth={2} />
      </div>
    </Comp>
  );
}

/* ---------------- Sort Icon ---------------- */
function SortIcon({ active, dir }) {
  if (!active)
    return <ChevronsUpDown className="h-3 w-3 text-gray-400 opacity-60" />;
  return dir === 'asc' ? (
    <ChevronUp className="h-3 w-3 text-[#042E41]" />
  ) : (
    <ChevronDown className="h-3 w-3 text-[#042E41]" />
  );
}

/* ---------------- Main Component ---------------- */
function AdminClient() {
  const { globalSearch,refreshKey,setSearchFields } = useKAuth();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'name', dir: 'asc' });
  const [statFilter, setStatFilter] = useState('all'); // 'all' | 'active' | 'inactive' | 'new'
  const [newClientModal,setNewClientModal] = useState(false)


   useEffect(() => {
    setSearchFields(["client name", "email", "GST", "contact","address"]);
  
    return () => {
      setSearchFields([]);
    };
  }, [setSearchFields]);

  useEffect(() => {
    handleGetAllClient();
  }, [refreshKey]);

  const handleGetAllClient = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getAllClientForAdminApi();
      const data =
        response?.isSuccess && Array.isArray(response.data)
          ? response.data
          : [];
      setClients(data);

      // ---------- DEBUG ----------
      if (DEBUG_STATS && data.length) {
        const now = new Date();
        console.log(
          '%c=== NEW THIS MONTH DEBUG ===',
          'color:#042E41;font-weight:bold;'
        );
        console.log('Today:', now.toDateString());
        console.log(
          'Current month/year:',
          now.getMonth() + 1,
          '/',
          now.getFullYear()
        );

        const thisMonthClients = data.filter((c) => {
          if (!c.createdAt) return false;
          const d = new Date(c.createdAt);
          if (Number.isNaN(d.getTime())) return false;
          return (
            d.getMonth() === now.getMonth() &&
            d.getFullYear() === now.getFullYear()
          );
        });

        console.log('Count:', thisMonthClients.length);
        console.log(
          'Matches:',
          thisMonthClients.map((c) => ({
            id: c.id,
            name: c.name,
            createdAt: c.createdAt,
          }))
        );

        // Show distribution by month for reference
        const dist = {};
        data.forEach((c) => {
          if (!c.createdAt) return;
          const d = new Date(c.createdAt);
          if (Number.isNaN(d.getTime())) return;
          const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
            2,
            '0'
          )}`;
          dist[key] = (dist[key] || 0) + 1;
        });
        console.log('Clients by month:', dist);
      }
      // ---------- /DEBUG ----------
    } catch (err) {
      console.log('error', err);
      setError('Failed to load clients. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ------------- Global Search Filter ------------- */
  const filtered = useMemo(() => {
    const q = (globalSearch || '').trim().toLowerCase();
    if (!q) return clients;
    return clients.filter((c) => {
      const fields = [
        c.name,
        c.owner,
        c.email,
        c.gstinNumber,
        c.mobile,
        c.phone,
        c.state,
        c.district,
      ]
        .filter(Boolean)
        .map((v) => String(v).toLowerCase());
      return fields.some((f) => f.includes(q));
    });
  }, [clients, globalSearch]);

  /* ------------- Stats (computed from search-filtered list, NOT from stat filter) ------------- */
  const stats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let active = 0;
    let inactive = 0;
    let thisMonth = 0;

    filtered.forEach((c) => {
      // Active / Inactive — supports 1, "1", true / 0, "0", false
      if (Number(c.isActive) === 1) active += 1;
      else inactive += 1;

      // New This Month — real count from createdAt
      if (!c.createdAt) return;
      const d = new Date(c.createdAt);
      if (Number.isNaN(d.getTime())) return;

      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        thisMonth += 1;
      }
    });

    return {
      total: filtered.length,
      active,
      inactive,
      thisMonth,
    };
  }, [filtered]);

  /* ------------- Apply the selected STAT CARD filter ------------- */
  const statFiltered = useMemo(() => {
    if (statFilter === 'all') return filtered;

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return filtered.filter((c) => {
      if (statFilter === 'active') return Number(c.isActive) === 1;

      if (statFilter === 'inactive') return Number(c.isActive) !== 1;

      if (statFilter === 'new') {
        if (!c.createdAt) return false;
        const d = new Date(c.createdAt);
        if (Number.isNaN(d.getTime())) return false;
        return (
          d.getMonth() === currentMonth && d.getFullYear() === currentYear
        );
      }

      return true;
    });
  }, [filtered, statFilter]);

  /* ------------- Sort ------------- */
  const sorted = useMemo(() => {
    const arr = [...statFiltered];
    const { key, dir } = sortConfig;
    arr.sort((a, b) => {
      const av = a[key] ?? '';
      const bv = b[key] ?? '';
      return dir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
    return arr;
  }, [statFiltered, sortConfig]);

  const handleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' }
    );
  };

  /* Toggle: clicking the same card again resets to "All" */
  const handleStatClick = (key) => {
    setStatFilter((prev) => (prev === key ? 'all' : key));
  };

  const activeFilterMeta = STAT_FILTERS[statFilter] || STAT_FILTERS.all;
  const isFiltered = statFilter !== 'all';

  const columns = [
    { key: 'index', label: '#', align: 'center', sortable: false, w: 'w-[60px]' },
    { key: 'name', label: 'Client', align: 'left', sortable: true, w: 'w-[280px]' },
    { key: 'owner', label: 'Owner', align: 'left', sortable: true, w: 'w-[140px]' },
    { key: 'email', label: 'Email', align: 'left', sortable: true, w: 'w-[260px]' },
    { key: 'gstinNumber', label: 'GSTIN', align: 'left', sortable: true, w: 'w-[180px]' },
    { key: 'mobile', label: 'Contact', align: 'left', sortable: false, w: 'w-[180px]' },
    { key: 'state', label: 'Location', align: 'left', sortable: true, w: 'w-[220px]' },
  ];

  return (
    <div className="space-y-5">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2
            className="text-base font-bold flex items-center gap-2"
            style={{ color: BRAND }}
          >
            <Users className="h-4 w-4" />
            All Clients
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Browse and manage every client registered in the system.
            {globalSearch && (
              <>
                {' '}
                · filtered by "<b>{globalSearch}</b>"
              </>
            )}
          </p>
        </div>

        <div className='flex flex-row justify-center items-center gap-2'>
            <button
          onClick={handleGetAllClient}
          className="inline-flex items-center gap-2 addButton px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>

        <button
          onClick={()=>setNewClientModal(true)}
          className="inline-flex items-center addButton gap-2 px-4 py-2 rounded-lg text-white text-sm font-semibold transition-colors"
         
        >
          <Plus className="h-3.5 w-3.5" />
           New Client
        </button>
        </div>
      </div>

      {/* STATS — CLICKABLE FILTERS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          value={stats.total}
          label="Total Clients"
          color={STAT_FILTERS.all.color}
          active={statFilter === 'all'}
          onClick={() => setStatFilter('all')}
          title="Show all clients"
          trailing={
            <TrendingUp className="h-7 w-7 text-gray-300" strokeWidth={2.5} />
          }
        />
        <StatCard
          icon={UserCheck}
          value={stats.active}
          label="Active Clients"
          color={STAT_FILTERS.active.color}
          active={statFilter === 'active'}
          onClick={() => handleStatClick('active')}
        />
        <StatCard
          icon={UserX}
          value={stats.inactive}
          label="Inactive Clients"
          color={STAT_FILTERS.inactive.color}
          active={statFilter === 'inactive'}
          onClick={() => handleStatClick('inactive')}
        />
        <NewBadgeStatCard
          value={stats.thisMonth}
          active={statFilter === 'new'}
          onClick={() => handleStatClick('new')}
        />
      </div>

      {/* ACTIVE FILTER CHIP */}
      {isFiltered && (
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-2 rounded-full pl-3 pr-2 py-1 text-[11px] font-bold uppercase tracking-wide"
            style={{
              backgroundColor: `${activeFilterMeta.color}1A`,
              color: activeFilterMeta.color,
            }}
          >
            Filtered: {activeFilterMeta.label}
            <button
              type="button"
              onClick={() => setStatFilter('all')}
              className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full hover:bg-black/10 transition-colors"
              title="Clear filter"
              aria-label="Clear filter"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
          <span className="text-[11px] text-gray-500">
            {sorted.length} record{sorted.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {/* TABLE */}
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-auto max-h-[65vh]">
          <table className="min-w-full text-sm border-separate border-spacing-0">
            <colgroup>
              {columns.map((c) => (
                <col key={c.key} className={c.w} />
              ))}
            </colgroup>

            <thead className="sticky top-0 z-10">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    onClick={() => col.sortable && handleSort(col.key)}
                    className={`sticky top-0 z-10 px-4 py-3 text-xs uppercase tracking-wide font-bold border-b whitespace-nowrap ${
                      col.align === 'center' ? 'text-center' : 'text-left'
                    } ${
                      col.sortable
                        ? 'cursor-pointer select-none hover:bg-[#042E41]/5'
                        : ''
                    }`}
                    style={{
                      backgroundColor: '#F4F7F9',
                      color: BRAND,
                      borderColor: '#D6DEE3',
                    }}
                  >
                    <div
                      className={`inline-flex items-center gap-1.5 ${
                        col.align === 'center' ? 'justify-center w-full' : ''
                      }`}
                    >
                      {col.label}
                      {col.sortable && (
                        <SortIcon
                          active={sortConfig.key === col.key}
                          dir={sortConfig.dir}
                        />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-4 py-16 text-center text-gray-500"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Loading clients…
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-4 py-16 text-center text-red-600"
                  >
                    {error}
                  </td>
                </tr>
              ) : sorted.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-4 py-16 text-center text-gray-500"
                  >
                    {isFiltered ? (
                      <div className="flex flex-col items-center gap-3">
                        <span>
                          No <b>{activeFilterMeta.label.toLowerCase()}</b> found.
                        </span>
                        <button
                          type="button"
                          onClick={() => setStatFilter('all')}
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                          style={{ backgroundColor: BRAND }}
                        >
                          <X className="h-3 w-3" />
                          Clear filter
                        </button>
                      </div>
                    ) : (
                      'No clients found.'
                    )}
                  </td>
                </tr>
              ) : (
                sorted.map((c, idx) => {
                  const color = ownerColor(c.owner);
                  return (
                    <tr
                      key={c.id ?? idx}
                      className="hover:bg-[#042E41]/5 transition-colors"
                    >
                      <td className="px-4 py-3 text-center text-xs text-gray-500">
                        {idx + 1}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="shrink-0 flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold"
                            style={{
                              backgroundColor: color.bg,
                              color: color.fg,
                            }}
                          >
                            {getInitials(c.name)}
                          </div>
                          <div className="min-w-0">
                            <p
                              className="font-semibold text-gray-900 truncate"
                              title={c.name}
                            >
                              {c.name || '—'}
                            </p>
                            {/* {c.id && (
                              <p className="text-[11px] text-gray-400 font-mono">
                                ID: #{c.id}
                              </p>
                            )} */}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        {c.owner ? (
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                            style={{ backgroundColor: '#E6EDF1', color: BRAND }}
                          >
                            <User className="h-3 w-3" />
                            {c.owner}
                          </span>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {c.email ? (
                          <a
                            href={`mailto:${c.email}`}
                            className="inline-flex items-center gap-1.5 text-[13px] hover:underline truncate max-w-[240px]"
                            style={{ color: BRAND }}
                            title={c.email}
                          >
                            <Mail className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                            <span className="truncate">{c.email}</span>
                          </a>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {c.gstinNumber ? (
                          <span className="font-mono text-xs text-gray-700 px-2 py-0.5 rounded bg-gray-100">
                            {c.gstinNumber}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-xs">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {c.mobile || c.phone ? (
                          <a
                            href={`tel:${c.mobile || c.phone}`}
                            className="inline-flex items-center gap-1.5 text-[13px] hover:underline"
                            style={{ color: BRAND }}
                          >
                            <Phone className="h-3.5 w-3.5 text-emerald-600" />
                            {c.mobile || c.phone}
                          </a>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {c.state || c.district ? (
                          <div className="flex items-start gap-1.5 min-w-0">
                            <MapPin className="h-3.5 w-3.5 text-gray-400 shrink-0 mt-0.5" />
                            <span
                              className="text-[13px] text-gray-700 truncate max-w-[200px]"
                              title={`${c.district || ''}, ${c.state || ''}`}
                            >
                              {truncate(
                                `${c.district || ''}${
                                  c.district && c.state ? ', ' : ''
                                }${c.state || ''}`,
                                40
                              )}
                            </span>
                          </div>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {!loading && sorted.length > 0 && (
        <p className="text-xs text-gray-500 text-center">
          Showing <b>{sorted.length}</b> client
          {sorted.length !== 1 ? 's' : ''}
          {isFiltered && (
            <>
              {' '}
              · <b>{activeFilterMeta.label}</b>
            </>
          )}
          {globalSearch && (
            <>
              {' '}
              matching "<b>{globalSearch}</b>"
            </>
          )}
        </p>
      )}

      <Modal
      isOpen={newClientModal}
      onClose={()=>setNewClientModal(false)}
      title="Add New Client"
      
      >
        <AddClient onClose={()=>setNewClientModal(false)}/>
      </Modal>
    </div>
  );
}

export default AdminClient;