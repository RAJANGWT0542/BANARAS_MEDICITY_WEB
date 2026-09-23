import React, { useState, useEffect } from 'react';

function RecentAppliedLeave({ data }) {
  console.log('leave:', data);

  const normalizeData = (items) => {
    if (!items) return [];
    return items.map((item) => ({
      ...item,
      id: item.ApplicationId || item.LeaveApplicationId,
      leaveTypeId: item.LeaveTypeId,
      status: item.Status,
      employeeName: item.EmployeeName,
      employeeCode: item.EmployeeCode,
      fromDate: item.FromDate,
      toDate: item.ToDate,
      totalDays: item.TotalDays,
      appliedDate: item.AppliedDate,
      approvedDate: item.ApprovedDate,
      approvedBy: item.ApprovedBy,
      approvalRemarks: item.ApprovalRemarks,
      profileImage: item.ProfileImageBase64,
      applicationType: item.ApplicationType,
    }));
  };

  const leaveData = normalizeData(data?.data || data || []);
  const totalItems = leaveData.length;

  // ✅ Responsive visible count (mobile → tablet → desktop → large desktop)
  const [visibleCount, setVisibleCount] = useState(4);
  useEffect(() => {
    const updateVisibleCount = () => {
      const width = window.innerWidth;
      if (width < 480) setVisibleCount(1);
      else if (width < 768) setVisibleCount(1);
      else if (width < 1024) setVisibleCount(2);
      else if (width < 1440) setVisibleCount(3);
      else setVisibleCount(4);
    };
    updateVisibleCount();
    window.addEventListener('resize', updateVisibleCount);
    return () => window.removeEventListener('resize', updateVisibleCount);
  }, []);

  const getLeaveTypeName = (id) => {
    const types = {
      1: 'Casual Leave',
      2: 'Sick Leave',
      3: 'Annual Leave',
      4: 'Maternity Leave',
      5: 'Paternity Leave',
      6: 'Compensatory Leave',
      7: 'Unpaid Leave',
    };
    return types[id] || (id ? `Type ${id}` : '—');
  };

  const getStatusStyles = (status) => {
    const map = {
      Pending: {
        bg: 'bg-yellow-100',
        text: 'text-yellow-800',
        border: 'border-yellow-200',
        dot: 'bg-yellow-500',
      },
      Approved: {
        bg: 'bg-green-100',
        text: 'text-green-800',
        border: 'border-green-200',
        dot: 'bg-green-500',
      },
      Rejected: {
        bg: 'bg-red-100',
        text: 'text-red-800',
        border: 'border-red-200',
        dot: 'bg-red-500',
      },
      Cancelled: {
        bg: 'bg-gray-100',
        text: 'text-gray-800',
        border: 'border-gray-200',
        dot: 'bg-gray-500',
      },
    };
    return map[status] || map['Cancelled'];
  };


  const formatDateTime = (dateString) => {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // ✅ Responsive gap between cards
  const [gap, setGap] = useState(20);
  useEffect(() => {
    const updateGap = () => {
      const width = window.innerWidth;
      if (width < 640) setGap(12);
      else if (width < 1024) setGap(16);
      else setGap(20);
    };
    updateGap();
    window.addEventListener('resize', updateGap);
    return () => window.removeEventListener('resize', updateGap);
  }, []);

  const [isPaused, setIsPaused] = useState(false);
  const duration = Math.min(60, Math.max(15, totalItems * 3.5));

  if (totalItems === 0) {
    return (
      <div className="w-full mx-auto p-3 sm:p-4">
        <div className="text-center py-8 sm:py-12 bg-gray-50 rounded-xl border border-gray-200">
          <svg
            className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h3 className="mt-2 text-xs sm:text-sm font-medium text-gray-900">
            No applications
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-gray-500">
            No leave applications found.
          </p>
        </div>
      </div>
    );
  }

  const renderCard = (leave) => {
    const statusStyle = getStatusStyles(leave.status);

    return (
      <div
        className="flex-shrink-0"
        style={{
          width: `calc((100% - ${(visibleCount - 1) * gap}px) / ${visibleCount})`,
          marginRight: `${gap}px`,
        }}
      >
        {/* ✅ Responsive height — smaller on mobile, taller on desktop */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-md sm:shadow-lg border border-gray-100 hover:shadow-xl sm:hover:shadow-2xl transition-shadow duration-300 overflow-hidden flex flex-col h-44 sm:h-40 md:h-40">
          {/* Status bar */}
          <div
            className={`px-2.5 sm:px-4 py-1.5 sm:py-2 flex items-center justify-between border-b ${statusStyle.bg} ${statusStyle.border} flex-shrink-0 gap-2`}
          >
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full flex-shrink-0 ${statusStyle.dot}`} />
              <span
                className={`text-[10px] sm:text-xs font-semibold uppercase tracking-wide truncate ${statusStyle.text}`}
              >
                {leave.status || 'Unknown'}
              </span>
            </div>
            {leave.applicationType && (
              <span className="text-[9px] sm:text-[10px] font-medium text-gray-500 bg-white/60 px-1.5 sm:px-2 py-0.5 rounded-full border border-gray-200 whitespace-nowrap flex-shrink-0">
                {leave.applicationType}
                <span className="text-gray-800 text-[10px] sm:text-xs ml-1 sm:ml-1.5">
                  {leave.totalDays || 0}
                </span>
              </span>
            )}
          </div>

          {/* Card Body */}
          <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between overflow-hidden">
            <div>
              <div className="flex items-start gap-2 sm:gap-3 mb-1.5 sm:mb-2">
                {/* Avatar */}
                <div className="flex-shrink-0">
                  {leave.profileImage ? (
                    <img
                      src={`data:image/jpeg;base64,${leave.profileImage}`}
                      alt={leave.employeeName}
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border-2 border-gray-200 shadow-sm"
                    />
                  ) : (
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#042E41]/10 flex items-center justify-center textColor text-xs sm:text-sm font-bold shadow-sm">
                      {leave.employeeName?.charAt(0) || 'U'}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs sm:text-sm font-semibold text-gray-900 truncate leading-tight">
                    {leave.employeeName || 'Unknown Employee'}
                  </h3>
                  <p className="text-[10px] sm:text-xs text-gray-500 truncate">
                    {leave.employeeCode || `EMP-${leave.EmployeeId}`}
                  </p>
                  {leave.leaveTypeId && (
                    <span className="inline-block mt-0.5 text-[9px] sm:text-[10px] font-medium text-blue-700 bg-blue-50 px-1.5 sm:px-2 py-0.5 rounded-full border border-blue-100 truncate max-w-full">
                      {getLeaveTypeName(leave.leaveTypeId)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom section */}
            <div>
              {leave.appliedDate && (
                <div className="flex items-center justify-between text-[10px] sm:text-xs text-gray-500 border-t border-gray-100 pt-1.5 sm:pt-2">
                  <div className="flex items-center gap-1 truncate w-full">
                    <span className="font-medium text-gray-700 flex-shrink-0">
                      Applied
                    </span>
                    <span className="text-gray-500 truncate">
                      {formatDateTime(leave.appliedDate)}
                    </span>
                  </div>
                </div>
              )}

              {/* Remarks */}
              {(leave.approvalRemarks ||
                (leave.approvedBy && leave.status === 'Approved') ||
                (leave.status === 'Rejected' && leave.approvedDate)) && (
                <div className="mt-1 sm:mt-1.5 p-1.5 sm:p-2 bg-gray-50 rounded-md sm:rounded-lg border border-gray-100 text-[10px] sm:text-xs text-gray-600 space-y-0.5 leading-tight overflow-hidden max-h-14 sm:max-h-16">
                  {leave.approvalRemarks && (
                    <p className="line-clamp-2">
                      <span className="font-medium text-gray-700">Remarks:</span>{' '}
                      {leave.approvalRemarks}
                    </p>
                  )}
                  {leave.approvedBy && leave.status === 'Approved' && (
                    <p className="flex items-center gap-1 text-green-700 text-[10px] sm:text-xs truncate">
                      <svg
                        className="w-3 h-3 flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="truncate">
                        Approved on {formatDateTime(leave.approvedDate)}
                      </span>
                    </p>
                  )}
                  {leave.status === 'Rejected' && leave.approvedDate && (
                    <p className="flex items-center gap-1 text-red-600 text-[10px] sm:text-xs truncate">
                      <svg
                        className="w-3 h-3 flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                      <span className="truncate">
                        Rejected on {formatDateTime(leave.approvedDate)}
                      </span>
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const duplicatedItems = [...leaveData, ...leaveData];

  return (
    <div className="w-full mx-auto px-2 sm:px-3 md:px-4 ">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-0 mb-4 sm:mb-6">
        <div>
          <h1 className="text-sm sm:text-base md:text-md font-bold text-gray-800 tracking-tight">
            Recent Leave Applications
          </h1>
          <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">
            Showing {totalItems} application{totalItems !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      <div
        className="relative overflow-hidden -mx-2 sm:-mx-3 md:-mx-4 px-2 sm:px-3 md:px-4"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        <div
          className="flex"
          style={{
            animation: `scroll ${duration}s linear infinite`,
            animationPlayState: isPaused ? 'paused' : 'running',
          }}
        >
          {duplicatedItems.map((leave, index) => (
            <React.Fragment key={`${leave.id}-${index}`}>
              {renderCard(leave)}
            </React.Fragment>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}

export default RecentAppliedLeave;