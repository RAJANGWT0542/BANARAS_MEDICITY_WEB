import DashboardHeader from './DashboardHeader';
import WelcomeSection from './WelcomeSection';
import StatCards from './StatCards';

import DepartmentWiseStaff from './DepartmentWiseStaff';
import GenderRatio from './GenderRatio';
import EmploymentType from './EmploymentType';
import EmployeeStatus from './EmployeeStatus';

import PayrollSummary from './PayrollSummary';
import SalaryDistribution from './SalaryDistribution';
import UpcomingBirthdays from './UpcomingBirthdays';

import RecentJoinings from './RecentJoinings';
import RecentResignations from './RecentResignations';
import Announcements from './Announcements';

import TopEarners from './TopEarners';
import LeaveSummary from './LeaveSummary';
import QuickActions from './QuickActions';
import AdminDashboard from '../Home/AdminDashboard';
import { useEffect, useMemo } from 'react';
import { useAuth } from '../../../hook/AuthContext';

const Dashboard = () => {
  const {
    user,
    assignedDepartments,
    allAssignedDepartmentData,
    assignedDeptsLoaded,
    fetchAssignDepartmentApi,
    selectedDepartmentIds,
    selectedBranchIds,
  } = useAuth();

  const roleName = user?.RoleName;
  const isAdmin =
    String(roleName || '')
      .trim()
      .toLowerCase() === 'admin';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Call fetchAssignDepartmentApi from authcontext for Admin
  useEffect(() => {
    if (user?.EmployeeId && isAdmin && !assignedDeptsLoaded) {
      fetchAssignDepartmentApi(user.EmployeeId);
    }
  }, [user?.EmployeeId, isAdmin, assignedDeptsLoaded, fetchAssignDepartmentApi]);

  // Multiple department IDs for Admin; null for Super Admin
  const departmentIds = useMemo(() => {
    if (!isAdmin) return null;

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
  }, [isAdmin, assignedDepartments, allAssignedDepartmentData]);

  // StatCards & DepartmentWiseStaff use TopNav departmentIds when selected, falling back to default
  const activeDepartmentIds = selectedDepartmentIds || departmentIds;

  const handleQuickAction = (action) => {
    // Connect these actions to the appropriate routes or modals.
    console.log('Selected quick action:', action);
  };

  return (
    <div className="min-h-screen  text-slate-800">
      {/* Main Dashboard Content */}
      <main className="mx-auto w-full max-w-[1920px] space-y-3 ">
        {/* Statistics */}
        <StatCards
          departmentIds={activeDepartmentIds}
          branchIds={selectedBranchIds}
          assignedDeptsLoaded={assignedDeptsLoaded}
        />
        {/* <AdminDashboard/> */}
        {/* Department and Employee Analytics */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <DepartmentWiseStaff
            departmentIds={activeDepartmentIds}
            assignedDeptsLoaded={assignedDeptsLoaded}
          />
          <GenderRatio
            departmentIds={activeDepartmentIds}
            assignedDeptsLoaded={assignedDeptsLoaded}
          />
          <EmploymentType
            departmentIds={activeDepartmentIds}
            assignedDeptsLoaded={assignedDeptsLoaded}
          />
          <EmployeeStatus
            departmentIds={activeDepartmentIds}
            branchIds={selectedBranchIds}
            assignedDeptsLoaded={assignedDeptsLoaded}
          />
        </div>

        {/* Payroll, Salary and Birthdays */}
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-12 ">
          <div className="xl:col-span-4">
            <PayrollSummary
              departmentIds={activeDepartmentIds}
              branchIds={selectedBranchIds}
              assignedDeptsLoaded={assignedDeptsLoaded}
            />
          </div>
          <div className="xl:col-span-5">
            <SalaryDistribution
              departmentIds={activeDepartmentIds}
              branchIds={selectedBranchIds}
              assignedDeptsLoaded={assignedDeptsLoaded}
            />
          </div>

          <div className="xl:col-span-3">
            <UpcomingBirthdays departmentIds={departmentIds} />
          </div>
        </div>

        {/* Joinings, Resignations and Announcements */}
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-12 ">
          <div className="min-w-0 xl:col-span-4">
            <RecentJoinings
              departmentIds={activeDepartmentIds}
              branchIds={selectedBranchIds}
              assignedDeptsLoaded={assignedDeptsLoaded}
            />
          </div>

          <div className="min-w-0 xl:col-span-4">
            <RecentResignations
              departmentIds={activeDepartmentIds}
              branchIds={selectedBranchIds}
              assignedDeptsLoaded={assignedDeptsLoaded}
            />
          </div>

          <div className="min-w-0 xl:col-span-4">
            <Announcements />
          </div>
        </div>

        {/* Earners, Leave Summary and Quick Actions */}
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-12 items-stretch">
          <div className="min-w-0 xl:col-span-5 h-full">
            <TopEarners departmentIds={departmentIds} />
          </div>

          <div className="min-w-0 xl:col-span-4 h-full">
            <LeaveSummary departmentIds={departmentIds} />
          </div>

          <div className="min-w-0 xl:col-span-3 h-full">
            <QuickActions departmentIds={departmentIds} onAction={handleQuickAction} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
