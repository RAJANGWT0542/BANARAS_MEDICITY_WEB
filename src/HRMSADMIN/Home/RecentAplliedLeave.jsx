import React, { useState, useEffect } from 'react';

function RecentAppliedLeave({ data }) {
  console.log("leave:", data);

  // Normalize data (supports both old and new field names)
  const normalizeData = (items) => {
    if (!items) return [];
    return items.map(item => ({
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

  // Responsive visible count
  const [visibleCount, setVisibleCount] = useState(4);
  useEffect(() => {
    const updateVisibleCount = () => {
      const width = window.innerWidth;
      if (width < 640) setVisibleCount(1);
      else if (width < 1024) setVisibleCount(2);
      else setVisibleCount(4);
    };
    updateVisibleCount();
    window.addEventListener('resize', updateVisibleCount);
    return () => window.removeEventListener('resize', updateVisibleCount);
  }, []);

  // Helper functions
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
      'Pending': { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200', dot: 'bg-yellow-500' },
      'Approved': { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200', dot: 'bg-green-500' },
      'Rejected': { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200', dot: 'bg-red-500' },
      'Cancelled': { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-200', dot: 'bg-gray-500' },
    };
    return map[status] || map['Cancelled'];
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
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

  // Marquee animation parameters
  const gap = 20;
  const [isPaused, setIsPaused] = useState(false);
  const duration = Math.max(15, totalItems * 3.5);

  if (totalItems === 0) {
    return (
      <div className="w-full mx-auto p-4">
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No applications</h3>
          <p className="mt-1 text-sm text-gray-500">No leave applications found.</p>
        </div>
      </div>
    );
  }

  // Card with fixed aspect ratio 2:1 (width = 2x, height = x)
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
        <div
          className="bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-2xl transition-shadow duration-300 overflow-hidden flex flex-col"
          style={{ aspectRatio: '2 / 1' }} // Forces width:height = 2:1
        >
          {/* Status bar – top accent */}
          <div className={`px-4 py-1.5 flex items-center justify-between border-b ${statusStyle.bg} ${statusStyle.border} flex-shrink-0`}>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${statusStyle.dot}`} />
              <span className={`text-[10px] font-semibold uppercase tracking-wide ${statusStyle.text}`}>
                {leave.status || 'Unknown'}
              </span>
            </div>
            {leave.applicationType && (
              <span className="text-[9px] font-medium text-gray-500 bg-white/50 px-2 py-0.5 rounded-full border border-gray-200">
                {leave.applicationType}
              </span>
            )}
          </div>

          {/* Card Body – fills remaining space with flex-1 */}
          <div className="p-3 flex-1 flex flex-col justify-between overflow-hidden">
            {/* Top section: employee info + dates */}
            <div>
              <div className="flex items-start gap-3 mb-2">
                <div className="flex-shrink-0">
                  {leave.profileImage ? (
                    <img
                      src={`data:image/jpeg;base64,${leave.profileImage}`}
                      alt={leave.employeeName}
                      className="w-9 h-9 rounded-full object-cover border-2 border-gray-200 shadow-sm"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center text-blue-700 text-sm font-bold shadow-sm">
                      {leave.employeeName?.charAt(0) || 'U'}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 truncate leading-tight">
                    {leave.employeeName || 'Unknown Employee'}
                  </h3>
                  <p className="text-[10px] text-gray-500 truncate">
                    {leave.employeeCode || `EMP-${leave.EmployeeId}`}
                  </p>
                  <span className="inline-block mt-0.5 text-[9px] font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                    {getLeaveTypeName(leave.leaveTypeId)}
                  </span>
                </div>
              </div>

              {/* Date info – compact */}
              <div className="flex items-center gap-3 text-xs text-gray-700 mb-1">
                <div className="flex items-center">
                  <svg className="w-3.5 h-3.5 text-gray-400 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span><span className="font-medium">From</span> {formatDate(leave.fromDate)}</span>
                </div>
                <div className="flex items-center">
                  <svg className="w-3.5 h-3.5 text-gray-400 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span><span className="font-medium">To</span> {formatDate(leave.toDate)}</span>
                </div>
              </div>
            </div>

            {/* Bottom section: stats + remarks */}
            <div>
              {/* Stats row */}
              <div className="flex items-center justify-between text-[10px] text-gray-500 border-t border-gray-100 pt-1.5">
                <div className="flex items-center gap-1">
                  <span className="font-medium text-gray-700">Days</span>
                  <span className="bg-gray-100 px-1.5 py-0.5 rounded-full font-semibold text-gray-800 text-[10px]">
                    {leave.totalDays || 0}
                  </span>
                </div>
                <div className="flex items-center gap-1 truncate max-w-[130px]">
                  <span className="font-medium text-gray-700">Applied</span>
                  <span className="text-gray-500 truncate">
                    {formatDateTime(leave.appliedDate)}
                  </span>
                </div>
              </div>

              {/* Remarks & approvals – only if present, compact */}
              {(leave.approvalRemarks || (leave.approvedBy && leave.status === 'Approved') || (leave.status === 'Rejected' && leave.approvedDate)) && (
                <div className="mt-1.5 p-1.5 bg-gray-50 rounded-lg border border-gray-100 text-[10px] text-gray-600 space-y-0.5 leading-tight">
                  {leave.approvalRemarks && (
                    <p><span className="font-medium text-gray-700">Remarks:</span> {leave.approvalRemarks}</p>
                  )}
                  {leave.approvedBy && leave.status === 'Approved' && (
                    <p className="flex items-center gap-1 text-green-700">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Approved on {formatDateTime(leave.approvedDate)}
                    </p>
                  )}
                  {leave.status === 'Rejected' && leave.approvedDate && (
                    <p className="flex items-center gap-1 text-red-600">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Rejected on {formatDateTime(leave.approvedDate)}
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800 tracking-tight">
            Recent Leave Applications
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Showing {totalItems} application{totalItems !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full border border-blue-100 shadow-sm">
          <span className="text-blue-700 text-sm font-medium">Total</span>
          <span className="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
            {totalItems}
          </span>
        </div>
      </div>

      {/* Marquee container */}
      <div
        className="relative overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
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

      {/* Footer */}
      <div className="mt-6 text-center text-xs text-gray-400 border-t border-gray-100 pt-4">
        Hover to pause • {totalItems} application{totalItems !== 1 ? 's' : ''} in total
      </div>

      <style>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}

export default RecentAppliedLeave;