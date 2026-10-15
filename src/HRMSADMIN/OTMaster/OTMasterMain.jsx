
import { useState } from "react";
import OTPageHeader from "./OTPageHeader";
import OTNavigation from "./OTNavigation";
import OTFilterSearch from "./OTFilterSearch";
import OTRuleSettings from "./OTRuleSettings";
import EmployeeOTCalculation from "./EmployeeOTCalculation";
import OTSingleEmployee from "./OTSingleEmployee";
import OTSummary from "./OTSummary";
import OTMonthlyTrend from "./OTMonthlyTrend";

const OvertimePayCalculation = () => {
  const getTodayMonthDateRange = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const format = (d) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    };

    return {
      fromDate: format(firstDay),
      toDate: format(lastDay),
      selectedMonth: month,
    };
  };

  const initialDates = getTodayMonthDateRange();

  const [activeTab, setActiveTab] = useState("OT Calculation");

  const [filters, setFilters] = useState({
    fromDate: initialDates.fromDate,
    toDate: initialDates.toDate,
    selectedMonth: initialDates.selectedMonth,
    department: "All Departments",
    employeeSearch: "",
    otType: "All",
  });

  const handleFilterChange = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  return (
    <div className="min-h-screen bg-slate-50 p-1 sm:p-0">
      <div className="mx-auto max-w-[1600px]">
        {/* Page Header */}
        <OTPageHeader />

        {/* Navigation */}
        <OTNavigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

              {/* OT Settings tab */}
      {activeTab === "OT Settings" ? (
        <div className="mt-3">
          <OTRuleSettings />
        </div>
      ) : activeTab === "OT Summary" ? (
        <div className="mt-3 max-w-2xl">
          <OTSummary filters={filters} />
        </div>
      ) : activeTab === "OT Approval" ? (
        <div className="mt-3">
          <EmployeeOTCalculation
            filters={filters}
            approvalOnly={true}
          />
        </div>
      ) : (

          <>


            {/* Filter + OT Rules */}
            <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,2.2fr)_minmax(320px,1fr)]">
              <OTFilterSearch
                filters={filters}
                onFilterChange={handleFilterChange}
              />

              <OTRuleSettings />
            </div>

            {/* Employee OT Calculation */}
            <EmployeeOTCalculation filters={filters} />

            {/* Bottom Section */}
            <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.4fr)_minmax(360px,1fr)]">
              <OTSingleEmployee />

              <div className="grid grid-cols-1 gap-3">
                <OTSummary filters={filters} />
                <OTMonthlyTrend />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default OvertimePayCalculation;
