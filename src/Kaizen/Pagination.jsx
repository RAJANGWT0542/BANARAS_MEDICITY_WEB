import { useEffect, useState, useRef } from "react";

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  indexOfFirstItem,
  indexOfLastItem,
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const renderPageNumbers = () => {
    const pages = [];
    const MAX_VISIBLE = 10;

    if (totalPages <= MAX_VISIBLE) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(
          <button
            key={i}
            onClick={() => onPageChange(i)}
            className={`px-3 py-1.5 rounded text-xs font-medium pointer transition-colors ${
              currentPage === i
                ? "bg-[#042E41] !text-white"
                : "border border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            {i}
          </button>
        );
      }
    } else {
      // Show first 10 pages
      for (let i = 1; i <= MAX_VISIBLE; i++) {
        pages.push(
          <button
            key={i}
            onClick={() => onPageChange(i)}
            className={`px-3 py-1.5 rounded text-xs font-medium  transition-colors ${
              currentPage === i
                ? "bg-[#042E41] !text-white"
                : "border border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            {i}
          </button>
        );
      }

      // Dropdown for remaining pages
      pages.push(
        <div key="dropdown" className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
              currentPage > MAX_VISIBLE
                ? "bg-[#042E41] text-white"
                : "border border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            {currentPage > MAX_VISIBLE ? currentPage : "..."}
          </button>

          {showDropdown && (
            <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-white border border-gray-200 rounded-lg shadow-lg p-2 flex flex-wrap gap-1 w-48 max-h-48 overflow-y-auto z-50">
              {Array.from(
                { length: totalPages - MAX_VISIBLE },
                (_, i) => i + MAX_VISIBLE + 1
              ).map((page) => (
                <button
                  key={page}
                  onClick={() => {
                    onPageChange(page);
                    setShowDropdown(false);
                  }}
                  className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                    currentPage === page
                      ? "bg-[#042E41] text-white"
                      : "hover:bg-gray-100 text-gray-700"
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
          )}
        </div>
      );
    }
    return pages;
  };

  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 bg-white border-t border-slate-200 gap-4">
      <span className="text-xs text-gray-600">
        Showing {totalItems > 0 ? indexOfFirstItem + 1 : 0} to{" "}
        {Math.min(indexOfLastItem, totalItems)} of {totalItems} entries
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className="px-2.5 py-1.5 border border-gray-300 rounded text-gray-50 hover:bg-gray-50 disabled:opacity-50 text-xs disabled:cursor-not-allowed"
        >
          &laquo;
        </button>
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-2.5 py-1.5 border border-gray-300 rounded text-gray-50 hover:bg-gray-50 disabled:opacity-50 text-xs disabled:cursor-not-allowed"
        >
          &lt;
        </button>

        {renderPageNumbers()}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-2.5 py-1.5 border border-gray-300 rounded text-gray-50 pointer hover:bg-gray-50 disabled:opacity-50 text-xs disabled:cursor-not-allowed"
        >
          &gt;
        </button>
        <button
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          className="px-2.5 py-1.5 border border-gray-300 rounded text-gray-500 hover:bg-gray-50 disabled:opacity-50 text-xs disabled:cursor-not-allowed"
        >
          &raquo;
        </button>
      </div>
    </div>
  );
};

export default Pagination;