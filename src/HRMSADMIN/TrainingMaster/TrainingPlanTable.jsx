import {
  FiCalendar,
  FiEye,
  FiEdit2,
  FiTrash2,
  FiPrinter,
  FiCheck,
  FiClock,
  FiChevronDown,
  FiChevronUp,
  FiChevronLeft,
  FiChevronRight,
  FiLoader,
} from 'react-icons/fi';
import { useState, useRef, useEffect } from 'react';
import Swal from 'sweetalert2';
import Modal from '../../components/Modal';

function TrainingPlanTable({
  trainings = [],
  downloadingCertificate,
  onEdit,
  onDelete,
  onStatusChange,
  onDownloadCertificate,
  currentPage = 1,
  pageSize = 10,
  totalRecords = 0,
  onPageChange,
  onPageSizeChange,
  isLoading = false,
}) {
  const [openStatusId, setOpenStatusId] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState('down');
  const [viewItem, setViewItem] = useState(null);
  const [certNumbers, setCertNumbers] = useState({});
  const tableContainerRef = useRef(null);

  useEffect(() => {
    const handleDocumentClick = () => {
      setOpenStatusId(null);
    };
    document.addEventListener('click', handleDocumentClick);
    return () => {
      document.removeEventListener('click', handleDocumentClick);
    };
  }, []);

  function formatDate(date) {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  function getTypeStyle(type) {
    const typeColors = {
      Induction: 'bg-emerald-100 text-emerald-700',
      Technical: 'bg-sky-100 text-sky-700',
      Compliance: 'bg-amber-100 text-amber-700',
      Safety: 'bg-rose-100 text-rose-700',
      'Soft Skills': 'bg-violet-100 text-violet-700',
      Management: 'bg-[#e5eef2] text-[#042e41]',
    };
    return typeColors[type] || 'bg-gray-100 text-gray-700';
  }

  // Data has Status / TrainingStatus but not "status"
  function getRowStatus(item) {
    return item?.Status ?? item?.TrainingStatus ?? 'Pending';
  }

  // Unique key for each row
  function getRowKey(item) {
    return item?.PlanId ?? item?.PlanModuleId;
  }

  // Handle both client-side sliced data and server-side paginated data
  const isClientPaginated = trainings.length > pageSize;
  const displayedTrainings = isClientPaginated
    ? (pageSize >= 100
        ? trainings.slice(0, pageSize)
        : trainings.slice((currentPage - 1) * pageSize, currentPage * pageSize))
    : trainings;

  const effectiveTotal = isClientPaginated
    ? trainings.length
    : Math.max(totalRecords, trainings.length);

  const totalPages = Math.max(1, Math.ceil(effectiveTotal / pageSize));
  const startIndex = effectiveTotal > 0
    ? (pageSize >= 100 ? 1 : (currentPage - 1) * pageSize + 1)
    : 0;
  const endIndex = pageSize >= 100
    ? Math.min(pageSize, effectiveTotal)
    : Math.min(currentPage * pageSize, effectiveTotal);

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  const handlePrintCertificate = async (item) => {
    const rowKey = getRowKey(item);
    const existingCertNo =
      item?.CertificateNumber ||
      item?.CertificateNo ||
      item?.certificateNo ||
      certNumbers[rowKey];

    const result = await Swal.fire({
      title: 'Generate Certificate?',
      html: `
        <div style="font-size: 13px; color: #475569; text-align: center; margin-top: 6px; line-height: 1.5;">
          <p>Click on <strong>Yes</strong> to automatically generate Certificate Number and proceed to print certificate.</p>
          <p style="margin-top: 8px; font-size: 12px; color: #94a3b8;">Click <strong>Cancel</strong> to keep everything unchanged.</p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#042e41',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Generate & Print',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      focusCancel: false,
    });

    // If cancelled, do not change anything else
    if (!result.isConfirmed) {
      return;
    }

    const planYear = item?.PlanYear || new Date().getFullYear();
    const planId = item?.PlanId ?? item?.PlanModuleId ?? Math.floor(1000 + Math.random() * 9000);
    const generatedCertNumber = existingCertNo || `GWT/TRN/${planYear}/${planId}`;

    setCertNumbers((prev) => ({
      ...prev,
      [rowKey]: generatedCertNumber,
    }));

    const updatedItem = {
      ...item,
      CertificateNumber: generatedCertNumber,
      CertificateNo: generatedCertNumber,
      certificateNo: generatedCertNumber,
    };

    onDownloadCertificate?.(updatedItem);
  };

  const handleToggleStatus = (rowKey, index, e) => {
    e.stopPropagation();
    if (openStatusId === rowKey) {
      setOpenStatusId(null);
      return;
    }

    const buttonEl = e.currentTarget;
    let openUp = false;

    if (tableContainerRef.current && buttonEl) {
      const containerRect = tableContainerRef.current.getBoundingClientRect();
      const buttonRect = buttonEl.getBoundingClientRect();
      const spaceBelow = containerRect.bottom - buttonRect.bottom;
      // Dropdown menu height is ~85px. If space below is less than 110px, open upward
      if (spaceBelow < 110) {
        openUp = true;
      }
    }

    // Heuristic fallback: if in the last 2 rows of displayed items
    if (displayedTrainings.length > 2 && index >= displayedTrainings.length - 2) {
      openUp = true;
    }

    setDropdownPosition(openUp ? 'up' : 'down');
    setOpenStatusId(rowKey);
  };

  return (
    <>
      <div className="h-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm flex flex-col justify-between">
        {/* Header */}
        <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-4">
          <FiCalendar className="text-[#042e41]" size={19} />
          <h2 className="font-bold text-[#042e41]">Training Master Plan List</h2>
          <span className="ml-auto rounded-full bg-[#e5eef2] px-2.5 py-1 text-xs font-semibold text-[#042e41]">
            {effectiveTotal}
          </span>
        </div>

        {/* Table */}
        <div
          ref={tableContainerRef}
          onScroll={() => setOpenStatusId(null)}
          className="max-h-[430px] overflow-auto"
        >
          <table className="w-full min-w-[1000px] text-left text-xs">
            <thead className="bg-[#e5eef2] text-[#042e41]">
              <tr>
                <th className="px-3 py-3">#</th>
                <th className="px-3 py-3">Training Title</th>
                <th className="px-3 py-3">Certificate Number</th>
                <th className="px-3 py-3">Dept.</th>
                <th className="px-3 py-3">Training Type</th>
                <th className="px-3 py-3">Mode</th>
                <th className="px-3 py-3">Start Date</th>
                <th className="px-3 py-3">End Date</th>
                <th className="px-3 py-3">Trainee</th>
                <th className="px-3 py-3">Trainer</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {displayedTrainings.length > 0 ? (
                displayedTrainings.map((item, index) => {
                  const rowKey = getRowKey(item);
                  const rowStatus = getRowStatus(item);
                  const isApproved = String(rowStatus).trim().toLowerCase() === 'approved';
                  const displayIndex =
                    pageSize >= 100 ? index + 1 : (currentPage - 1) * pageSize + index + 1;

                  return (
                    <tr
                      key={rowKey ?? index}
                      className={
                        isApproved
                          ? 'bg-[#ecfdf5] hover:bg-[#d1fae5] transition-colors'
                          : 'hover:bg-gray-50 transition-colors'
                      }
                    >
                      <td className="px-3 py-3 font-medium text-gray-700">{displayIndex}</td>

                      <td className="min-w-40 px-3 py-3 font-medium text-gray-800">
                        <div>{item?.TrainingTitle || '-'}</div>
                        {(item?.CertificateNumber || certNumbers[rowKey]) && (
                          <span className="inline-block mt-0.5 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                            Cert: {item?.CertificateNumber || certNumbers[rowKey]}
                          </span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3">
                        {isApproved && item?.CertificateNumber && (
                          <span className="text-xs font-medium text-[#042e41]">
                            {item?.CertificateNumber}
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">{item.DepartmentName || ''}</td>

                      <td className="px-3 py-3">
                        <span
                          className={`rounded-md px-2 py-1 font-medium ${getTypeStyle(
                            item?.TrainingType
                          )}`}
                        >
                          {item?.TrainingType || '-'}
                        </span>
                      </td>

                      <td className="px-3 py-3">{item?.TrainingMode || '-'}</td>

                      <td className="whitespace-nowrap px-3 py-3">{formatDate(item?.StartDate)}</td>

                      <td className="whitespace-nowrap px-3 py-3">{formatDate(item?.EndDate)}</td>

                      <td className="whitespace-nowrap px-3 py-3">
                        {item?.TrainedToEmployeeName || ''}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3">
                        {item?.TrainerEmployeeName || ''}
                      </td>

                      {/* Status dropdown */}
                      <td className="relative px-3 py-3">
                        <div className="relative inline-block">
                          {isApproved ? (
                            <button
                              type="button"
                              disabled
                              title="Approved status is locked and cannot be changed"
                              className="flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700 cursor-not-allowed select-none opacity-95"
                            >
                              <FiCheck size={12} className="text-green-600" />
                              Approved
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={(e) => handleToggleStatus(rowKey, index, e)}
                                className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium bg-amber-100 text-amber-700 hover:bg-amber-200 transition-colors"
                              >
                                {rowStatus}
                                {openStatusId === rowKey ? (
                                  <FiChevronUp size={12} />
                                ) : (
                                  <FiChevronDown size={12} />
                                )}
                              </button>

                              {openStatusId === rowKey && (
                                <div
                                  className={`absolute right-0 z-50 w-28 rounded-md border border-gray-200 bg-white py-1 shadow-lg ${
                                    dropdownPosition === 'up'
                                      ? 'bottom-full mb-1.5'
                                      : 'top-full mt-1.5'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onStatusChange?.(rowKey, 'Approved');
                                      setOpenStatusId(null);
                                    }}
                                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50"
                                  >
                                    <FiCheck className="text-green-600" size={14} />
                                    Approved
                                  </button>

                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onStatusChange?.(rowKey, 'Pending');
                                      setOpenStatusId(null);
                                    }}
                                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50"
                                  >
                                    <FiClock className="text-amber-600" size={14} />
                                    Pending
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1.5">
                          {/* View -> opens modal */}
                          <button
                            type="button"
                            title="View training"
                            onClick={() => setViewItem(item)}
                            className="rounded-md p-1.5 pointer text-gray-500 hover:bg-[#e5eef2] hover:text-[#042e41]"
                          >
                            <FiEye size={15} />
                          </button>

                          {/* Edit */}
                          <button
                            type="button"
                            title="Edit training"
                            onClick={() => onEdit?.(item)}
                            className="rounded-md p-1.5 pointer text-gray-500 hover:bg-[#e5eef2] hover:text-[#042e41]"
                          >
                            <FiEdit2 size={15} />
                          </button>

                          {/* Print - only for Approved */}
                          {isApproved && (
                            <button
                              type="button"
                              title={
                                downloadingCertificate === item
                                  ? 'Generating Certificate...'
                                  : 'Print Certificate'
                              }
                              disabled={Boolean(downloadingCertificate)}
                              onClick={() => handlePrintCertificate(item)}
                              className="rounded-md p-1.5 pointer text-green-600 hover:bg-green-50 hover:text-green-800 disabled:cursor-wait disabled:opacity-70"
                            >
                              {downloadingCertificate === item ? (
                                <FiLoader className="animate-spin" size={15} />
                              ) : (
                                <FiPrinter size={15} />
                              )}
                            </button>
                          )}

                          {/* Delete */}
                          <button
                            type="button"
                            title="Delete training"
                            onClick={() => onDelete?.(rowKey)}
                            className="rounded-md p-1.5 pointer text-red-500 hover:bg-red-50"
                          >
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={12} className="px-4 py-10 text-center text-gray-500">
                    No training plans found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-gray-200 bg-[#f8fafc] px-4 py-3">
          {/* Left: Entries Info & Rows-per-page */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
            <span>
              Showing <strong className="font-semibold text-gray-900">{startIndex}</strong> to{' '}
              <strong className="font-semibold text-gray-900">{endIndex}</strong> of{' '}
              <strong className="font-semibold text-gray-900">{effectiveTotal}</strong> entries
            </span>

            <div className="flex items-center gap-1.5 ml-2">
              <span className="text-gray-500">Rows:</span>
              <select
                value={pageSize >= 100 ? 100 : pageSize}
                onChange={(e) => {
                  const newSize = Number(e.target.value);
                  onPageSizeChange?.(newSize);
                  onPageChange?.(1);
                }}
                className="rounded border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 focus:border-[#042e41] focus:outline-none"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          {/* Right: Pagination Controls */}
          {pageSize >= 100 ? (
            <div className="flex items-center gap-2">
              {endIndex >= effectiveTotal && effectiveTotal > 0 && (
                <span className="text-xs text-gray-500">All records loaded</span>
              )}
              <button
                type="button"
                onClick={() => onPageSizeChange?.(pageSize + 100)}
                disabled={endIndex >= effectiveTotal || isLoading}
                title={endIndex >= effectiveTotal ? "All records loaded" : "Load next 100 rows"}
                className="flex items-center gap-1 rounded border border-[#042e41] bg-[#042e41] px-3 py-1 text-xs font-semibold !text-white shadow-sm transition hover:bg-[#06445e] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>{isLoading ? "Loading..." : "Next"}</span>
                <FiChevronRight size={13} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onPageChange?.(1)}
                disabled={currentPage <= 1 || isLoading}
                title="First Page"
                className="rounded border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                &laquo;
              </button>

              <button
                type="button"
                onClick={() => onPageChange?.(Math.max(1, currentPage - 1))}
                disabled={currentPage <= 1 || isLoading}
                title="Previous Page"
                className="flex items-center gap-1 rounded border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiChevronLeft size={13} />
                <span>Prev</span>
              </button>

              <div className="flex items-center gap-1 px-1">
                {getPageNumbers().map((p, idx) =>
                  p === "..." ? (
                    <span key={`dots-${idx}`} className="px-1 text-xs text-gray-400">
                      ...
                    </span>
                  ) : (
                    <button
                      key={p}
                      type="button"
                      onClick={() => onPageChange?.(p)}
                      disabled={isLoading}
                      className={`min-w-[28px] rounded px-2 py-1 text-xs font-semibold transition ${
                        currentPage === p
                          ? "bg-[#042e41] !text-white shadow-sm"
                          : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={() => onPageChange?.(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage >= totalPages || isLoading}
                title="Next Page"
                className="flex items-center gap-1 rounded border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Next</span>
                <FiChevronRight size={13} />
              </button>

              <button
                type="button"
                onClick={() => onPageChange?.(totalPages)}
                disabled={currentPage >= totalPages || isLoading}
                title="Last Page"
                className="rounded border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                &raquo;
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ================= VIEW MODAL ================= */}

      <Modal
        isOpen={viewItem}
        onClose={() => setViewItem(null)}
        title="Training Details"
        maxWidth="max-w-5xl"
      >
        <div className="px-5 py-4">
          <DetailSection title="Basic Information">
            <Detail label="Training Title" value={viewItem?.TrainingTitle} />
            <Detail label="Training Type" value={viewItem?.TrainingType} />
            <Detail label="Training Mode" value={viewItem?.TrainingMode} />
            <Detail label="Category" value={viewItem?.CategoryName} />
            <Detail label="Priority" value={viewItem?.TrainingPriority} />
            <Detail label="Status" value={getRowStatus(viewItem)} />
            <Detail label="Plan Year" value={viewItem?.PlanYear} />
            <Detail label="Department" value={viewItem?.DepartmentName} />
            <Detail
              label="Certificate No."
              value={
                viewItem?.CertificateNumber ||
                viewItem?.CertificateNo ||
                viewItem?.certificateNo ||
                (viewItem ? certNumbers[getRowKey(viewItem)] : null) ||
                '-'
              }
            />
            {/* <Detail label="Branch ID" value={viewItem?.BranchId} />
            <Detail label="Company ID" value={viewItem?.CompanyId} /> */}
          </DetailSection>

          <DetailSection title="Schedule & Duration">
            <Detail label="Start Date" value={formatDate(viewItem?.StartDate)} />
            <Detail label="End Date" value={formatDate(viewItem?.EndDate)} />
            <Detail
              label="Training Duration"
              value={`${viewItem?.TrainingDuration} ${viewItem?.DurationUnit}`}
            />
            {/* <Detail label="Duration Unit" value={viewItem?.DurationUnit} /> */}
            <Detail label="Location / Venue" value={viewItem?.LocationVenue || ''} />
          </DetailSection>

          <DetailSection title="People">
            <Detail label="Trainer Name" value={viewItem?.TrainerEmployeeName || '-'} />
            <Detail label="Trainee Name" value={viewItem?.TrainedToEmployeeName || '-'} />
            <Detail label="Approved By" value={viewItem?.ApprovedByEmployeeName || '-'} />
            <Detail
              label="Approved Date"
              value={viewItem?.ApprovedDate ? formatDate(viewItem?.ApprovedDate) : '-'}
            />
          </DetailSection>

          <DetailSection title="Description & Notes">
            <Detail label="Training Description" value={viewItem?.TrainingDescription || '-'} />
            <Detail label="Training Objectives" value={viewItem?.TrainingObjectives || '-'} />
            <Detail label="Prerequisite" value={viewItem?.Prerequisite || '-'} />
            <Detail
              label="Post Training Evaluation"
              value={viewItem?.PostTrainingEvaluation || '-'}
            />
            <Detail label="Remarks" value={viewItem?.Remarks || '-'} />
            <Detail label="Target Audience" value={viewItem?.TargetAudience || '-'} />
            <Detail label="Training Provider" value={viewItem?.TrainingProvider || '-'} />
          </DetailSection>

          <DetailSection title="Settings">
            <Detail
              label="Assessment Required"
              value={viewItem?.AssessmentRequired ? 'Yes' : 'No'}
            />
            <Detail
              label="Certification Required"
              value={viewItem?.CertificationRequired ? 'Yes' : 'No'}
            />
            <Detail
              label="Employee Selection Type"
              value={viewItem?.EmployeeSelectionType || '-'}
            />
            <Detail
              label="Is Existing Employee"
              value={viewItem?.IsExistingEmployee ? 'Yes' : 'No'}
            />
            <Detail label="Estimated Cost" value={viewItem?.EstimatedCost ?? 0} />
            <Detail label="Active" value={viewItem?.IsActive ? 'Yes' : 'No'} />
          </DetailSection>

          {/* Modules */}
          {Array.isArray(viewItem?.Modules) && viewItem?.Modules.length > 0 && (
            <div className="mt-4">
              <h4 className="mb-2 text-sm font-semibold text-[#042e41]">
                Modules ({viewItem?.Modules.length})
              </h4>
              <div className="space-y-2">
                {viewItem?.Modules.map((mod, i) => (
                  <div
                    key={mod?.PlanModuleId ?? i}
                    className="rounded-lg border border-gray-200 bg-gray-50 p-3"
                  >
                    <p className="text-xs font-semibold text-gray-800">
                      {mod?.ModuleTopic || 'Untitled Module'}
                    </p>
                    <p className="mt-1 text-xs text-gray-600">
                      {mod?.Description || 'No description'}
                    </p>
                    <p className="mt-1 text-[11px] text-gray-500">
                      Duration: {mod?.DurationHours ?? 0} hrs | Display Order:{' '}
                      {mod?.DisplayOrder ?? '-'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}

/* ---------- Small presentational helpers ---------- */

function DetailSection({ title, children }) {
  return (
    <div className="mt-4 first:mt-0">
      <h4 className="mb-2 text-sm font-semibold text-[#042e41]">{title}</h4>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2">
      <p className="text-[11px] uppercase tracking-wide text-gray-500 whitespace-nowrap">{label}</p>
      <p className="mt-0.5 text-xs font-medium text-gray-800 ">
        {value === null || value === undefined || value === '' ? '-' : String(value)}
      </p>
    </div>
  );
}

export default TrainingPlanTable;
