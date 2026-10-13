
import { FiCalendar, FiDownload, FiFilter, FiMonitor, FiSearch, FiSmartphone, FiUser } from "react-icons/fi";

const statusStyles = {
  Assigned: "bg-blue-50 text-blue-700 ring-blue-200",
  Available: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "Under Repair": "bg-amber-50 text-amber-700 ring-amber-200",
  Returned: "bg-gray-100 text-gray-600 ring-gray-200",
};

export default function AssetInventory({
  assets,
  search,
  setSearch,
  category,
  setCategory,
  status,
  setStatus,
  onEditAsset,
}) {
  const exportCSV = () => {
    const columns = [
      "Asset Name",
      "Category",
      "Serial Number",
      "Employee",
      "Employee ID",
      "Issue Date",
      "Status",
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = assets.map((asset) =>
      [
        asset.name,
        asset.category,
        asset.serialNumber,
        asset.employee,
        asset.employeeId,
        asset.issueDate,
        asset.status,
      ]
        .map(escapeCSV)
        .join(",")
    );

    const csv = [
      columns.map(escapeCSV).join(","),
      ...rows,
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "asset-management.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
      {/* Table header and filters */}
      <div className="border-b border-gray-100 p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">
              Asset Inventory
            </h2>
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
              <option>Assigned</option>
              <option>Available</option>
              <option>Under Repair</option>
              <option>Returned</option>
            </select>

            <button
              onClick={exportCSV}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <FiDownload size={16} />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* Inventory table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-5 py-4 font-semibold">Asset Details</th>
              <th className="px-5 py-4 font-semibold">Serial Number</th>
              <th className="px-5 py-4 font-semibold">Assigned Employee</th>
              <th className="px-5 py-4 font-semibold">Issue Date</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4 text-right font-semibold">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {assets.map((asset) => (
              <tr key={asset.id} className="transition hover:bg-gray-50">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#042e41]/5 text-[#042e41]">
                      {asset.category === "Mobile" ? (
                        <FiSmartphone size={19} />
                      ) : (
                        <FiMonitor size={19} />
                      )}
                    </div>

                    <div>
                      <p className="font-semibold text-gray-800">
                        {asset.name}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {asset.category}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-gray-600">
                  {asset.serialNumber}
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <FiUser className="shrink-0 text-gray-400" size={17} />
                    <div>
                      <p className="font-medium text-gray-800">
                        {asset.employee}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {asset.employeeId}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-gray-600">
                  <span className="flex items-center gap-2">
                    <FiCalendar className="text-gray-400" size={15} />
                    {asset.issueDate}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                      statusStyles[asset.status] || statusStyles.Returned
                    }`}
                  >
                    {asset.status}
                  </span>
                </td>

                <td className="px-5 py-4 text-right">
                  <button
                    onClick={() => onEditAsset(asset)}
                    className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:border-[#042e41] hover:text-[#042e41]"
                  >
                    View / Edit
                  </button>
                </td>
              </tr>
            ))}

            {assets.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-14 text-center">
                  <FiFilter
                    className="mx-auto mb-3 text-gray-300"
                    size={28}
                  />
                  <p className="font-medium text-gray-700">
                    No assets found
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    Try changing your search or filters.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
        Showing {assets.length} asset(s)
      </div>
    </div>
  );
}
