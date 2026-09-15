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
    <div className="flex items-center justify-center  ">
      <div className="w-full max-w-md text-center">
        <h1 className="text-md sm:text-lg font-bold mb-3" style={{ color: '#042E41' }}>
          {title}
        </h1>
        <div className="">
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
