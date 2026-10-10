import { useEffect, useState } from "react";
import { UserRound, IndianRupee } from "lucide-react";
import { getEmployeeSalarySummaryApi } from "../../../Api/hrms.js";

const SummaryRow = ({ label, value, highlight = false }) => {
  return (
    <div
      className={`flex items-center justify-between border-b border-slate-100 py-1.5 last:border-b-0 ${
        highlight ? "text-red-600" : ""
      }`}
    >
      <span
        className={`text-xs ${
          highlight ? "font-bold text-red-600" : "text-slate-600"
        }`}
      >
        {label}
      </span>

      <span
        className={`text-xs font-semibold ${
          highlight ? "text-red-600" : "text-slate-700"
        }`}
      >
        {value}
      </span>
    </div>
  );
};

const EmployeeSummary = ({ employeeId, onRepaymentHistoryChange }) => {
  // Dummy data: employee select hone se pehle dikhega
  const [salarySummary, setSalarySummary] = useState({
    EmployeeName: "Select an Employee",
    EmployeeCode: " ",
    Designation: " ",
    DepartmentName: " ",
    EmploymentStatus: " ",
    BasicSalary: " ",
    GrossSalary: " ",
    PreviousAdvances: " ",
    TotalAdvanceAmount: " ",
    RecoveredAmount: " ",
    OutstandingAmount: " ",
  });

  const [salaryLoading, setSalaryLoading] = useState(false);
  // const [repaymentHistory, setRepaymentHistory] = useState([]);

  // Employee select hone par API call hogi
  useEffect(() => {
    if (!employeeId) return;

    const fetchSalarySummary = async () => {
      try {
        setSalaryLoading(true);

        const response = await getEmployeeSalarySummaryApi(employeeId);

        console.log("SALARY SUMMARY API:", response);
        console.log("repaymetn wala chij", response.data.repaymentHistory);

        if (response?.status === 1 && response?.data) {
          const data =
            response.data.employeeSummary ?? response.data;

          setSalarySummary((previous) => ({
            ...previous,
            ...data,
          }));

        // setRepaymentHistory(response?.data?.repaymentHistory || []);
        onRepaymentHistoryChange?.( response.data.repaymentHistory || []);
        }

      } catch (error) {
        console.error("SALARY SUMMARY ERROR:", error);
      } finally {
        setSalaryLoading(false);
      }
    };

    fetchSalarySummary();
  }, [employeeId]);

  // Amount ko Indian currency format mein dikhayega
  const formatAmount = (amount) =>
    Number(amount ?? 0).toLocaleString("en-IN");

  // Employee ke initials
  const initials =
    salarySummary.EmployeeName === "Select an Employee"
      ? "EM"
      : salarySummary.EmployeeName
          .split(" ")
          .filter(Boolean)
          .slice(0, 2)
          .map((name) => name[0])
          .join("")
          .toUpperCase();

  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2.5">
        <UserRound className="h-4 w-4 text-[#042e41]" />

        <h2 className="text-sm font-bold text-[#042e41]">
          Employee Summary
        </h2>
      </div>

      <div className="p-3">
        {/* Employee Details */}
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#042e41]/10 text-lg font-bold text-[#042e41]">
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="truncate text-sm font-bold text-[#042e41]">
                {salarySummary.EmployeeName}
              </h3>

              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                {salarySummary.EmploymentStatus || "---"}
              </span>
            </div>

            <p className="text-xs text-slate-500">
              {salarySummary.EmployeeCode || "---"}
            </p>

            <p className="truncate text-xs text-slate-500">
              {[
                salarySummary?.DesignationName,
                salarySummary?.DepartmentName,
              ]
                .filter(Boolean)
                .join(" | ") || "---"}
            </p>
          </div>
        </div>

        {/* Salary Details */}
        {salaryLoading ? (
          <p className="py-6 text-center text-xs text-slate-500">
            Loading salary summary...
          </p>
        ) : (
          <div className="mt-2">
            <SummaryRow
              label="Basic Salary (₹)"
              value={formatAmount(salarySummary.BasicSalary)}
            />

            <SummaryRow
              label="Gross Salary (₹)"
              value={formatAmount(salarySummary.GrossSalary)}
            />

            <SummaryRow
              label="Previous Advances"
              value={salarySummary.PreviousAdvances ?? 0}
            />

            <SummaryRow
              label="Total Advance Amount"
              value={`₹ ${formatAmount(salarySummary.TotalAdvanceAmount)}`}
            />

            <SummaryRow
              label="Recovered Amount"
              value={`₹ ${formatAmount(salarySummary.RecoveredAmount)}`}
            />

            <SummaryRow
              label="Outstanding Advance"
              value={`₹ ${formatAmount(salarySummary.OutstandingAdvance)}`}
              highlight
            />
          </div>
        )}

        {/* Note */}
        <div className="mt-2 flex items-center gap-1 text-[9px] text-slate-400">
          <IndianRupee className="h-3 w-3" />
          Advance balance is recovered through payroll.
        </div>
      </div>
    </section>
  );
};

export default EmployeeSummary;
