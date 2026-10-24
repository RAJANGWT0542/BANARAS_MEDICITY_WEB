import { FiChevronDown, FiDownload, FiFile, FiFileText, FiRefreshCw } from 'react-icons/fi';
import { useAuth } from '../../../hook/AuthContext';
import { useDispatch, useSelector } from 'react-redux';
import { getAllDepartmentsApi } from '../../app/features/adminHrSlice';
import { useEffect,useState} from 'react';

function ExpenseFilters({
  department,
  setDepartment,
  category,
  setCategory,
  month,
  setMonth,
  status,
  setStatus,
  onReset,
    onExportExcel,
  onExportPDF,
}) {
  const dispatch = useDispatch();
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const { user } = useAuth();

  const companyId = Number(user?.CompanyId);
  const branchId = Number(user?.BranchId);

  const { allDepartments } = useSelector((state) => state.adminHr);

  useEffect(() => {
    if (companyId && branchId) {
      dispatch(
        getAllDepartmentsApi({
          companyId,
          branchId,
        })
      );
    }
  }, [dispatch, companyId, branchId]);

  const inputClass = 'h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]/20';
  const labelClass = 'mb-1 block text-xs font-semibold text-gray-600';


return (
  <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
    <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {/* Department Filter */}
      <div>
        <label className={labelClass}>Department</label>
        <select
          value={department}
          onChange={(event) => setDepartment(event.target.value)}
          className={inputClass}
        >
          <option value="">All Departments</option>

          {allDepartments
            ?.filter((item) => item.IsActive)
            .map((item) => (
              <option
                key={item.DepartmentId}
                value={item.DepartmentName}
              >
                {item.DepartmentName}
              </option>
            ))}
        </select>
      </div>

      {/* Expense Category Filter */}
      <div>
        <label className={labelClass}>Expense Category</label>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className={inputClass}
        >
          <option value="">All Categories</option>
          <option value="Travel">Travel</option>
          <option value="Food & Beverages">Food &amp; Beverages</option>
          <option value="Fuel">Fuel</option>
          <option value="Accommodation">Accommodation</option>
          <option value="Internet & Phone">Internet &amp; Phone</option>
          <option value="Office Supplies">Office Supplies</option>
          <option value="Other">Other</option>
        </select>
      </div>

      {/* Claim Month Filter */}
      <div>
        <label className={labelClass}>Claim Month</label>
        <input
          type="month"
          value={month}
          onChange={(event) => setMonth(event.target.value)}
          className={inputClass}
        />
      </div>

      {/* Status Filter */}
      <div>
        <label className={labelClass}>Status</label>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className={inputClass}
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {/* Reset and Download Buttons */}
      <div className="flex items-end justify-start gap-2 xl:px-2">
        <button
          type="button"
          onClick={onReset}
          className="flex h-10 items-center justify-center gap-2 rounded-md border border-gray-300 bg-gray-50 px-3 text-sm text-gray-700 transition hover:bg-gray-100"
        >
          <FiRefreshCw size={15} />
          Reset
        </button>

        {/* Download Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowDownloadMenu((prev) => !prev)}
            aria-expanded={showDownloadMenu}
            className="flex h-10 items-center justify-center gap-2 rounded-md bg-[#042e41] px-3 text-sm font-medium text-white transition hover:bg-[#06445e]"
          >
            <FiDownload size={15} />
            Download
            <FiChevronDown
              size={14}
              className={`transition-transform ${
                showDownloadMenu ? "rotate-180" : ""
              }`}
            />
          </button>

          {showDownloadMenu && (
            <div className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg">
              <button
                type="button"
                onClick={() => {
                  setShowDownloadMenu(false);
                  onExportExcel?.();
                }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-gray-700 transition hover:bg-gray-100"
              >
                <FiFile size={16} className="text-green-600" />
                Export to Excel
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowDownloadMenu(false);
                  onExportPDF?.();
                }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-gray-700 transition hover:bg-gray-100"
              >
                <FiFileText size={16} className="text-red-600" />
                Export to PDF
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
);

}

export default ExpenseFilters;
