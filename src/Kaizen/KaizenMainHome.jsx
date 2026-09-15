import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import KtopNav from './KtopNav';
import KsideBar from './KsideBar';
import { getLoginUserApi } from '../../Api/kaizen';
import { useKAuth } from '../../hook/KAuthContext';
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

function KaizenMainHome() {
  const { setLoginUserData, refreshKey, isAdmin, isClient } = useKAuth();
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
        <main
          className={`
            min-w-0 min-h-0 flex-1 overflow-y-auto
            transition-all duration-300
            ${sidebarOpen ? 'ml-0' : 'ml-0'}
          `}
        >
          <div className="p-4 md:p-6">
            <Routes>
              {/* Role-based Dashboard Routes */}
              {isAdmin ? (
                <>
                  <Route path="/kaizen/admin-dashboard" element={<AdminDashboard />} />
                  <Route path="/kaizen/user-dashboard" element={<AdminDashboard />} />
                </>
              ) : isClient ? (
                <>
                  <Route path="/kaizen/client-dashboard" element={<ClientDashboard />} />
                  <Route path="/kaizen/user-dashboard" element={<ClientDashboard />} />
                </>
              ) : (
                <Route path="/kaizen/user-dashboard" element={<UserDashboard />} />
              )}

              {/* Shared / Common Kaizen Module Routes */}
              <Route path="/kaizen/user-recent-activity" element={<ViewAllRecentActivity />} />
              <Route path="/kaizen/my-active-casses" element={<MyActiveCases />} />
              <Route path="/kaizen/case-details" element={<CaseDetails />} />
              <Route path="/kaizen/user-meetings" element={<UserMeetings />} />
              <Route path="/kaizen/user-expansion" element={<UserExpansion />} />
              <Route path="/kaizen/user-attendance" element={<UserAttendance />} />
              <Route path="/kaizen/case-masters" element={<CaseMaster />} />


              {/* admin route  */}
              <Route path="/kaizen/admin-users" element={<AdminUser />} />
              <Route path='/kaizen/admin-his-client' element={<ViewAllAdminHISClientList/>}/>
              <Route path='/kaizen/admin-clients' element={<AdminClient/>}/>
              <Route path='/kaizen/admin-projects' element={<AdminProjects/>}/>
              

              {/* Catch-all redirect based on role */}
              <Route
                path="*"
                element={
                  <Navigate
                    to={
                      isAdmin
                        ? '/kaizen/admin-dashboard'
                        : isClient
                        ? '/kaizen/client-dashboard'
                        : '/kaizen/user-dashboard'
                    }
                    replace
                  />
                }
              />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

export default KaizenMainHome;
