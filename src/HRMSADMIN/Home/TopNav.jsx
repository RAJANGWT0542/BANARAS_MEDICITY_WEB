import React, { useEffect, useState } from 'react';
import { Menu, Bell, User } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { getEmployeeLeaveApplications } from '../../app/features/LeaveRequest/leaveApplicationsSlice';
import { useAuth } from '../../../hook/AuthContext';
import { Link } from 'react-router-dom';
import { FcLeave } from 'react-icons/fc';
import { FaLaptop } from 'react-icons/fa';
import { getEmployeeDeatilsByEmployeeId, getEmployeeWorkFromHomeApplication } from '../../../Api/hrms';

function TopNav({ isCollapsed, setIsCollapsed }) {
  const dispatch = useDispatch();
  const { fromDate, toDate, refreshKey, profileData, setProfileData, user } = useAuth();
  const employeeId = user?.EmployeeId;
  const [wfhRead, setWfhRead] = useState(null);

  const { data } = useSelector((state) => state.leaveApplications);

  // Fetch leave applications
  useEffect(() => {
    if (employeeId) {
      getEmployeeProfileData();
      dispatch(
        getEmployeeLeaveApplications({
          fromDate: fromDate,
          toDate: toDate,
          pageNumber: 1,
          pageSize: 50,
        })
      );
      getAllWFHApplication();
    }
  }, [dispatch, refreshKey, employeeId]);

  const getAllWFHApplication = async () => {
    const paylod = {
      appliedFromDate: fromDate,
      appliedToDate: toDate,
    };
    try {
      const response = await getEmployeeWorkFromHomeApplication(paylod);
      // console.log("wfh:", response)
      const unreadCount = response?.data?.filter((item) => item.IsRead === false).length || 0;
      setWfhRead(unreadCount);
    } catch (error) {
      console.log('wfh error:', error);
    }
  };

  const getEmployeeProfileData = async () => {
    try {
      const response = await getEmployeeDeatilsByEmployeeId(employeeId);
      console.log('profile data:', response);
      if (response.status === 1) {
        setProfileData(response?.data?.employee);
      }
    } catch (error) {
      console.log('profile data error', error);
    }
  };

  const unreadLeaveCount = data?.records?.filter((item) => item.IsRead === false).length || 0;
  return (
    <div className="h-full bg-white border-b border-gray-200 px-4 flex items-center justify-end shadow-sm transition-all duration-300">
      {/* Right */}
      <div className="flex items-center gap-4">

        <button className='addButton px-4 py-2'>
          download Attendance report
        </button>
        <Link
          to="/work-from-home-applications"
          className="relative p-2 rounded-full bgColor text-gray-600 transition-colors pointer"
        >
          <FaLaptop size={20} color="white" />

          {wfhRead > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold border-2 border-white">
              {wfhRead > 99 ? '99+' : wfhRead}
            </span>
          )}
        </Link>
        {/* Notification */}
        <Link
          to="/employee-leave-application"
          className="relative p-2 rounded-full bgColor text-gray-600 transition-colors pointer"
          aria-label="Notifications"
        >
          <FcLeave size={20} color="white" />
          {/* Unread Badge */}
          {unreadLeaveCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
              {unreadLeaveCount > 99 ? '99+' : unreadLeaveCount}
            </span>
          )}
        </Link>

        {/* User */}
        <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold cursor-pointer overflow-hidden">
          {profileData?.ProfileImage ? (
            <img
              src={
                profileData.ProfileImage.startsWith('data:image')
                  ? profileData.ProfileImage
                  : `data:image/jpeg;base64,${profileData.ProfileImage}`
              }
              alt={profileData?.FirstName || 'Profile'}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{profileData?.FirstName?.charAt(0)?.toUpperCase() || 'U'}</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default TopNav;
