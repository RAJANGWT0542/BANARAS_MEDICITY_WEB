import React, { useEffect, useState } from 'react';
import { useKAuth } from '../../../hook/KAuthContext';
import DashboardHeader from '../user/DashboardHeader';
import UserCaseDashboard from '../user/UserCaseDashboard';
import UserPerformanceRecentActivity from '../user/UserPerformanceRecentActivity';
import { getCaseDetailsApi } from '../../../Api/kaizen';
import { UserCheck, Briefcase, FileText, CheckCircle2 } from 'lucide-react';

function ClientDashboard() {
  const [caseData, setCaseData] = useState(null);
  const { refreshKey, loginUserData } = useKAuth();

  useEffect(() => {
    getClientCaseDetails();
  }, [refreshKey]);

  const getClientCaseDetails = async () => {
    try {
      const response = await getCaseDetailsApi();
      setCaseData(response);
    } catch (error) {
      console.log('Client case details error:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Client Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#042E41] to-[#1E6B8D] p-6 text-white shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md mb-2">
              <UserCheck className="h-4 w-4 text-sky-300" />
              <span>Client Portal</span>
            </div>
            <h1 className="text-2xl font-bold">
              Welcome, {loginUserData?.firstName || 'Valued Client'}!
            </h1>
            <p className="text-sm text-gray-200 mt-1">
              Track your project progress, active cases, meetings, and recent updates.
            </p>
          </div>
        </div>
      </div>

      <DashboardHeader />
      <UserCaseDashboard data={caseData} />
      <UserPerformanceRecentActivity />
    </div>
  );
}

export default ClientDashboard;
