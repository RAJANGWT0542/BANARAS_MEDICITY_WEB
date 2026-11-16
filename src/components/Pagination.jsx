import { useState } from 'react';
import {
  FiChevronLeft,
  FiChevronRight,
  FiChevronsLeft,
  FiChevronsRight,
} from 'react-icons/fi';

/**
 * Professional, production-ready pagination component
 *
 * @param {number} currentPage - Currently active page (1-indexed)
 * @param {number} totalPages - Total number of pages
 * @param {number} totalItems - Total count of items
 * @param {number} itemsPerPage - Number of items displayed per page
 * @param {function} onPageChange - Callback when page changes: (pageNumber) => void
 * @param {function} [onPageSizeChange] - Optional callback when items per page changes: (pageSize) => void
 * @param {number[]} [pageSizeOptions=[10, 25, 50, 100]] - Array of available page sizes
 * @param {boolean} [showPageSize=true] - Whether to show the page size selector
 * @param {boolean} [showQuickJump=true] - Whether to show the "Go to page" input
 * @param {string} [itemLabel='entries'] - Custom label for items (e.g. "employees", "records")
 * @param {string} [className=''] - Additional custom CSS classes
 * @param {function} [onNextIncrement] - Optional callback to increment page size (e.g. 500 -> 600 -> 700)
 * @param {boolean} [isLoading=false] - Whether data is currently loading
 */
export default function Pagination({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  itemsPerPage = 10,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  showPageSize = true,
  showQuickJump = true,
  itemLabel = 'entries',
  className = '',
  onNextIncrement = null,
  isLoading = false,
}) {
  const [jumpPage, setJumpPage] = useState('');

  if (totalItems === 0 && totalPages <= 1) {
    return null;
  }

  const indexOfFirst = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const indexOfLast = Math.min(currentPage * itemsPerPage, totalItems);

  // Compute the smart window of page numbers with ellipsis
  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    // Near start
    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, 'ellipsis-right', totalPages];
    }

    // Near end
    if (currentPage >= totalPages - 3) {
      return [
        1,
        'ellipsis-left',
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    // In middle
    return [
      1,
      'ellipsis-left',
      currentPage - 1,
      currentPage,
      currentPage + 1,
      'ellipsis-right',
      totalPages,
    ];
  };

  const handleJumpSubmit = (e) => {
    e.preventDefault();
    const pageNum = parseInt(jumpPage, 10);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      onPageChange(pageNum);
      setJumpPage('');
    }
  };

  const handleEllipsisClick = (direction) => {
    if (direction === 'left') {
      onPageChange(Math.max(1, currentPage - 5));
    } else {
      onPageChange(Math.min(totalPages, currentPage + 5));
    }
  };

  const pageNumbers = getPageNumbers();

  return (
    <div
      className={`px-4 sm:px-6 py-3.5 bg-gray-50/90 border-t border-gray-100 flex flex-col lg:flex-row items-center justify-between gap-4 text-sm ${className}`}
    >
      {/* LEFT: Info & Page Size */}
      <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-600">
        <p className="whitespace-nowrap">
          Showing <strong className="font-semibold text-gray-800">{indexOfFirst}</strong> to{' '}
          <strong className="font-semibold text-gray-800">{indexOfLast}</strong> of{' '}
          <strong className="font-semibold text-gray-800">{totalItems}</strong> {itemLabel}
        </p>

        {showPageSize && onPageSizeChange && (
          <div className="flex items-center gap-1.5 border-l border-gray-200 pl-3 sm:pl-4">
            <span className="text-xs text-gray-500 whitespace-nowrap">Rows:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label="Rows per page"
              className="h-8 px-2 text-xs font-medium bg-white border border-gray-200 rounded-md text-gray-700 shadow-sm outline-none transition hover:bg-gray-50 focus:border-[#042E41] focus:ring-1 focus:ring-[#042E41] cursor-pointer"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* RIGHT: Navigation & Quick Jump */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {onNextIncrement ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onNextIncrement}
              disabled={isLoading}
              title={`Load next 100 rows (${itemsPerPage + 100})`}
              className="flex items-center gap-1.5 h-8 px-4 rounded-lg border border-[#042E41] bg-[#042E41] text-xs font-semibold !text-white shadow-sm hover:bg-[#06445e] transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{isLoading ? 'Loading...' : 'Next'}</span>
              <FiChevronRight size={14} />
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-1">
          {/* FIRST PAGE */}
          <button
            type="button"
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            title="First page"
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 shadow-sm transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-gray-600"
          >
            <FiChevronsLeft size={14} />
          </button>

          {/* PREVIOUS PAGE */}
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            title="Previous page"
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 shadow-sm transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-gray-600"
          >
            <FiChevronLeft size={14} />
          </button>

          {/* PAGE NUMBER BUTTONS */}
          <div className="flex items-center gap-1 mx-0.5">
            {pageNumbers.map((item, idx) => {
              if (item === 'ellipsis-left') {
                return (
                  <button
                    key={`ellipsis-left-${idx}`}
                    type="button"
                    onClick={() => handleEllipsisClick('left')}
                    title="Jump 5 pages back"
                    className="h-8 min-w-[32px] px-2 inline-flex items-center justify-center rounded-lg border border-transparent text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors text-xs font-semibold cursor-pointer"
                  >
                    •••
                  </button>
                );
              }

              if (item === 'ellipsis-right') {
                return (
                  <button
                    key={`ellipsis-right-${idx}`}
                    type="button"
                    onClick={() => handleEllipsisClick('right')}
                    title="Jump 5 pages forward"
                    className="h-8 min-w-[32px] px-2 inline-flex items-center justify-center rounded-lg border border-transparent text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors text-xs font-semibold cursor-pointer"
                  >
                    •••
                  </button>
                );
              }

              const isActive = currentPage === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onPageChange(item)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`h-8 min-w-[32px] px-2.5 inline-flex items-center justify-center rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#042E41] !text-white shadow-sm ring-1 ring-[#042E41]'
                      : 'border border-gray-200 bg-white text-gray-700 shadow-sm hover:bg-gray-50 hover:text-gray-900 hover:border-gray-300'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>

          {/* NEXT PAGE */}
          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            title="Next page"
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 shadow-sm transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-gray-600"
          >
            <FiChevronRight size={14} />
          </button>

          {/* LAST PAGE */}
          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages}
            title="Last page"
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 shadow-sm transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-gray-600"
          >
            <FiChevronsRight size={14} />
          </button>
        </div>

        {/* QUICK JUMP INPUT */}
        {showQuickJump && totalPages > 5 && (
          <form
            onSubmit={handleJumpSubmit}
            className="hidden sm:flex items-center gap-1.5 border-l border-gray-200 pl-2.5 sm:pl-3"
          >
            <span className="text-xs text-gray-500">Go to:</span>
            <input
              type="number"
              min={1}
              max={totalPages}
              value={jumpPage}
              onChange={(e) => setJumpPage(e.target.value)}
              placeholder={String(currentPage)}
              className="h-8 w-12 px-1.5 text-center text-xs font-semibold border border-gray-200 bg-white rounded-md text-gray-700 shadow-sm outline-none transition focus:border-[#042E41] focus:ring-1 focus:ring-[#042E41]"
            />
            <button
              type="submit"
              className="h-8 px-2.5 text-xs font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 hover:text-gray-900 rounded-md shadow-sm transition-colors"
            >
              Go
            </button>
          </form>
        )}
          </>
        )}
      </div>
    </div>
  );
}
