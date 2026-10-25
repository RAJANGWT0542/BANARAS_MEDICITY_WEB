import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  FiSearch,
  FiRefreshCw,
  FiX,
  FiTag,
  FiLayers,
  FiCheckCircle,
  FiSlash,
  FiAlertCircle,
  FiPlus,
} from 'react-icons/fi';
import { Edit, Trash2, RotateCcw } from 'lucide-react';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';
import { GetAssetCategoryListApi, activeInactiveAssetCategoryApi } from '../../../Api/hrms';
import { formatDateTime } from '../../utils/dateUtils';
import { useAuth } from '../../../hook/AuthContext';
import Modal from '../../components/Modal';
import AddAssetsCategory from './AddAssetsCategory';

export default function AssetsCategoryMaster() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [togglingCategoryId, setTogglingCategoryId] = useState(null);

  const {
    data: categories = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['assetCategories'],
    queryFn: async () => {
      const response = await GetAssetCategoryListApi();
      const rows = response?.data ?? response?.Data ?? response ?? [];
      return Array.isArray(rows) ? rows : [];
    },
    staleTime: 5 * 60 * 1000,
  });

  const handleOpenAddModal = () => {
    setEditingCategory(null);
    setIsAddModalOpen(true);
  };

  const handleEditCategory = (cat) => {
    setEditingCategory(cat);
    setIsAddModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
    setEditingCategory(null);
  };

  const handleDeleteCategory = async (cat) => {
    const categoryId = cat.CategoryId ?? cat.categoryId;

    if (!categoryId) {
      toast.error('Category ID not found');
      return;
    }

    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to delete "${cat.CategoryName || 'this category'}"? It will be marked as inactive.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    setTogglingCategoryId(categoryId);
    try {
      const response = await activeInactiveAssetCategoryApi({
        categoryId: Number(categoryId),
        isActive: false,
        modifiedBy: Number(user?.UserId || user?.userId || 1),
      });

      if (response?.status === 1 || response?.Status === 1) {
        toast.success(
          response?.message || 'Category status changed to inactive successfully!'
        );
        refetch();
      } else {
        toast.error(
          response?.message || 'Failed to deactivate category.'
        );
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err?.message || 'Failed to update category status.'
      );
    } finally {
      setTogglingCategoryId(null);
    }
  };

  const handleReactivateCategory = async (cat) => {
    const categoryId = cat.CategoryId ?? cat.categoryId;

    if (!categoryId) {
      toast.error('Category ID not found');
      return;
    }

    const result = await Swal.fire({
      title: 'Reactivate Category?',
      text: `Do you want to reactivate "${cat.CategoryName || 'this category'}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, reactivate!',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    setTogglingCategoryId(categoryId);
    try {
      const response = await activeInactiveAssetCategoryApi({
        categoryId: Number(categoryId),
        isActive: true,
        modifiedBy: Number(user?.UserId || user?.userId || 1),
      });

      if (response?.status === 1 || response?.Status === 1) {
        toast.success(
          response?.message || 'Category reactivated successfully!'
        );
        refetch();
      } else {
        toast.error(
          response?.message || 'Failed to reactivate category.'
        );
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err?.message || 'Failed to reactivate category.'
      );
    } finally {
      setTogglingCategoryId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return categories;
    return categories.filter((c) => {
      const name = c.CategoryName ?? '';
      const desc = c.Description ?? '';
      return (
        name.toLowerCase().includes(q) || desc.toLowerCase().includes(q)
      );
    });
  }, [categories, search]);

  const stats = useMemo(() => {
    const total = categories.length;
    const active = categories.filter((c) => c.IsActive === true).length;
    return { total, active, inactive: total - active };
  }, [categories]);

  return (
    <div className="min-h-screen ">
      <div className="mx-auto max-w-screen-2xl space-y-5">
        {/* ───── HEADER ───── */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
                <FiLayers size={16} />
              </div>
              <h1 className="text-lg font-bold text-slate-900">
                Asset Categories
              </h1>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Browse all asset categories used to classify company assets.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="addButton px-4 inline-flex items-center gap-1.5"
            >
              <FiPlus size={16} />
              Add Category
            </button>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="inline-flex h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
            >
              <FiRefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {/* ───── STATS ───── */}
        <div className="grid grid-cols-3 gap-3">
          <StatCard
            icon={<FiLayers size={15} />}
            label="Total"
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
        </div>

        {/* ───── SEARCH ───── */}
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="relative max-w-md">
            <FiSearch
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              size={16}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories by name or description..."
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
        </div>

        {/* ───── ERROR ───── */}
        {isError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <FiAlertCircle className="mt-0.5 shrink-0" size={16} />
            <span>
              Failed to load categories: {error?.message || 'Unknown error'}
            </span>
          </div>
        )}

        {/* ───── TABLE ───── */}
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Category</th>
                  <th className="px-5 py-3.5 font-semibold">Description</th>
                  <th className="px-5 py-3.5 font-semibold">Created</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, row) => (
                    <tr key={row} className="animate-pulse">
                      {Array.from({ length: 5 }).map((__, col) => (
                        <td key={col} className="px-5 py-4">
                          <div className="h-4 w-full rounded bg-slate-100" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : filtered.length > 0 ? (
                  filtered.map((cat) => {
                    const isToggling = togglingCategoryId === cat.CategoryId;
                    return (
                      <tr
                        key={cat.CategoryId}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900/5 text-slate-900">
                              <FiTag size={15} />
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800">
                                {cat.CategoryName || '—'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="max-w-md px-5 py-4 text-slate-600">
                          <p className="line-clamp-2">{cat.Description || '—'}</p>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-600">
                          {formatDateTime(cat.CreatedDate)}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                              cat.IsActive
                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                                : 'bg-rose-50 text-rose-700 ring-rose-200'
                            }`}
                          >
                            {cat.IsActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEditCategory(cat)}
                              title="Edit Category"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-[#042E41] hover:bg-[#042E41] hover:text-white"
                            >
                              <Edit size={14} />
                            </button>
                            {cat.IsActive ? (
                              <button
                                type="button"
                                disabled={isToggling}
                                onClick={() => handleDeleteCategory(cat)}
                                title="Delete Category"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-rose-600 transition hover:border-rose-400 hover:bg-rose-50 disabled:opacity-50"
                              >
                                <Trash2 size={14} />
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isToggling}
                                onClick={() => handleReactivateCategory(cat)}
                                title="Reactivate Category"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-emerald-600 transition hover:border-emerald-400 hover:bg-emerald-50 disabled:opacity-50"
                              >
                                <RotateCcw size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="px-5 py-16 text-center">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                        <FiTag size={22} className="text-slate-400" />
                      </div>
                      <p className="font-medium text-slate-700">
                        No categories found
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {search
                          ? `No categories match "${search}".`
                          : 'No categories have been created yet.'}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 bg-white px-5 py-3.5 text-xs text-slate-500">
            <span>
              Showing{' '}
              <strong className="text-slate-900">{filtered.length}</strong> of{' '}
              <strong className="text-slate-900">{categories.length}</strong>{' '}
              category(ies)
            </span>
            {isFetching && (
              <span className="flex items-center gap-1 text-slate-900">
                <FiRefreshCw size={11} className="animate-spin" /> Updating…
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ───── ADD / EDIT CATEGORY MODAL ───── */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={handleCloseModal}
        title={editingCategory ? 'Edit Asset Category' : 'Add New Asset Category'}
        subtitle={
          editingCategory
            ? 'Update category information used to classify company assets'
            : 'Register a new equipment or hardware category in system inventory'
        }
        maxWidth="max-w-xl"
      >
        <AddAssetsCategory
          key={editingCategory ? (editingCategory.CategoryId ?? editingCategory.categoryId) : 'new'}
          editData={editingCategory}
          onClose={handleCloseModal}
          onSuccess={() => {
            handleCloseModal();
            refetch();
          }}
        />
      </Modal>
    </div>
  );
}

/* ───── helpers ───── */
function StatCard({ icon, label, value, tone = 'slate' }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700 ring-slate-200',
    emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    rose: 'bg-rose-50 text-rose-700 ring-rose-200',
  };
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-lg ring-1 ring-inset ${tones[tone]}`}
      >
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

