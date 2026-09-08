import React, { useEffect, useState } from 'react'
import { getLatestRecentAppliedLeave, getTodayEmployeeDetailsApi } from '../../../Api/hrms';
import { useAuth } from '../../../hook/AuthContext';
import { Link } from 'react-router-dom';
import EmployeeBirthday from '../Dashboard/EmployeeBirthday';
import QuickOverview from '../Dashboard/QuickOverview';
import GlobalLoader from '../../components/GlobalLoader';
import AttendanceDonutChart from '../../AttendanceDonutChart';
import UpcommingHolidays from '../Dashboard/UpcommingHolidays';
import RecentAplliedLeave from './RecentAplliedLeave';

function AdminDashboard() {
  const { user } = useAuth()
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentLeaveData, setRecentLeaveData] = useState([])

  // console.log("User in AdminDashboard.jsx:", user);

  const payload = {
    "companyId": companyId,
    "branchId": branchId
  }


  useEffect(() => {
    getEmployeeDetails();
    getRecetLeave()
  }, [companyId, branchId]);

  const getEmployeeDetails = async () => {
    try {
      setLoading(true);
      const response = await getTodayEmployeeDetailsApi(payload);
      // console.log("Employee Details:", response);
      if (response?.data) {
        setDashboardData(response.data);
      }
    } catch (error) {
      console.error("Error fetching employee details:", error);
    } finally {
      setLoading(false);
    }
  }

  const getRecetLeave = async () => {
    try {
      const response = await getLatestRecentAppliedLeave(companyId, branchId)
      console.log("recent app:", response)
      setRecentLeaveData(response.data)
    } catch (error) {
      console.log('error', error)
    }
  }

  if (loading) {
    return <GlobalLoader fullScreen message="Loading dashboard..." />;
  }

  return (
    <div className=" mx-auto">

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-2">
        {/* Total Employees */}
        <Link
          to="/today-all-employee"
          className="group relative overflow-hidden rounded-lg bg-gradient-to-r from-[#3ca1b1] via-[#66dfd7] to-[#4dcfb1b3] text-white shadow-md hover:shadow-lg transition-all duration-300"
        >
          {/* Curved background */}
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110" />
          <div className="relative z-10 flex min-h-[145px] items-center justify-between px-6 py-5">
            {/* Left */}
            <div>
              <p className="text-sm font-bold text-white/80 uppercase tracking-wide">
                Total Employees
              </p>

              <p className="mt-2 text-xl font-semibold leading-none">
                {dashboardData?.TotalEmployees || 0}
              </p>
            </div>

            {/* Right Icon */}
            <div className="rounded-full bg-white/15 p-3 backdrop-blur-sm">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
          </div>
        </Link>


        {/* Present Today */}
        <Link
          to="/today-present-employee"
          className="group relative overflow-hidden rounded-lg bg-gradient-to-r from-[#3bf6dd] via-[#25eb9f] to-[#1dd874] text-white shadow-md hover:shadow-lg transition-all duration-300"
        >
          {/* Curved background */}
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110" />
          <div className="relative z-10 flex min-h-[145px] items-center justify-between px-6 py-5">
            {/* Left */}
            <div>
              <p className="text-sm font-bold text-white/80 uppercase tracking-wide">
                Present Today
              </p>

              <p className="mt-2 text-xl font-semibold leading-none">
                {dashboardData?.PresentToday || 0}
              </p>
            </div>

            {/* Icon */}
            <div className="rounded-full bg-white/15 p-3 backdrop-blur-sm">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </Link>


        {/* Absent Today */}
        <Link
          to="/today-absent-employee"
          className="group relative overflow-hidden rounded-lg bg-gradient-to-r from-[#ef4444a4] via-[#dc26269e] to-[#b91c1cb5] text-white shadow-md hover:shadow-lg transition-all duration-300"
        >
          {/* Curved background */}
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110" />

          <div className="relative z-10 flex min-h-[145px] items-center justify-between px-6 py-5">

            {/* Left */}
            <div>
              <p className="text-sm font-bold text-white/80 uppercase tracking-wide">
                Absent Today
              </p>

              <p className="mt-2 text-xl font-semibold leading-none">
                {dashboardData?.AbsentToday || 0}
              </p>
            </div>

            {/* Icon */}
            <div className="rounded-full bg-white/15 p-3 backdrop-blur-sm">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </Link>


        {/* On Leave */}
        <Link
          to="/today-onleave-employee"
          className="group relative overflow-hidden rounded-lg bg-gradient-to-r from-[#f59f0bbd] via-[#f97416b9] to-[#ea5a0cb7] text-white shadow-md hover:shadow-lg transition-all duration-300"
        >
          {/* Curved background */}
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110" />

          <div className="relative z-10 flex min-h-[145px] items-center justify-between px-6 py-5">

            {/* Left */}
            <div>
              <p className="text-sm font-bold text-white/80 uppercase tracking-wide">
                On Leave
              </p>

              <p className="mt-2 text-xl font-semibold leading-none">
                {dashboardData?.OnLeave || 0}
              </p>
            </div>

            {/* Icon */}
            <div className="rounded-full bg-white/15 p-3 backdrop-blur-sm">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </Link>

      </div>

      {/* Additional Stats / Chart Section */}
      {/* <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6 border">
        <AttendanceDonutChart
          dashboardData={dashboardData}
        />

        <QuickOverview dashboardData={dashboardData} />
      </div> */}
      <div className='flex flex-col gap-4 pb-10'>
        <EmployeeBirthday />
        <UpcommingHolidays />
        <RecentAplliedLeave data={recentLeaveData} />
      </div>

    </div >
  )
}

export default AdminDashboard