import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MdArrowBack } from 'react-icons/md';
import { formatDistanceToNow, parseISO } from 'date-fns';

function ViewAllRecentActivity() {
  const location = useLocation();
  const navigate = useNavigate();

  const recentApiData = location.state?.recentApiData;

  const timeAgo = (date) => {
    if (!date) return '';

    try {
      return formatDistanceToNow(parseISO(date), {
        addSuffix: true,
      });
    } catch {
      return date;
    }
  };

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }, []);

  return (
    <div className="flex flex-col ">
      {/* ===== STICKY HEADER ===== */}
      <div className="sticky top-0 z-50  ">
        <div className="mx-auto flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full border border-gray-200 bg-white text-[#042E41] hover:bg-[#042E41] hover:text-white hover:border-[#042E41] transition-all duration-200 shadow-sm hover:shadow-md flex-shrink-0"
            title="Go Back"
          >
            <MdArrowBack size={20} />
          </button>

          <div>
            <h1 className="text-md sm:text-md font-bold text-[#042E41]">Recent Activity</h1>
            <p className="text-xs sm:text-sm text-gray-500">View all recent activities</p>
          </div>

          <div className="ml-auto cardBorder text-xs sm:text-sm text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
            {recentApiData?.length || 0} items
          </div>
        </div>
      </div>

      {/* ===== SCROLLABLE CONTENT ===== */}
      <div className="flex-1 overflow-y-auto mt-2 ">
        <div className="mx-auto space-y-2">
          {recentApiData?.length > 0 ? (
            recentApiData.map((item, index) => (
              <div
                key={item?.id || index}
                className="flex items-center gap-3 p-3 sm:p-4 bg-white rounded-xl border border-gray-200 hover:border-[#042E41]/30 hover:shadow-md transition-all duration-200"
              >
                {/* Avatar */}
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#042E41] flex items-center justify-center text-white text-xs sm:text-sm font-semibold flex-shrink-0">
                  <span className="text-white">
                    {item?.userName?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm sm:text-base font-semibold text-[#042E41] truncate">
                    {item?.userName || 'User'}
                  </p>

                  <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-xs sm:text-sm text-gray-500">
                    <span className="text-gray-700 font-medium">{item?.title || 'Activity'}</span>
                    <span className="text-gray-300">•</span>
                    <span className="text-gray-400">{timeAgo(item?.createdAt)}</span>
                  </div>
                </div>

                {/* Optional: Activity type badge */}
                <div className="hidden sm:flex items-center">
                  {item?.title?.toLowerCase()?.includes('login') && (
                    <span className="text-xs bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full">
                      Login
                    </span>
                  )}
                  {item?.title?.toLowerCase()?.includes('logout') && (
                    <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full">
                      Logout
                    </span>
                  )}
                  {item?.title?.toLowerCase()?.includes('case') && (
                    <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                      Case
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-16 sm:py-20 bg-white rounded-xl border border-gray-200">
              <div className="text-5xl mb-4">📭</div>
              <p className="text-gray-400 text-base sm:text-lg font-medium">
                No recent activity found.
              </p>
              <p className="text-gray-300 text-sm mt-1">Your activities will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ViewAllRecentActivity;
