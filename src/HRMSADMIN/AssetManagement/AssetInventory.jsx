import { Edit, Eye } from 'lucide-react';
import {
  FiCalendar,
  FiDownload,
  FiFilter,
  FiMonitor,
  FiSearch,
  FiSmartphone,
  FiUser,
  FiTag,
} from 'react-icons/fi';

// Keyed by AllocationStatus values from the API
const statusStyles = {
  Allocated: 'bg-blue-50 text-blue-700 ring-blue-200',
  Available: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Returned: 'bg-gray-100 text-gray-600 ring-gray-200',
  'Partially Returned': 'bg-amber-50 text-amber-700 ring-amber-200',
  Lost: 'bg-red-50 text-red-700 ring-red-200',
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

export default function AssetInventory({
  assets = [],
  search,
  setSearch,
  category,
  setCategory,
  status,
  setStatus,
  onEditAsset,
  isLoading = false,
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
      {/* Table header and filters */}
      <div className="border-b border-gray-100 p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">Asset Inventory</h2>
            <p className="mt-1 text-xs text-gray-500">
              Search and manage company assets.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <div className="relative sm:w-64">
              <FiSearch
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={17}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search asset or employee..."
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#042e41] focus:ring-2 focus:ring-[#042e41]/10"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#042e41]"
            >
              <option>All Categories</option>
              <option>Laptop</option>
              <option>Desktop</option>
              <option>Monitor</option>
              <option>Mobile</option>
              <option>Accessories</option>
              <option>Other</option>
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#042e41]"
            >
              <option>All Status</option>
              <option>Allocated</option>
              <option>Available</option>
              <option>Returned</option>
              <option>Partially Returned</option>
              <option>Lost</option>
            </select>

            
          </div>
        </div>
      </div>

      {/* Inventory table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-5 py-4 font-semibold">Asset Details</th>
              <th className="px-5 py-4 font-semibold">Serial Number</th>
              <th className="px-5 py-4 font-semibold">Assigned Employee</th>
              <th className="px-5 py-4 font-semibold">Allocation Date</th>
              <th className="px-5 py-4 font-semibold">Expected Return</th>
              <th className="px-5 py-4 font-semibold">Qty</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4 text-right font-semibold">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {assets.map((asset) => (
              <tr
                key={asset.AllocationId ?? asset.AssetId}
                className="transition hover:bg-gray-50"
              >
                {/* Asset Details */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#042e41]/5 text-[#042e41]">
                      {asset.CategoryName?.toLowerCase().includes('mobile') ? (
                        <FiSmartphone size={19} />
                      ) : (
                        <FiMonitor size={19} />
                      )}
                    </div>

                    <div>
                      <p className="font-semibold text-gray-800">
                        {asset.AssetName}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                        <FiTag size={11} />
                        {asset.AssetCode} · {asset.CategoryName}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Serial */}
                <td className="px-5 py-4">
                  <span className="font-mono text-xs text-gray-600">
                    {asset.SerialNumber || '—'}
                  </span>
                </td>

                {/* Employee */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <FiUser className="shrink-0 text-gray-400" size={17} />
                    <div>
                      <p className="font-medium text-gray-800">
                        {asset.EmployeeName || 'Unassigned'}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {asset.EmployeeCode || '—'}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Allocation Date */}
                <td className="px-5 py-4 text-gray-600">
                  <span className="flex items-center gap-2">
                    <FiCalendar className="text-gray-400" size={15} />
                    {formatDate(asset.AllocationDate)}
                  </span>
                </td>

                {/* Expected Return */}
                <td className="px-5 py-4 text-gray-600">
                  <span className="flex items-center gap-2">
                    <FiCalendar className="text-gray-400" size={15} />
                    {formatDate(asset.ExpectedReturnDate)}
                  </span>
                </td>

                {/* Qty */}
                <td className="px-5 py-4 flex flex-row gap-1 justify-start items-center">
                  <p className="text-sm font-semibold text-gray-800">
                    {asset.AllocatedQty ?? 0}
                  </p>
                  <p className="text-xs text-gray-500 ">
                    of {asset.TotalQty ?? asset.AvailableQty ?? 0}
                  </p>
                </td>

                {/* Status */}
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                      statusStyles[asset.AllocationStatus] ||
                      statusStyles.Returned
                    }`}
                  >
                    {asset.AllocationStatus || 'Unknown'}
                  </span>
                </td>

                {/* Action */}
                <td className="px-5 py-4 text-right flex gap-2">
                  <button
                    onClick={() => onEditAsset?.(asset)}
                    className="addButton p-2"
                  >
                    <Edit size={14}/>
                  </button>
                  <button
                    onClick={() => onEditAsset?.(asset)}
                    className="addButton p-2"
                  >
                    <Eye size={14}/>
                  </button>
                </td>
              </tr>
            ))}

            {isLoading ? (
              <tr>
                <td colSpan={8} className="px-5 py-14 text-center">
                  <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#042e41] border-t-transparent" />
                  <p className="mt-3 text-sm text-gray-500">Loading asset allocations...</p>
                </td>
              </tr>
            ) : assets.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-14 text-center">
                  <FiFilter
                    className="mx-auto mb-3 text-gray-300"
                    size={28}
                  />
                  <p className="font-medium text-gray-700">No assets found</p>
                  <p className="mt-1 text-sm text-gray-500">
                    Try changing your search or filters.
                  </p>
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
        Showing {assets.length} allocation(s)
      </div>
    </div>
  );
}