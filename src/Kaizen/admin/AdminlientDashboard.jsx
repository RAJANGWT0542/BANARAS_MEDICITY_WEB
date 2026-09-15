import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getTotalClientForAdminDashboard } from '../../../Api/kaizen';

function AdminClientDashboard({ data }) {
  const [apiData, setApiData] = useState([]);

  // Placeholder for period collection — replace with API value later
  const periodCollection = 0;

  useEffect(() => {
    getTotalClientForAdmin();
  }, []);

  const getTotalClientForAdmin = async () => {
    try {
      const response = await getTotalClientForAdminDashboard();
      console.log('client data:', response);
      setApiData(response?.data || []);
    } catch (error) {
      console.log('client error', error);
    }
  };

  // Extract counts by type
  const his = apiData?.find((d) => d.type === 'his')?.count ?? 0;
  const lis = apiData?.find((d) => d.type === 'lis')?.count ?? 0;
  const ris = apiData?.find((d) => d.type === 'ris')?.count ?? 0;
  const total = his + lis + ris;

  // Format period collection with padded zeros (shows 0000 when 0)
  const formatCollection = (value) => String(value ?? 0).padStart(4, '0');

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-6 mb-2 mt-2">
        {/* Total Clients */}
        <Link
          to="/today-all-employee"
          className="group relative overflow-hidden rounded-lg bg-gradient-to-r from-[#163766] via-[#204595] to-[#4da2cf] text-white shadow-md hover:shadow-lg transition-all duration-300"
        >
          <div className="absolute -right-12 -top-12 sm:-right-16 sm:-top-16 h-32 w-32 sm:h-48 sm:w-48 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110" />
          <div className="relative z-10 flex min-h-[90px] sm:min-h-[100px] lg:min-h-[110px] items-center justify-between px-4 py-3 sm:px-5 sm:py-4">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs font-bold text-white/80 uppercase tracking-wide truncate">
                Total Clients
              </p>
              <p className="mt-1.5 text-lg sm:text-xl font-semibold leading-none">
                {total}
              </p>
            </div>

            <div className="shrink-0 rounded-full bg-white/15 p-2 sm:p-2.5 backdrop-blur-sm">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </Link>

        {/* HIS */}
        <Link
          to="/today-present-employee"
          className="group relative overflow-hidden rounded-lg bg-gradient-to-r from-[#09b880] via-[#09b880] to-[#09b880] text-white shadow-md hover:shadow-lg transition-all duration-300"
        >
          <div className="absolute -right-12 -top-12 sm:-right-16 sm:-top-16 h-32 w-32 sm:h-48 sm:w-48 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110" />
          <div className="relative z-10 flex min-h-[90px] sm:min-h-[100px] lg:min-h-[110px] items-center justify-between px-4 py-3 sm:px-5 sm:py-4">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs font-bold text-white/80 uppercase tracking-wide truncate">
                HIS Clients
              </p>
              <p className="mt-1.5 text-lg sm:text-xl font-semibold leading-none">
                {his}
              </p>
            </div>

            <div className="shrink-0 rounded-full bg-white/15 p-2 sm:p-2.5 backdrop-blur-sm">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </Link>

        {/* LIS */}
        <Link
          to="/today-onleave-employee"
          className="group relative overflow-hidden rounded-lg bg-gradient-to-r from-[#f59f0bbd] via-[#f97416b9] to-[#ea5a0cb7] text-white shadow-md hover:shadow-lg transition-all duration-300"
        >
          <div className="absolute -right-12 -top-12 sm:-right-16 sm:-top-16 h-32 w-32 sm:h-48 sm:w-48 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110" />
          <div className="relative z-10 flex min-h-[90px] sm:min-h-[100px] lg:min-h-[110px] items-center justify-between px-4 py-3 sm:px-5 sm:py-4">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs font-bold text-white/80 uppercase tracking-wide truncate">
                LIS Clients
              </p>
              <p className="mt-1.5 text-lg sm:text-xl font-semibold leading-none">
                {lis}
              </p>
            </div>

            <div className="shrink-0 rounded-full bg-white/15 p-2 sm:p-2.5 backdrop-blur-sm">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </Link>

        {/* RIS */}
        <Link
          to="/today-absent-employee"
          className="group relative overflow-hidden rounded-lg bg-gradient-to-r from-[#042E41] via-[#0d5779f7] to-[#042E41] text-white shadow-md hover:shadow-lg transition-all duration-300"
        >
          <div className="absolute -right-12 -top-12 sm:-right-16 sm:-top-16 h-32 w-32 sm:h-48 sm:w-48 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110" />
          <div className="relative z-10 flex min-h-[90px] sm:min-h-[100px] lg:min-h-[110px] items-center justify-between px-4 py-3 sm:px-5 sm:py-4">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs font-bold text-white/80 uppercase tracking-wide truncate">
                RIS Clients
              </p>
              <p className="mt-1.5 text-lg sm:text-xl font-semibold leading-none">
                {ris}
              </p>
            </div>

            <div className="shrink-0 rounded-full bg-white/15 p-2 sm:p-2.5 backdrop-blur-sm">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </Link>

        {/* Period Collection */}
        <Link
          to="/period-collection"
          className="group relative overflow-hidden rounded-lg bg-gradient-to-r from-[#6A3FB5] via-[#8A5BD6] to-[#B48CE8] text-white shadow-md hover:shadow-lg transition-all duration-300"
        >
          <div className="absolute -right-12 -top-12 sm:-right-16 sm:-top-16 h-32 w-32 sm:h-48 sm:w-48 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110" />
          <div className="relative z-10 flex min-h-[90px] sm:min-h-[100px] lg:min-h-[110px] items-center justify-between px-4 py-3 sm:px-5 sm:py-4">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs font-bold text-white/80 uppercase tracking-wide truncate">
                Period Collection
              </p>
              <p className="mt-1.5 text-lg sm:text-xl font-semibold leading-none tracking-wider">
                {formatCollection(periodCollection)}
              </p>
            </div>

            <div className="shrink-0 rounded-full bg-white/15 p-2 sm:p-2.5 backdrop-blur-sm">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 8c-2.21 0-4 1.343-4 3s1.79 3 4 3 4 1.343 4 3-1.79 3-4 3m0-15c1.657 0 3 .895 3 2M12 8V6m0 12c-1.657 0-3-.895-3-2m3 2v2m0-16v2m0 12v2M3 12h2m14 0h2" />
              </svg>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}

export default AdminClientDashboard;