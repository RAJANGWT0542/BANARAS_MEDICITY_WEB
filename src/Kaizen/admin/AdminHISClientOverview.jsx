import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Briefcase,
  Wallet,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  Search,
} from 'lucide-react';
import { getClientOverviewApi } from '../../../Api/kaizen';
import { Link } from 'react-router-dom';

const BRAND = '#042E41';
const CLIENT_TYPES = ['ALL', 'HIS', 'LIS', 'RIS'];

/* ---------- Helpers ---------- */
const formatCurrency = (value) => {
  if (value == null) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
};

const formatRelative = (isoString) => {
  if (!isoString) return '—';
  const d = new Date(isoString);
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const statusStyle = (status) => {
  const key = (status || '').toLowerCase();
  if (key === 'active')
    return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20';
  if (key === 'inactive')
    return 'bg-gray-100 text-gray-600 ring-gray-500/20';
  if (key === 'pending')
    return 'bg-amber-50 text-amber-700 ring-amber-600/20';
  return 'bg-slate-100 text-slate-600 ring-slate-500/20';
};

const typeStyle = (type) => {
  const key = (type || '').toUpperCase();
  if (key === 'HIS') return 'bg-[#042E41]/10 text-[#042E41] ring-[#042E41]/20';
  if (key === 'LIS') return 'bg-[#0A5474]/10 text-[#0A5474] ring-[#0A5474]/20';
  if (key === 'RIS') return 'bg-[#679FB9]/15 text-[#042E41] ring-[#679FB9]/30';
  return 'bg-gray-100 text-gray-600 ring-gray-500/20';
};

function AdminClientOverview() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeType, setActiveType] = useState('ALL');

  useEffect(() => {
    getClientOverview();
  }, []);

  const getClientOverview = async () => {
    try {
      setLoading(true);
      const response = await getClientOverviewApi();
      setClients(response?.data || []);
    } catch (error) {
      console.log('client overview error', error);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Group by type ---------- */
  const grouped = useMemo(() => {
    const groups = { ALL: [...clients], HIS: [], LIS: [], RIS: [] };
    clients.forEach((c) => {
      const key = (c.type || '').toUpperCase();
      if (groups[key]) groups[key].push(c);
    });
    return groups;
  }, [clients]);

  /* ---------- Search within active tab ---------- */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base = grouped[activeType] || [];
    if (!q) return base;
    return base.filter((c) => (c.name || '').toLowerCase().includes(q));
  }, [grouped, activeType, search]);

  /* ---------- Summary for active tab ---------- */
  const summary = useMemo(() => {
    return filtered.reduce(
      (acc, c) => {
        acc.totalCases += Number(c.cases) || 0;
        acc.totalPurchase += Number(c.totalPurchase) || 0;
        acc.totalCollected += Number(c.totalCollected) || 0;
        acc.totalPending += Number(c.pendingAmount) || 0;
        return acc;
      },
      { totalCases: 0, totalPurchase: 0, totalCollected: 0, totalPending: 0 }
    );
  }, [filtered]);

  /* ---------- Whether to show "View All" ---------- */
  const showViewAll = activeType !== 'ALL';

  return (
    <div className="space-y-5">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-md font-semibold text-[#042E41]">
            Client Overview
          </h2>
          <p className="text-xs text-gray-500">
            Overview of all clients, cases, and financials.
          </p>
        </div>

        {showViewAll && (
  <Link
    to='/kaizen/admin-his-client'
    state={{
      type: activeType.toLowerCase(),
    }}
    className="text-sm font-medium text-[#042E41] hover:underline"
  >
    View All {activeType} →
  </Link>
)}
      </div>

      {/* TABS */}
      <div className="flex items-center gap-2 border-b border-gray-200 overflow-x-auto pb-2">
        {CLIENT_TYPES.map((t) => {
          const count = grouped[t]?.length || 0;
          const isActive = activeType === t;
          return (
            <button
              key={t}
              onClick={() => setActiveType(t)}
              className={`relative shrink-0 px-4 py-2 text-sm font-semibold rounded-xl border transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#042E41] text-white border-[#042E41] shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:text-[#042E41] hover:border-[#042E41]/40 hover:bg-[#042E41]/5'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {t === 'ALL' ? 'All Clients' : t}
                <span
                  className={`inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {count}
                </span>
              </span>
            </button>
          );
        })}

        {/* Search — right aligned */}
        <div className="ml-auto pl-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search…"
              className="w-48 sm:w-64 rounded-lg border border-gray-200 bg-white pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#042E41]/20 focus:border-[#042E41]/40"
            />
          </div>
        </div>
      </div>

      {/* SUMMARY STRIP */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <SummaryTile
          icon={<Briefcase className="h-4 w-4" />}
          label="Total Cases"
          value={summary.totalCases.toLocaleString('en-IN')}
          tone="teal"
        />
        <SummaryTile
          icon={<TrendingUp className="h-4 w-4" />}
          label="Total Purchase"
          value={formatCurrency(summary.totalPurchase)}
          tone="blue"
        />
        <SummaryTile
          icon={<Wallet className="h-4 w-4" />}
          label="Total Collected"
          value={formatCurrency(summary.totalCollected)}
          tone="emerald"
        />
        <SummaryTile
          icon={<AlertCircle className="h-4 w-4" />}
          label="Pending Amount"
          value={formatCurrency(summary.totalPending)}
          tone="amber"
        />
      </div>

      {/* TABLE (desktop) */}
      <div className="hidden md:block overflow-hidden max-h-[50vh] overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#042E41]/5 text-[#042E41]">
                <th className="px-4 py-3 text-left font-semibold">Client</th>
                <th className="px-4 py-3 text-left font-semibold">Type</th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Cases</th>
                <th className="px-4 py-3 text-right font-semibold">Purchase</th>
                <th className="px-4 py-3 text-right font-semibold">Collected</th>
                <th className="px-4 py-3 text-right font-semibold">Pending</th>
                <th className="px-4 py-3 text-left font-semibold">Last Contact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-gray-500">
                    Loading clients…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-gray-500">
                    No {activeType === 'ALL' ? '' : activeType + ' '}clients found.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#042E41]/5 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="shrink-0 flex h-9 w-9 items-center justify-center rounded-full bg-[#042E41]/10 text-[#042E41]">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 truncate max-w-[220px]">
                            {c.name || '—'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${typeStyle(
                          c.type
                        )}`}
                      >
                        {c.type || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${statusStyle(
                          c.status
                        )}`}
                      >
                        {c.status === 'active' ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {c.status || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-800">
                      {Number(c.cases || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-800">
                      {formatCurrency(c.totalPurchase)}
                    </td>
                    <td className="px-4 py-3 text-right text-emerald-700 font-medium">
                      {formatCurrency(c.totalCollected)}
                    </td>
                    <td className="px-4 py-3 text-right text-amber-700 font-medium">
                      {formatCurrency(c.pendingAmount)}
                    </td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                      {formatRelative(c.lastContact)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CARDS (mobile) */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-gray-500 text-sm">
            Loading clients…
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-gray-500 text-sm">
            No {activeType === 'ALL' ? '' : activeType + ' '}clients found.
          </div>
        ) : (
          filtered.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className="shrink-0 flex h-10 w-10 items-center justify-center rounded-full bg-[#042E41]/10 text-[#042E41]">
                  <Building2 className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-900 truncate">
                    {c.name || '—'}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${typeStyle(
                        c.type
                      )}`}
                    >
                      {c.type || '—'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${statusStyle(
                        c.status
                      )}`}
                    >
                      {c.status || '—'}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {formatRelative(c.lastContact)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <MobileStat
                  label="Cases"
                  value={Number(c.cases || 0).toLocaleString('en-IN')}
                />
                <MobileStat
                  label="Purchase"
                  value={formatCurrency(c.totalPurchase)}
                />
                <MobileStat
                  label="Collected"
                  value={formatCurrency(c.totalCollected)}
                  tone="emerald"
                />
                <MobileStat
                  label="Pending"
                  value={formatCurrency(c.pendingAmount)}
                  tone="amber"
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------- Sub components ---------- */
function SummaryTile({ icon, label, value, tone = 'teal' }) {
  const tones = {
    teal: 'bg-[#042E41]/10 text-[#042E41]',
    blue: 'bg-[#0A5474]/10 text-[#0A5474]',
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
  };
  return (
    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-full ${tones[tone]}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-gray-400 font-semibold">
          {label}
        </p>
        <p className="text-sm font-bold text-gray-800 truncate">{value}</p>
      </div>
    </div>
  );
}

function MobileStat({ label, value, tone = 'gray' }) {
  const tones = {
    gray: 'text-gray-800',
    emerald: 'text-emerald-700',
    amber: 'text-amber-700',
  };
  return (
    <div className="rounded-lg bg-gray-50 px-3 py-2">
      <p className="text-[10px] uppercase tracking-wide text-gray-400 font-semibold">
        {label}
      </p>
      <p className={`text-sm font-semibold ${tones[tone]}`}>{value}</p>
    </div>
  );
}

export default AdminClientOverview;