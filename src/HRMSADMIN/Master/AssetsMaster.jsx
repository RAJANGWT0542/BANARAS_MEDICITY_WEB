import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  FiRefreshCw,
  FiX,
  FiMonitor,
  FiSmartphone,
  FiTag,
  FiPackage,
  FiPlus,
  FiSearch,
  FiLayers,
  FiCheckCircle,
  FiSlash,
  FiTrendingUp,
} from 'react-icons/fi';
import { Edit } from 'lucide-react';
import { toast } from 'react-toastify';

import { getAllAssets, activeInactiveAssetApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import DateRangePicker from '../../utils/DateRangePicker';
import Modal from '../../components/Modal';
import AddNewAssets from './AddNewAssets';

/* ================= DATE HELPERS ================= */
const getCurrentMonthRange = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const format = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  return { fromDate: format(start), toDate: format(end) };
};

const formatDate = (value) => {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return value;
  }
};

/* ================= STYLE MAPS ================= */
const statusStyles = {
  Available: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Allocated: 'bg-blue-50 text-blue-700 ring-blue-200',
  'Under Repair': 'bg-amber-50 text-amber-700 ring-amber-200',
  Scrapped: 'bg-red-50 text-red-700 ring-red-200',
  Returned: 'bg-slate-100 text-slate-600 ring-slate-200',
};
const conditionStyles = {
  Good: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Fair: 'bg-amber-50 text-amber-700 ring-amber-200',
  Poor: 'bg-orange-50 text-orange-700 ring-orange-200',
  Damaged: 'bg-red-50 text-red-700 ring-red-200',
};

/* ================= MAIN ================= */
export default function AssetsMaster() {
  const { user } = useAuth();
  const branchId = user?.BranchId;

  const [{ fromDate, toDate }, setDateRange] = useState(() => getCurrentMonthRange());
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [togglingAssetId, setTogglingAssetId] = useState(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);

  /* ---- handlers ---- */
  const handleOpenAddModal = () => {
    setEditingAsset(null);
    setIsAddModalOpen(true);
  };
  const handleEditAsset = (asset) => {
    setEditingAsset(asset);
    setIsAddModalOpen(true);
  };
  const handleCloseModal = () => {
    setIsAddModalOpen(false);
    setEditingAsset(null);
  };
  const handleDateChange = (newFrom, newTo) =>
    setDateRange({ fromDate: newFrom, toDate: newTo });

  /* ---- toggle active ---- */
  const handleToggleStatus = async (asset) => {
    const isCurrentActive = asset.IsActive ?? asset.AssetIsActive ?? true;
    const targetActive = !isCurrentActive;
    const assetId = asset.AssetId ?? asset.assetId;

    if (!assetId) return toast.error('Asset ID not found');

    setTogglingAssetId(assetId);
    try {
      const response = await activeInactiveAssetApi({
        assetId: Number(assetId),
        isActive: targetActive,
        modifiedBy: Number(user?.UserId || user?.userId || 1),
      });

      if (response?.status === 1 || response?.Status === 1) {
        toast.success(
          response?.message || `Asset ${targetActive ? 'enabled' : 'disabled'} successfully!`
        );
        refetch();
      } else {
        toast.error(response?.message || `Failed to ${targetActive ? 'enable' : 'disable'} asset.`);
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err?.message || 'Failed to update asset status.'
      );
    } finally {
      setTogglingAssetId(null);
    }
  };

  /* ---- query ---- */
  const isActiveParam =
    activeFilter === 'true' ? true : activeFilter === 'false' ? false : undefined;

  const {
    data: assetMaster = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['assetMaster', branchId, fromDate, toDate, activeFilter],
    queryFn: async () => {
      const response = await getAllAssets({
        branchId: branchId || undefined,
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
        isActive: isActiveParam,
      });
      const rows = response?.data ?? response?.Data ?? response ?? [];
      if (Array.isArray(rows)) return rows;
      if (Array.isArray(rows?.Data)) return rows.Data;
      if (Array.isArray(rows?.data)) return rows.data;
      return [];
    },
    enabled: branchId !== undefined && branchId !== null && branchId !== '',
    staleTime: 30_000,
  });

  /* ---- search filter (in memory) ---- */
  const filteredAssets = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return assetMaster;
    return assetMaster.filter((a) =>
      [
        a.AssetName,
        a.AssetCode,
        a.Brand,
        a.Model,
        a.SerialNumber,
        a.CategoryName,
        a.VendorName,
        a.Location,
        a.AssetStatus,
        a.ConditionStatus,
        a.Description,
      ].some((v) => String(v ?? '').toLowerCase().includes(q))
    );
  }, [assetMaster, search]);

  /* ---- quick stats (from loaded rows) ---- */
  const stats = useMemo(() => {
    const total = assetMaster.length;
    const active = assetMaster.filter(
      (a) => (a.IsActive ?? a.AssetIsActive ?? true) === true
    ).length;
    const inactive = total - active;
    const totalQty = assetMaster.reduce(
      (sum, a) => sum + Number(a.Qty ?? 0),
      0
    );
    return { total, active, inactive, totalQty };
  }, [assetMaster]);

  const hasActiveFilter = activeFilter !== 'all' || !!search;

  /* ================= RENDER ================= */
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-screen-2xl space-y-5">
        {/* ============ HEADER ============ */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
                <FiLayers size={16} />
              </div>
              <h1 className="text-lg font-bold text-slate-900">Assets Master</h1>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Manage, filter, and audit company assets across branches.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="inline-flex h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98]"
            >
              <FiPlus size={16} />
              Add Asset
            </button>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching || !branchId}
              className="inline-flex h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
            >
              <FiRefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {/* ============ STAT STRIP ============ */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard
            icon={<FiLayers size={15} />}
            label="Total Assets"
            value={stats.total}
            tone="slate"
          />
          <StatCard
            icon={<FiCheckCircle size={15} />}
            label="Active"
            value={stats.active}
            tone="emerald"
          />
          <StatCard
            icon={<FiSlash size={15} />}
            label="Inactive"
            value={stats.inactive}
            tone="rose"
          />
          <StatCard
            icon={<FiTrendingUp size={15} />}
            label="Total Qty"
            value={stats.totalQty}
            tone="blue"
          />
        </div>

        {/* ============ FILTER TOOLBAR ============ */}
        <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
          <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="relative flex-1 lg:max-w-md">
              <FiSearch
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by asset name, code, brand, serial, vendor..."
                className="h-[42px] w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-9 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  title="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <FiX size={15} />
                </button>
              )}
            </div>

            {/* Right-side controls */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={activeFilter}
                onChange={(e) => setActiveFilter(e.target.value)}
                className="h-[42px] rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm outline-none transition hover:bg-slate-50 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                title="Filter by Active / Inactive"
              >
                <option value="all">All Status</option>
                <option value="true">Active Only</option>
                <option value="false">Inactive Only</option>
              </select>

              <DateRangePicker
                fromDate={fromDate}
                toDate={toDate}
                onDateChange={handleDateChange}
              />

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setActiveFilter('all');
                  }}
                  className="inline-flex h-[42px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                >
                  <FiX size={13} />
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Inline status bar */}
          {(search || isFetching) && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/60 px-4 py-2 text-xs text-slate-500">
              <span>
                {search ? (
                  <>
                    Showing <strong className="text-slate-900">{filteredAssets.length}</strong>{' '}
                    of <strong className="text-slate-900">{assetMaster.length}</strong> matching
                    asset(s)
                  </>
                ) : (
                  <>
                    Loaded <strong className="text-slate-900">{assetMaster.length}</strong>{' '}
                    asset(s)
                  </>
                )}
              </span>
              {isFetching && (
                <span className="flex items-center gap-1 text-slate-900">
                  <FiRefreshCw size={11} className="animate-spin" /> Updating…
                </span>
              )}
            </div>
          )}
        </div>

        {/* ============ ERROR ============ */}
        {isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Failed to load assets: {error?.message || 'Unknown error'}
          </div>
        )}

        {/* ============ TABLE ============ */}
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1180px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Asset</th>
                  <th className="px-5 py-3.5 font-semibold">Serial</th>
                  <th className="px-5 py-3.5 font-semibold">Brand / Model</th>
                  <th className="px-5 py-3.5 font-semibold">Qty</th>
                  <th className="px-5 py-3.5 font-semibold">Vendor</th>
                  <th className="px-5 py-3.5 font-semibold">Location</th>
                  <th className="px-5 py-3.5 font-semibold">Purchase</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Condition</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  Array.from({ length: 6 }).map((_, row) => (
                    <tr key={row} className="animate-pulse">
                      {Array.from({ length: 10 }).map((__, col) => (
                        <td key={col} className="px-5 py-4">
                          <div className="h-4 w-full rounded bg-slate-100" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : filteredAssets.length > 0 ? (
                  filteredAssets.map((asset) => {
                    const isActive = asset.IsActive ?? asset.AssetIsActive ?? true;
                    const isToggling = togglingAssetId === (asset.AssetId ?? asset.assetId);

                    return (
                      <tr
                        key={asset.AssetId}
                        className={`group transition ${
                          isActive ? 'hover:bg-slate-50' : 'bg-slate-50/70 hover:bg-slate-100'
                        }`}
                      >
                        {/* ASSET */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900/5 text-slate-900">
                              {asset.CategoryName?.toLowerCase().includes('mobile') ? (
                                <FiSmartphone size={18} />
                              ) : asset.CategoryName?.toLowerCase().includes('furniture') ? (
                                <FiPackage size={18} />
                              ) : (
                                <FiMonitor size={18} />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="truncate font-semibold text-slate-800">
                                  {asset.AssetName}
                                </p>
                                {!isActive && (
                                  <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-rose-600 ring-1 ring-inset ring-rose-200">
                                    Disabled
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                                <FiTag size={10} />
                                {asset.AssetCode || '—'} ·{' '}
                                {asset.CategoryName || 'Uncategorized'}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* SERIAL */}
                        <td className="px-5 py-4">
                          <span className="font-mono text-xs text-slate-600">
                            {asset.SerialNumber || '—'}
                          </span>
                        </td>

                        {/* BRAND / MODEL — clean ul/li */}
                        <td className="px-5 py-4">
                          <ul className="m-0 list-none space-y-0.5 p-0">
                            <li className="capitalize text-sm font-medium text-slate-800">
                              {asset.Brand || '—'}
                            </li>
                            <li className="capitalize text-xs text-slate-500">
                              {asset.Model || '—'}
                            </li>
                          </ul>
                        </td>

                        {/* QTY */}
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-slate-800">
                            {asset.AvailableQty ?? asset.Qty ?? 0}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            of {asset.Qty ?? 0}
                          </p>
                        </td>

                        {/* VENDOR */}
                        <td className="px-5 py-4 text-slate-600">
                          {asset.VendorName || '—'}
                        </td>

                        {/* LOCATION */}
                        <td className="px-5 py-4 text-slate-600">
                          {asset.Location || '—'}
                        </td>

                        {/* PURCHASE */}
                        <td className="px-5 py-4">
                          <p className="text-xs text-slate-700">
                            {formatDate(asset.PurchaseDate)}
                          </p>
                          <p className="mt-0.5 text-xs font-medium text-slate-500">
                            ₹{Number(asset.PurchaseCost || 0).toLocaleString('en-IN')}
                          </p>
                        </td>

                        {/* STATUS */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                              statusStyles[asset.AssetStatus] ||
                              'bg-slate-100 text-slate-600 ring-slate-200'
                            }`}
                          >
                            {asset.AssetStatus || 'Unknown'}
                          </span>
                        </td>

                        {/* CONDITION */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                              conditionStyles[asset.ConditionStatus] ||
                              'bg-slate-100 text-slate-600 ring-slate-200'
                            }`}
                          >
                            {asset.ConditionStatus || 'Unknown'}
                          </span>
                        </td>

                        {/* ACTIONS */}
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleEditAsset(asset)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white shadow-sm transition hover:bg-slate-800 active:scale-95"
                              title="Edit Asset"
                            >
                              <Edit size={13} />
                            </button>

                            <button
                              type="button"
                              role="switch"
                              aria-checked={isActive}
                              disabled={isToggling}
                              onClick={() => handleToggleStatus(asset)}
                              title={
                                isActive
                                  ? 'Active — click to disable'
                                  : 'Inactive — click to enable'
                              }
                              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 ${
                                isActive ? 'bg-emerald-500' : 'bg-slate-300'
                              }`}
                            >
                              <span
                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
                                  isActive ? 'translate-x-5' : 'translate-x-0'
                                }`}
                              />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={10} className="px-5 py-16 text-center">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                        <FiPackage size={22} className="text-slate-400" />
                      </div>
                      <p className="font-medium text-slate-700">No assets found</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {search
                          ? `No assets match "${search}". Try clearing your search.`
                          : 'Try adjusting your date range or filters.'}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* FOOTER */}
          <div className="flex items-center justify-between border-t border-slate-100 bg-white px-5 py-3.5 text-xs text-slate-500">
            <span>
              Showing <strong className="text-slate-900">{filteredAssets.length}</strong> of{' '}
              <strong className="text-slate-900">{assetMaster.length}</strong> asset(s)
            </span>
            {isFetching && (
              <span className="flex items-center gap-1 text-slate-900">
                <FiRefreshCw size={11} className="animate-spin" /> Updating…
              </span>
            )}
          </div>
        </div>

        {/* ============ MODAL ============ */}
        <Modal
          isOpen={isAddModalOpen}
          onClose={handleCloseModal}
          title={editingAsset ? 'Edit Asset in Stock' : 'Add New Asset in Stock'}
          subtitle={
            editingAsset
              ? 'Update equipment, hardware, or inventory details in company stock'
              : 'Register new hardware, electronics, or equipment in company inventory'
          }
          maxWidth="max-w-6xl"
        >
          <AddNewAssets
            key={editingAsset ? (editingAsset.AssetId ?? editingAsset.assetId) : 'new'}
            editData={editingAsset}
            onClose={handleCloseModal}
            onSuccess={() => {
              handleCloseModal();
              refetch();
            }}
          />
        </Modal>
      </div>
    </div>
  );
}

/* ================= SMALL COMPONENTS ================= */
function StatCard({ icon, label, value, tone = 'slate' }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700 ring-slate-200',
    emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    rose: 'bg-rose-50 text-rose-700 ring-rose-200',
    blue: 'bg-blue-50 text-blue-700 ring-blue-200',
  };
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ring-1 ring-inset ${tones[tone]}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <p className="mt-0.5 text-lg font-semibold text-slate-900">{value}</p>
      </div>
    </div>
  );
}