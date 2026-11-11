import React, { useEffect, useState, useMemo } from 'react';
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
  const {
    user,
    setAllEmployees,
    assignedDepartments,
    allAssignedDepartmentData,
    assignedDepartmentIds,
    assignedDeptsLoaded,
    fetchAssignDepartmentApi,
    selectedDepartmentIds,
  } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const roleName = user?.RoleName;
  const isAdmin = String(roleName || '').trim().toLowerCase() === 'admin';

  const dispatch = useDispatch();
  const selectedDepartmentId = useSelector((state) => state.adminHr.selectedDepartmentId);

  // Active departmentIds: TopNav selection takes precedence; otherwise Admin's assigned departmentIds; otherwise null
  const departmentIds = useMemo(() => {
    if (selectedDepartmentIds) return selectedDepartmentIds;
    if (!isAdmin) return null;
    if (assignedDepartmentIds) return assignedDepartmentIds;

    const list =
      Array.isArray(assignedDepartments) && assignedDepartments.length > 0
        ? assignedDepartments
        : Array.isArray(allAssignedDepartmentData)
        ? allAssignedDepartmentData.filter(
            (item) =>
              item.IsAssigned === true ||
              item.IsAssigned === 1 ||
              item.IsAssigned === 'true' ||
              item.IsAssigned === '1'
          )
        : [];

    const ids = list
      .map((item) => item.DepartmentId)
      .filter(Boolean)
      .join(',');

    return ids || null;
  }, [selectedDepartmentIds, isAdmin, assignedDepartmentIds, assignedDepartments, allAssignedDepartmentData]);

  // Ensure assigned departments are fetched for Admin if not yet loaded
  useEffect(() => {
    if (user?.EmployeeId && isAdmin && !assignedDeptsLoaded) {
      fetchAssignDepartmentApi(user.EmployeeId);
    }
  }, [user?.EmployeeId, isAdmin, assignedDeptsLoaded, fetchAssignDepartmentApi]);

  useEffect(() => {
    // If Admin, wait until assigned departments have finished loading
    if (isAdmin && !assignedDeptsLoaded) {
      return;
    }

    if (branchId) {
      dispatch(
        getEmployeesByBranchIds({
          branchIds: branchId,
          departmentIds: departmentIds || null,
          roleName: roleName || null,
        })
      );
    }

    if (companyId && branchId) {
      dispatch(getAllDepartmentsApi({ companyId, branchId }));
    }

    if (selectedDepartmentId) {
      dispatch(getEmployeesByDepartmentId(selectedDepartmentId));
    }
  }, [
    dispatch,
    branchId,
    companyId,
    departmentIds,
    roleName,
    selectedDepartmentId,
    isAdmin,
    assignedDeptsLoaded,
  ]);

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
    if (isAdmin && !assignedDeptsLoaded) return;
    if (branchId) {
      getAllEmployeeBranchWise();
    }
  }, [branchId, companyId, departmentIds, roleName, isAdmin, assignedDeptsLoaded]);

  const getAllEmployeeBranchWise = async () => {
    if (!branchId) return;
    const targetDept = departmentIds ? String(departmentIds) : null;
    const payload = {
      companyId: companyId,
      branchId: branchId,
      branchIds: String(branchId),
      departmentIds: targetDept,
      roleName: roleName,
      pageNumber: 1,
      pageSize: 100,
    };
    try {
      const response = await getAllEmployeeListApi(payload);
      console.log('list employee:', response);
      if (response?.status === 1) {
        const list = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.employees)
          ? response.data.employees
          : Array.isArray(response.data?.list)
          ? response.data.list
          : [];
        setAllEmployees(list);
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
