import AdvancePageHeader from './AdvancePageHeader';
import AdvanceSummaryCards from './AdvanceSummaryCards';
import AdvanceRequestForm from './AdvanceRequestForm';
import EmployeeSummary from './EmployeeSummary';
import ApprovalWorkflow from './ApprovalWorkflow';
import RepaymentHistory from './RepaymentHistory';
import AdvancePaymentList from './AdvancePaymentList';
import { useState } from 'react';

const EmployeeAdvancePayment = () => {
  const [dashboardRefreshKey, setDashboardRefreshKey] = useState(0);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
  const [repaymentHistory, setRepaymentHistory] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [advanceRequests, setAdvanceRequests] = useState([]);

  const handleNewRequest = () => {
    console.log('New Advance Request');
  };

  const handleDashboardRefresh = () => {
    setDashboardRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-2 sm:p-3 lg:p-4">
      <AdvancePageHeader
        onNewRequest={handleNewRequest}
        selectedDepartment={selectedDepartment}
        setSelectedDepartment={setSelectedDepartment}
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        advanceRequests={advanceRequests}
      />

      <AdvanceSummaryCards
        selectedYear={selectedYear}
        selectedDepartment={selectedDepartment}
        refreshKey={dashboardRefreshKey}
      />

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
        <div className="space-y-3 xl:col-span-2">
          <AdvancePaymentList
            onStatusUpdated={handleDashboardRefresh}
            onEmployeeSelect={setSelectedEmployeeId}
            selectedEmployeeId={selectedEmployeeId}
            selectedDepartment={selectedDepartment}
            setSelectedDepartment={setSelectedDepartment}
            onAdvanceRequestsChange={setAdvanceRequests}
          />

          {/* <ApprovalWorkflow /> */}
        </div>

        <div className="space-y-3">
          <EmployeeSummary employeeId={selectedEmployeeId} onRepaymentHistoryChange={setRepaymentHistory}/>

          <RepaymentHistory repaymentHistory={repaymentHistory} />
        </div>
      </div>
    </div>
  );
};

export default EmployeeAdvancePayment;
