import React, { useEffect, useState } from 'react';
import SideBar from './SideBar';
import TopNav from './TopNav';
import Router from './Router/Router';
import { useAuth } from '../../../hook/AuthContext';
import { getAllEmployeeListApi } from '../../../Api/hrms';
import { useDispatch, useSelector } from 'react-redux';
import {
  getAllDepartmentsApi,
  getEmployeesByBranchIds,
  getEmployeesByDepartmentId,
} from '../../app/features/adminHrSlice';

function MainHome() {
  const [isCollapsed, setIsCollapsed] = useState(window.innerWidth < 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const { user, setAllEmployees } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const departmentId = user?.DepartmentId;
  const roleName = user?.RoleName;

  const dispatch = useDispatch();
  const selectedDepartmentId = useSelector((state) => state.adminHr.selectedDepartmentId);

  useEffect(() => {
    if (branchId) {
      dispatch(
        getEmployeesByBranchIds({
          branchIds: branchId,
          departmentId,
          roleName,
        })
      );
    }

    if (companyId && branchId) {
      dispatch(getAllDepartmentsApi({ companyId, branchId }));
    }

    if (selectedDepartmentId) {
      dispatch(getEmployeesByDepartmentId(selectedDepartmentId));
    }
  }, [dispatch, branchId, companyId, departmentId, roleName, selectedDepartmentId]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setIsCollapsed(true);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    getAllEmployeeBranchWise();
  }, []);

  const getAllEmployeeBranchWise = async () => {
    const payload = {
      companyId: companyId,
      branchIds: String(branchId),
      departmentId: departmentId,
      roleName: roleName,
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
    <div className="w-full flex bg-gray-100 transition-all duration-300 relative min-h-screen">
      {/* Backdrop for mobile drawer menu */}
      {isMobile && !isCollapsed && (
        <div
          onClick={() => setIsCollapsed(true)}
          className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 md:hidden"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 h-full z-50 transition-all duration-300 bg-white
          ${
            isMobile
              ? isCollapsed
                ? '-translate-x-full w-70'
                : 'translate-x-0 w-70 shadow-2xl'
              : isCollapsed
                ? 'w-20'
                : 'w-70'
          }
        `}
      >
        <SideBar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      </aside>

      {/* Right Content */}
      <main
        className={`flex-1 min-h-screen transition-all duration-300 flex flex-col min-w-0 ${
          isMobile ? 'ml-0' : isCollapsed ? 'ml-20' : 'ml-70'
        }`}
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
