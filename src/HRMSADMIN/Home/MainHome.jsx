import React, { useEffect, useState } from 'react';
import SideBar from './SideBar';
import TopNav from './TopNav';
import Router from './Router/Router';
import { useAuth } from '../../../hook/AuthContext';
import { getAllEmployeeListApi } from '../../../Api/hrms';

function MainHome() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { user, setAllEmployees } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;

  useEffect(() => {
    getAllEmployeeBranchWise();
  }, []);

  const getAllEmployeeBranchWise = async () => {
    const payload = {
      companyId: companyId,
      branchIds: String(branchId),
    };
    try {
      const response = await getAllEmployeeListApi(payload);
      console.log('list employee:', response);
      if (response.status === 1) {
        setAllEmployees(response?.data);
      }
    } catch (error) {
      console.log('employees get error:', error);
    }
  };

  return (
    <div className="w-full flex bg-gray-100 transition-all duration-300">
      {/* Left Sidebar */}
      <aside
        className={`${
          isCollapsed ? 'w-20' : 'w-70'
        } min-h-screen fixed left-0 top-0 transition-all duration-300 z-50`}
      >
        <SideBar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      </aside>

      {/* Right Content */}
      <main
        className={`flex-1 ${
          isCollapsed ? 'ml-20' : 'ml-70'
        } min-h-screen transition-all duration-300 flex flex-col min-w-0`}
      >
        {/* Top Navigation */}
        <header className="h-16 sticky top-0 z-40 w-full bg-white">
          <TopNav isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
        </header>

        {/* Navigation Screen */}
        <section className="flex-1 p-2 overflow-x-auto min-h-[calc(100vh-64px)] shadow-sm">
          {/* Your navigation pages/components will render here */}
          <Router />
        </section>
      </main>
    </div>
  );
}

export default MainHome;
