import React, { useEffect, useState } from 'react';
import { 
  User, 
  Star, 
  Hourglass, 
  Bell, 
  CheckCircle, 
  Trash2, 
  Clock 
} from 'lucide-react';
import { getCaseDashobardApi } from '../../../Api/kaizen';
import { useKAuth } from '../../../hook/KAuthContext';
import { Link } from 'react-router-dom';

function CaseDashboardSummaryNew({fromDate,toDate}) {
  const { todayFromDate, todayToDate,refreshKey,refreshApp } = useKAuth();
  const [dashboardData, setDashboardData] = useState({
    totalCases: 0,
    openCases: 0,
    inProgressCases: 0,
    pendingCases: 0,
    resolvedCases: 0,
    overdueCases: 0,
    avgResolutionTimeDays: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCaseDashboardData();
  }, [refreshKey,fromDate,toDate])

  const getCaseDashboardData = async () => {
    try {
      const response = await getCaseDashobardApi(fromDate, toDate);
      console.log("new case dashboard", response);
      if (response?.isSuccess && response.data) {
        setDashboardData(response.data);
      }
    } catch (error) {
      console.log("error in new case dashboard", error);
    } finally {
      setLoading(false);
    }
  };

  // Helper to calculate percentage safely
  const getPercentage = (value) => {
    if (!dashboardData.totalCases || dashboardData.totalCases === 0) return '0%';
    return ((value / dashboardData.totalCases) * 100).toFixed(2) + '%';
  };

  // Format the average resolution time (handling negative values just in case)
  const formatResolutionTime = (days) => {
    if (days === null || days === undefined) return 'N/A';
    return `${Math.abs(days).toFixed(1)} Days`;
  };

  // Skeleton Loader while data is fetching
  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 h-24 animate-pulse flex flex-col justify-between">
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            <div className="flex items-center justify-between mt-2">
              <div className="h-6 bg-gray-200 rounded w-1/3"></div>
              <div className="w-8 h-8 bg-gray-100 rounded-full"></div>
            </div>
            <div className="h-2 bg-gray-100 rounded w-1/3 mt-1"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
      
      {/* 1. Total Cases */}
      <Link
      to='/kaizen/dashboard-case-type'
      state={{ caseTitle:"Total Cases",caseType: 'TotalCases',fromDate:todayFromDate,toDate:todayToDate }}
      className="bg-white rounded-xl border border-gray-200 shadow-sm px-3 py-1 flex flex-col justify-center hover:bg-gray-50 transition-colors">
        <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Total Cases</span>
        <div className="flex items-center justify-between ">
          <span className="text-md font-bold text-gray-800">{dashboardData.totalCases}</span>
          <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center textColor">
            <User size={16} />
          </div>
        </div>
        <span className="text-xs text-gray-500 ">This Month</span>
      </Link>

      {/* 2. Open Cases */}
      <Link
      to='/kaizen/dashboard-case-type'
      state={{ caseTitle:"Open Cases",caseType: 'OpenCases',fromDate:todayFromDate,toDate:todayToDate }}
       className="bg-white rounded-xl border border-gray-200 shadow-sm px-3 py-1 flex flex-col justify-center hover:bg-gray-50 transition-colors">
        <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Open Cases</span>
        <div className="flex items-center justify-between ">
          <span className="text-md font-bold text-gray-800">{dashboardData.openCases}</span>
          <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center textColor">
            <Star size={12} />
          </div>
        </div>
        {/* <span className="text-xs text-gray-500 mt-1">{getPercentage(dashboardData.openCases)}</span> */}
      </Link>

      {/* 3. In Progress */}
      <Link
      to='/kaizen/dashboard-case-type'
      state={{ caseTitle:"In Progress",caseType: 'InProgressCases' ,fromDate:todayFromDate,toDate:todayToDate  }}
      className="bg-orange-400/10 rounded-xl border border-orange-200 shadow-sm px-3 py-1 flex flex-col justify-center hover:bg-white transition-colors">
        <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">In Progress</span>
        <div className="flex items-center justify-between ">
          <span className="text-md font-bold text-gray-800">{dashboardData.inProgressCases}</span>
          <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center textColor">
            <Hourglass size={12} />
          </div>
        </div>
        {/* <span className="text-xs text-gray-500 mt-1">{getPercentage(dashboardData.inProgressCases)}</span> */}
      </Link>

      {/* 4. Pending */}
      <Link
      to='/kaizen/dashboard-case-type'
      state={{ caseTitle:"Pending Cases",caseType: 'PendingCases',fromDate:todayFromDate,toDate:todayToDate  }}
       className="bg-yellow-500/10 rounded-xl border border-yellow-200 shadow-sm px-3 py-1 flex flex-col justify-center hover:bg-gray-100 transition-colors">
        <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Pending</span>
        <div className="flex items-center justify-between ">
          <span className="text-md font-bold text-gray-800">{dashboardData.pendingCases}</span>
          <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center textColor">
            <Bell size={12} />
          </div>
        </div>
        {/* <span className="text-xs text-gray-500 mt-1">{getPercentage(dashboardData.pendingCases)}</span> */}
      </Link>

      {/* 5. Resolved */}
      <Link
      to='/kaizen/dashboard-case-type'
      state={{ caseTitle:"Resolved Cases",caseType: 'ResolvedCases',fromDate:todayFromDate,toDate:todayToDate  }}
      className="bg-green-500/10 rounded-xl border border-green-200 shadow-sm px-3 py-1 flex flex-col justify-center hover:bg-gray-50 transition-colors">
        <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Resolved</span>
        <div className="flex items-center justify-between ">
          <span className="text-md font-bold text-gray-800">{dashboardData.resolvedCases}</span>
          <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center text-green-500">
            <CheckCircle size={12} />
          </div>
        </div>
        {/* <span className="text-xs text-gray-500 mt-1">{getPercentage(dashboardData.resolvedCases)}</span> */}
      </Link>

      {/* 6. Overdue Cases (Red Styling) */}
      <Link
      to='/kaizen/dashboard-case-type'
      state={{ caseTitle:"Overdue Cases",caseType: 'OverdueCases',fromDate:todayFromDate,toDate:todayToDate }}
       className="bg-red-500/10 rounded-xl border border-red-200 shadow-sm px-3 py-1 flex flex-col justify-center hover:bg-gray-50 transition-colors">
        <span className="text-[10px] font-semibold text-red-500 uppercase tracking-wider">Overdue Cases</span>
        <div className="flex items-center justify-between">
          <span className="text-md font-bold text-red-600">{dashboardData.overdueCases}</span>
          <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-500">
            <Trash2 size={12} />
          </div>
        </div>
        <span className="text-xs text-red-500 mt-1">{getPercentage(dashboardData.overdueCases)}</span>
      </Link>

      {/* 7. Avg. Resolution Time */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-3 py-1 flex flex-col justify-center hover:bg-gray-50 transition-colors">
        <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Avg. Resolution Time</span>
        <div className="flex items-center justify-between ">
          <span className="text-sm font-semibold text-gray-800">{formatResolutionTime(dashboardData.avgResolutionTimeDays)}</span>
          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
            <Clock size={12} />
          </div>
        </div>
        <span className="text-xs text-gray-500 mt-1">This Month</span>
      </div>

    </div>
  );
}

export default CaseDashboardSummaryNew;