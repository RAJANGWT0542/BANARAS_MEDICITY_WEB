// UserCaseDashboard.jsx
import React from 'react';
import { Briefcase, CheckCircle, Clock, AlertCircle, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

function UserCaseDashboard({ data }) {
  const result = data?.data?.result || {};
  const {
    totalCaseAssigned = 0,
    casesCompleted = 0,
    caseInProgress = 0,
    pendingCases = 0,
  } = result;

  const completionPercentage =
    totalCaseAssigned > 0 ? Math.round((casesCompleted / totalCaseAssigned) * 100) : 0;

  return (
    // The entire card now uses the gradient class
    <div className="">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-2 mt-2">
        {/* Total Employees */}
        <Link
          to="/today-all-employee"
          className="group relative overflow-hidden rounded-lg bg-gradient-to-r from-[#163766] via-[#204595] to-[#4da2cf] text-white shadow-md hover:shadow-lg transition-all duration-300"
        >
          {/* Curved background */}
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110" />
          <div className="relative z-10 flex min-h-[145px] items-center justify-between px-6 py-5">
            {/* Left */}
            <div>
              <p className="text-sm font-bold text-white/80 uppercase tracking-wide">
                Cases Assigned
              </p>

              <p className="mt-2 text-xl font-semibold leading-none">{totalCaseAssigned}</p>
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
          className="group relative overflow-hidden rounded-lg bg-gradient-to-r from-[#09b880] via-[#09b880] to-[#09b880] text-white shadow-md hover:shadow-lg transition-all duration-300"
        >
          {/* Curved background */}
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110" />
          <div className="relative z-10 flex min-h-[145px] items-center justify-between px-6 py-5">
            {/* Left */}
            <div>
              <p className="text-sm font-bold text-white/80 uppercase tracking-wide">
                Cases Completed
              </p>

              <p className="mt-2 text-xl font-semibold leading-none">{casesCompleted}</p>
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

        {/* Pending case  */}
        <Link
          to="/today-onleave-employee"
          className="group relative overflow-hidden rounded-lg bg-gradient-to-r from-[#f59f0bbd] via-[#f97416b9] to-[#ea5a0cb7] text-white shadow-md hover:shadow-lg transition-all duration-300"
        >
          {/* Curved background */}
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110" />

          <div className="relative z-10 flex min-h-[145px] items-center justify-between px-6 py-5">
            {/* Left */}
            <div>
              <p className="text-sm font-bold text-white/80 uppercase tracking-wide">In Progress</p>

              <p className="mt-2 text-xl font-semibold leading-none">{caseInProgress}</p>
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

        {/* Absent Today */}
        <Link
          to="/today-absent-employee"
          className="group relative overflow-hidden rounded-lg bg-gradient-to-r from-[#042E41] via-[#0d5779f7] to-[#042E41] text-white shadow-md hover:shadow-lg transition-all duration-300"
        >
          {/* Curved background */}
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110" />

          <div className="relative z-10 flex min-h-[145px] items-center justify-between px-6 py-5">
            {/* Left */}
            <div>
              <p className="text-sm font-bold text-white/80 uppercase tracking-wide">
                This Month Performance
              </p>

              <p className="mt-2 text-xl font-semibold leading-none">{completionPercentage}%</p>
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
      </div>
    </div>
  );
}

export default UserCaseDashboard;
