import AdvancePageHeader from "./AdvancePageHeader";
import AdvanceSummaryCards from "./AdvanceSummaryCards";
import AdvanceRequestForm from "./AdvanceRequestForm";
import EmployeeSummary from "./EmployeeSummary";
import ApprovalWorkflow from "./ApprovalWorkflow";
import RepaymentHistory from "./RepaymentHistory";
import AdvancePaymentList from "./AdvancePaymentList";

const EmployeeAdvancePayment = () => {
  const handleNewRequest = () => {
    console.log("New Advance Request");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-2 sm:p-3 lg:p-4">

      {/* ================================
          PAGE HEADER
      ================================= */}

      <AdvancePageHeader
        onNewRequest={handleNewRequest}
      />

      {/* ================================
          SUMMARY CARDS
      ================================= */}

      <AdvanceSummaryCards />

      {/* ================================
          MAIN CONTENT
      ================================= */}

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">

        {/* ================================
            LEFT COLUMN
        ================================= */}

        <div className="space-y-3 xl:col-span-2">

          <AdvanceRequestForm />

          <ApprovalWorkflow />

        </div>

        {/* ================================
            RIGHT COLUMN
        ================================= */}

        <div className="space-y-3">

          <EmployeeSummary />

          <RepaymentHistory />

        </div>
      </div>

      {/* ================================
          PAYMENT LIST
      ================================= */}

      <AdvancePaymentList />
    </div>
  );
};

export default EmployeeAdvancePayment;