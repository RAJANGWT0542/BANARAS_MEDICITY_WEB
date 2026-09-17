import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import KtopNav from './KtopNav';
import KsideBar from './KsideBar';
import { getLoginUserApi } from '../../Api/kaizen';
import { useKAuth } from '../../hook/KAuthContext';

// =====================================================
// PAGE IMPORTS
// =====================================================
import UserDashboard from './user/UserDashboard';
import ViewAllRecentActivity from './user/ViewAllRecentActivity';
import MyActiveCases from './user/MyActiveCases';
import CaseDetails from './user/CaseDetails';
import UserMeetings from './user/UserMeetings';
import UserExpansion from './user/UserExpansion';
import UserAttendance from './user/UserAttendance';
import AdminDashboard from './admin/AdminDashboard';
import ClientDashboard from './client/ClientDashboard';
import AdminUser from './admin/AdminUser';
import ViewAllAdminHISClientList from './admin/ViewAllAdminHISClientList';
import AdminClient from './admin/AdminClient';
import AdminProjects from './admin/AdminProjects';
import CaseMaster from './common/CaseMaster';
import CasePendingAlertList from './common/CasePendingAlertList';
import DashboardSummaryCaseTypeNew from './common/DashboardSummaryCaseTypeNew';
import Machine from './common/Machine';
import NewDashBoard from './common/NewDashBoard';

// =====================================================
// PLACEHOLDER PAGE (for routes without components yet)
// =====================================================
const PlaceholderPage = ({ title }) => (
  <div className="flex items-center justify-center h-[60vh]">
    <div className="text-center">
      <h1 className="text-2xl font-bold text-gray-800 mb-2 capitalize">
        {title}
      </h1>
      <p className="text-sm text-gray-500">This page is under construction.</p>
    </div>
  </div>
);

function KaizenMainHome() {
  const { setLoginUserData, refreshKey } = useKAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const getLogiUser = async () => {
      try {
        const response = await getLoginUserApi();
        setLoginUserData(response?.data);
      } catch (error) {
        console.log(error);
      }
    };

    getLogiUser();
  }, [refreshKey, setLoginUserData]);

  return (
    <div className="h-screen overflow-hidden bg-gray-100">
      {/* Top Navigation */}
      <KtopNav sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex h-[calc(100vh-4rem)] min-h-0">
        {/* Sidebar */}
        <KsideBar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        {/* Main Content */}
        <main className="min-w-0 min-h-0 flex-1 overflow-y-auto">
          <div className="p-4 md:p-6">
            <Routes>
  
              <Route path="/kaizen/dashboard" element={<NewDashBoard />} />
              <Route path="/kaizen/admin-dashboard" element={<CaseMaster />} />
              <Route path="/kaizen/client-dashboard" element={<ClientDashboard />} />
              <Route path="/kaizen/user-dashboard" element={<UserDashboard />} />

        
              {/* /gws/cases → /kaizen/cases */}
              <Route path="/kaizen/cases" element={<CaseMaster />} />
              <Route path="/kaizen/machine-integration" element={<Machine />} />

              {/* /gws/admin/account → /kaizen/admin/account */}
              <Route path="/kaizen/admin/account" element={<AdminClient />} />

              {/* /gws/admin/module → /kaizen/admin/module */}
              <Route
                path="/kaizen/admin/module"
                element={<PlaceholderPage title="Module" />}
              />
              

              {/* /gws/admin/deal → /kaizen/admin/deal */}
              <Route
                path="/kaizen/admin/deal"
                element={<PlaceholderPage title="Deal" />}
              />

              {/* /gws/admin/document → /kaizen/admin/document */}
              <Route
                path="/kaizen/admin/document"
                element={<PlaceholderPage title="Document" />}
              />

              {/* /gws/reports → /kaizen/reports */}
              <Route
                path="/kaizen/reports"
                element={<PlaceholderPage title="Reports" />}
              />

              {/* /gws/fillTimeSheet → /kaizen/fillTimeSheet */}
              <Route
                path="/kaizen/fillTimeSheet"
                element={<PlaceholderPage title="Fill Time Sheet" />}
              />

              {/* /gws/meeting → /kaizen/meeting */}
              <Route path="/kaizen/meeting" element={<UserMeetings />} />

              {/* =====================================================
                  EXTRA ROUTES (used internally via navigation, buttons, etc.)
              ===================================================== */}
              <Route path="/kaizen/user-recent-activity" element={<ViewAllRecentActivity />} />
              <Route path="/kaizen/my-active-casses" element={<MyActiveCases />} />
              <Route path="/kaizen/case-details" element={<CaseDetails />} />
              <Route path="/kaizen/user-expansion" element={<UserExpansion />} />
              <Route path="/kaizen/user-attendance" element={<UserAttendance />} />
              <Route path="/kaizen/case-masters" element={<CaseMaster />} />
              <Route path="/kaizen/pending-case-list" element={<CasePendingAlertList />} />
              <Route path="/kaizen/dashboard-case-type" element={<DashboardSummaryCaseTypeNew />} />
              <Route path="/kaizen/admin-users" element={<AdminUser />} />
              <Route path="/kaizen/admin-his-client" element={<ViewAllAdminHISClientList />} />
              <Route path="/kaizen/admin-clients" element={<AdminClient />} />
              <Route path="/kaizen/admin-projects" element={<AdminProjects />} />

              {/* =====================================================
                  DEFAULT REDIRECT
                  When the app opens at /kaizen, go to dashboard.
              ===================================================== */}
              <Route
                path="/kaizen"
                element={<Navigate to="/kaizen/admin-dashboard" replace />}
              />

              {/* =====================================================
                  CATCH-ALL — Unknown route → dashboard
              ===================================================== */}
              <Route
                path="*"
                element={<Navigate to="/kaizen/admin-dashboard" replace />}
              />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

export default KaizenMainHome;