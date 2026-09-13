import React, { useEffect, useState } from 'react';
import DashboardHeader from './DashboardHeader';
import UserCaseDashboard from './UserCaseDashboard';
import { getCaseDetailsApi } from '../../../Api/kaizen';
import { useKAuth } from '../../../hook/KAuthContext';
import UserPerformanceRecentActivity from './UserPerformanceRecentActivity';

function UserDashboard() {
  const [caseData, setCaseData] = useState(null);
  const { refreshKey } = useKAuth();

  useEffect(() => {
    getUserCaseDetails();
  }, [refreshKey]);

  const getUserCaseDetails = async () => {
    try {
      const response = await getCaseDetailsApi();
      // console.log("user case detaisl:", response)
      setCaseData(response);
    } catch (error) {
      console.log('case eatisl error:', error);
    }
  };
  return (
    <div>
      <DashboardHeader />
      <UserCaseDashboard data={caseData} />
      <UserPerformanceRecentActivity />
    </div>
  );
}

export default UserDashboard;
