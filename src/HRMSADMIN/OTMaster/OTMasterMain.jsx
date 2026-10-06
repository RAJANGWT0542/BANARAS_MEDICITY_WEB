import OTPageHeader from "./OTPageHeader";
import OTNavigation from "./OTNavigation";
import OTFilterSearch from "./OTFilterSearch";
import OTRuleSettings from "./OTRuleSettings";
import EmployeeOTCalculation from "./EmployeeOTCalculation";
import OTSingleEmployee from "./OTSingleEmployee";
import OTSummary from "./OTSummary";
import OTMonthlyTrend from "./OTMonthlyTrend";

const OvertimePayCalculation = () => {
  return (
    <div className="min-h-screen bg-slate-50 p-3 sm:p-4 lg:p-5">
      <div className="mx-auto max-w-[1600px]">

        {/* 1. Page Header */}
        <OTPageHeader />

        {/* 2. Navigation */}
        <OTNavigation />

        {/* 3. Filter + OT Rules */}
        <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,2.2fr)_minmax(320px,1fr)]">
          <OTFilterSearch />

          <OTRuleSettings />
        </div>

        {/* 4. Employee OT Calculation */}
        <EmployeeOTCalculation />

        {/* 5. Bottom Section */}P
        <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.4fr)_minmax(360px,1fr)]">

          {/* Left */}
          <OTSingleEmployee />

          {/* Right */}
          <div className="grid grid-cols-1 gap-3">
            <OTSummary />

            <OTMonthlyTrend />
          </div>

        </div>

      </div>
    </div>
  );
};

export default OvertimePayCalculation;