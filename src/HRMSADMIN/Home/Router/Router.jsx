import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AdminDashboard from '../AdminDashboard';
import TodayAllEmployee from '../../Dashboard/TodayAllEmployee';
import TodayAbsentEmployee from '../../Dashboard/TodayAbsentEmployee';
import TodayPresentEmployee from '../../Dashboard/TodayPresentEmployee';
import TodayOnLeaveEmployee from '../../Dashboard/TodayOnLeaveEmployee';
import EmployeeList from '../../Employee/EmployeeList';
import AddEmployee from '../../Employee/AddEmployee';
import EmployeeAttendance from '../../Employee/EmployeeAttendance';
import EmployeeLeaveApplication from '../../Employee/EmployeeLeaveApplication';
import EmployeeManageSalary from '../../Employee/EmployeeManageSalary';
import EmployeeSalaryStructureList from '../../Employee/EmployeeSalaryStructureList';
import EmployeeAllocateLeave from '../../Employee/EmployeeAllocateLeave';
import EmployeeAllowPermission from '../../Employee/EmployeeAllowPermission';
import EmployeeAttendanceReport from '../../Employee/attendanceReportNew/EmployeeAttendanceReport.jsx';
import EmployeeWFHApplication from '../../Employee/EmployeeWFHApplication';
import EmployeeClientSide from '../../Employee/EmployeeClientSide';
import AllUpcommingHolidays from '../../Dashboard/AllUpcommingHolidays';
import DutyRoaster from '../../Employee/dutyroaster/DutyRoaster';
import Master from '../../Master/Master';
import EmployeResignationApplication from '../../Employee/EmployeeResign/EmployeResignationApplication';
import NEWAdminHrDashBoard from '../../HRDashboard/NEWAdminHrDashBoard.jsx'
import SalaryStructure from '../../salaryStructure/SalaryStructure.jsx';
import InterviewMaster from '../../InterviewMaster/Interview/InterviewMaster.jsx';
import NewInterview from '../../InterviewMaster/NewInterview.jsx';
import Employee360 from '../../Employee360/Employee360.jsx';
import OTMaster from '../../OTMaster/OTMasterMain.jsx';
import AdvancePayment from '../../AdvancePayment/AdvancePaymentMain.jsx';
import AdvanceRequestForm from '../../AdvancePayment/AdvanceRequestForm/RequestFormMain.jsx';
import AdvancePaymentPendingRequest from '../../AdvancePayment/AdvancePaymentPendingRequest.jsx';
import AdvancePaymentApprovedRequest from '../../AdvancePayment/AdvancePaymentApprovedRequest.jsx';
import AssetHome from '../../AssetManagement/AssetHome.jsx';
import ExpenseMaster from '../../ExpenseMaster/ExpenseMaster.jsx';
import TrainingMaster from '../../TrainingMaster/TrainingMaster.jsx';
import TrainingCertificate from '../../TrainingMaster/TrainingCertificate/TrainingCertificate.jsx';
import EmployeeSalarySlip from '../../Employee/salarySlip/EmployeeSalaryHome.jsx';
import CreateDutyRoaster from '../../Employee/dutyroaster/CreateDutyRoaster.jsx';

function Router() {
  return (
    <div>
      <Routes>
        <Route index element={<Navigate to="/new-admin-dashboard" replace />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path='/new-admin-dashboard' element={<NEWAdminHrDashBoard />} />
        <Route path="/today-all-employee" element={<TodayAllEmployee />} />
        <Route path="/today-absent-employee" element={<TodayAbsentEmployee />} />
        <Route path="/today-present-employee" element={<TodayPresentEmployee />} />
        <Route path="/today-onleave-employee" element={<TodayOnLeaveEmployee />} />
        <Route path="/all-employees" element={<EmployeeList />} />
        <Route path="/add-employee" element={<AddEmployee />} />
        <Route path="/employee-attendance" element={<EmployeeAttendance />} />
        <Route path="/employee-leave-application" element={<EmployeeLeaveApplication />} />
        {/* <Route path="/create-salary-structure" element={<EmployeeManageSalary />} /> */}
        <Route path="/create-salary-structure" element={<SalaryStructure />} />
        <Route path="/employee-salary-structure" element={<EmployeeSalaryStructureList />} />
        <Route path="/allocate-leave" element={<EmployeeAllocateLeave />} />
        <Route path="/allow-permission" element={<EmployeeAllowPermission />} />
        <Route path="/attendance-report" element={<EmployeeAttendanceReport />} />
        <Route path="/work-from-home-applications" element={<EmployeeWFHApplication />} />
        <Route path="/client-side-employee" element={<EmployeeClientSide />} />
        <Route path="/all-upcomming-holidays" element={<AllUpcommingHolidays />} />
        <Route path="/duty-roaster" element={<DutyRoaster />} />
        <Route path="/master" element={<Master />} />
        <Route path="/interview-master" element={<NewInterview />} />
        <Route path="/employee360" element={<Employee360 />} />
        <Route path="/interview" element={<InterviewMaster />} />
        <Route path="/employee-resignation-application" element={<EmployeResignationApplication />} />
        <Route path="/ot-master" element={<OTMaster />} />
        <Route path="/advance-payment" element={<AdvancePayment />} />
        <Route path="/advance-request-form" element={<AdvanceRequestForm />} />
        <Route path='/advance-paymen/pending-request' element={<AdvancePaymentPendingRequest/>}/>
        <Route path='/advance-paymen/pending-request' element={<AdvancePaymentPendingRequest/>}/>
        <Route path='/advance-paymen/approved-request' element={<AdvancePaymentApprovedRequest/>}/>
        <Route path='/asset-management' element={<AssetHome/>}/>
        <Route path='/expense-master' element={<ExpenseMaster/>}/>
        <Route path='/training-master' element={<TrainingMaster/>}/>
        <Route path='/training-certificate' element={<TrainingCertificate/>}/>
        <Route path='/salary-slip' element={<EmployeeSalarySlip/>}/>
        <Route path='/duty-roaster/create' element={<CreateDutyRoaster/>}/>
        
        
        {/* Redirect Kaizen paths and any unauthorized or undefined routes to HRMS new admin dashboard */}
        <Route path="*" element={<Navigate to="/new-admin-dashboard" replace />} />
      </Routes>
    </div>
  );
}

export default Router;
