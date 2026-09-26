import DashboardHeader from "./DashboardHeader";
import WelcomeSection from "./WelcomeSection";
import StatCards from "./StatCards";

import DepartmentWiseStaff from "./DepartmentWiseStaff";
import GenderRatio from "./GenderRatio";
import EmploymentType from "./EmploymentType";
import EmployeeStatus from "./EmployeeStatus";

import PayrollSummary from "./PayrollSummary";
import SalaryDistribution from "./SalaryDistribution";
import UpcomingBirthdays from "./UpcomingBirthdays";

import RecentJoinings from "./RecentJoinings";
import RecentResignations from "./RecentResignations";
import Announcements from "./Announcements";

import TopEarners from "./TopEarners";
import LeaveSummary from "./LeaveSummary";
import QuickActions from "./QuickActions";
import AdminDashboard from "../Home/AdminDashboard";
import { useEffect } from "react";

const Dashboard = () => {

  useEffect(()=>{
    window.scrollTo(0,0)
  },[])

  



  const handleQuickAction = (action) => {
    // Connect these actions to the appropriate routes or modals.
    console.log("Selected quick action:", action);
  };

  return (
    <div className="min-h-screen  text-slate-800">
      {/* Main Dashboard Content */}
      <main className="mx-auto w-full max-w-[1920px] space-y-3 ">
        {/* Statistics */}
        <StatCards />
        {/* <AdminDashboard/> */}
        {/* Department and Employee Analytics */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <DepartmentWiseStaff />
          <GenderRatio />
          <EmploymentType />
          <EmployeeStatus />
        </div>

        {/* Payroll, Salary and Birthdays */}
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-12 ">
          <div className="xl:col-span-4">
            <PayrollSummary />
          </div>
          <div className="xl:col-span-5">
            <SalaryDistribution />
          </div>

          <div className="xl:col-span-3">
            <UpcomingBirthdays />
          </div>
        </div>

        {/* Joinings, Resignations and Announcements */}
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-12 ">
          <div className="min-w-0 xl:col-span-4">
            <RecentJoinings />
          </div>

          <div className="min-w-0 xl:col-span-4">
            <RecentResignations />
          </div>

          <div className="min-w-0 xl:col-span-4">
            <Announcements />
          </div>
        </div>

        {/* Earners, Leave Summary and Quick Actions */}
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-12 items-stretch">
          <div className="min-w-0 xl:col-span-5 h-full">
            <TopEarners />
          </div>

          <div className="min-w-0 xl:col-span-4 h-full">
            <LeaveSummary />
          </div>

          <div className="min-w-0 xl:col-span-3 h-full">
            <QuickActions onAction={handleQuickAction} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
