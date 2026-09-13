import React from 'react';
import { SearchX, RefreshCw, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const NoDataFound = ({
  title = 'No Data Found',
  message = "We couldn't find any data to display at the moment.",
  showHomeButton = true,
  showRefreshButton = true,
  onRefresh,
}) => {
  const navigate = useNavigate();

  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh();
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-10 ">
      <div className="w-full max-w-md text-center">
        {/* Illustration */}
        <div className="relative mx-auto mb-6 w-28 h-28">
          <div
            className="absolute inset-0 rounded-full opacity-10"
            style={{ backgroundColor: '#042E41' }}
          />

          <div
            className="relative w-28 h-28 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: '#ffffff',
              border: '2px solid #042E41',
            }}
          >
            <SearchX size={48} strokeWidth={1.5} style={{ color: '#042E41' }} />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl font-bold mb-3" style={{ color: '#042E41' }}>
          {title}
        </h1>

        {/* Message */}
        <p className="text-sm sm:text-base text-gray-500 leading-relaxed mb-7">{message}</p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          {showRefreshButton && (
            <button
              type="button"
              onClick={handleRefresh}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-white font-medium text-sm transition-all duration-200 hover:opacity-90 active:scale-95 shadow-sm"
              style={{ backgroundColor: '#042E41' }}
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          )}

          {showHomeButton && (
            <button
              type="button"
              onClick={() => navigate('/kaizen/user-dashboard')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-medium text-sm transition-all duration-200 hover:bg-gray-100 active:scale-95"
              style={{
                color: '#042E41',
                border: '1px solid #042E41',
              }}
            >
              <Home size={17} />
              Go Home
            </button>
          )}
        </div>

        {/* Company Branding */}
        <div className="mt-10 pt-5 border-t border-gray-200">
          <p className="text-sm font-semibold" style={{ color: '#042E41' }}>
            Gravity Web Technologies
          </p>

          <p className="text-xs text-gray-400 mt-1">Technology that moves your business forward</p>
        </div>
      </div>
    </div>
  );
};

export default NoDataFound;
