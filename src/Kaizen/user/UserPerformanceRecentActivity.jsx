import React, { useEffect, useState } from 'react';
import { getUserrecentActivityApi } from '../../../Api/kaizen';
import { useKAuth } from '../../../hook/KAuthContext';
import { MdHistory, MdChevronRight } from 'react-icons/md';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { FaRegClock } from 'react-icons/fa6';
import { Link } from 'react-router-dom';

function UserPerformanceRecentActivity() {
  const { Kuser } = useKAuth();
  const userId = Kuser?.id || 0;
  const [recentApiData, setRecentApiData] = useState([]);

  const timeAgo = (date) => {
    if (!date) return '';
    try {
      return formatDistanceToNow(parseISO(date), { addSuffix: true });
    } catch {
      return date;
    }
  };

  const displayData = recentApiData?.slice(0, 5) || [];

  useEffect(() => {
    if (userId) {
      getUserRecentActivity();
    }
  }, []);

  const getUserRecentActivity = async () => {
    try {
      const response = await getUserrecentActivityApi(userId);
      console.log('recenct actuovty', response);
      setRecentApiData(response?.data);
    } catch (error) {
      console.log('error recent ', error);
    }
  };
  return (
    <div className="mt-2  p-2 cardBorder">
      {/* <div className='flex flex-row justify-between items-center'>
                <div className='flex flex-row justify-start items-center gap-1'>
                    <MdHistory size={18} />
                    <span className='textColor text-md '>Recent Activity</span>
                </div>
                <span className='pointer text-blue-500 hover:text-blue-600'>View All</span>
            </div> */}

      <div className="recent-activity-card">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-[#042E41] flex items-center gap-2">
            <FaRegClock size={18} className="text-[#042E41]" />
            Recent Activity
          </h3>
          <Link
            state={{ recentApiData }}
            to="/kaizen/user-recent-activity"
            className="text-xs text-[#042E41] hover:underline flex items-center gap-1"
          >
            View All <MdChevronRight size={14} />
          </Link>
        </div>

        {/* List */}
        <div className="space-y-2">
          {displayData.map((item) => (
            <div
              key={item.id || Math.random()}
              className="flex items-center gap-3 p-2 rounded-lg border border-gray-200 hover:border-[#042E41]/30 hover:shadow-sm transition-all"
            >
              {/* Avatar */}
              <div className="w-9 h-9 rounded-full bgColor flex items-center justify-center text-white text-xs font-semibold shrink-0">
                <span className="text-white"> {item?.userName?.charAt(0) || 'U'}</span>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium md:font-bold textColor truncate">
                  <span>{item?.userName || 'User'}</span>
                </p>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span> {item?.title || 'Activity'}</span>

                  <span>{timeAgo(item?.createdAt)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Show if more than 5 */}
        {recentApiData?.length > 5 && (
          <div className="text-center text-xs text-gray-400 mt-2 pt-2 border-t border-gray-100">
            + {recentApiData.length - 5} more
          </div>
        )}
      </div>
    </div>
  );
}

export default UserPerformanceRecentActivity;
