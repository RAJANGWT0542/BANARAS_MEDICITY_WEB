import { getEmployeeStructureByEmployeeIdApi } from "../../../Api/hrms.js";
import { useEffect, useState } from "react";

const formatCurrency = (value) => {
  if (value == null || value === "") {
    return "—";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
};

const AmountList = ({ title, items = [], type, total }) => {
  const isEarning = type === "earning";

  return (
    <div className="overflow-hidden rounded-md border border-slate-200">
      <div className="flex items-center justify-between bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700">
        <span>{title}</span>
        <span>Amount (₹)</span>
      </div>

      {items.map((item, index) => (
        <div
          key={`${item.name}-${index}`}
          className="flex items-center justify-between gap-2 border-t border-slate-100 px-3 py-2 text-[11px]"
        >
          <span className="text-slate-600">{item.name}</span>

          <span className="font-medium text-slate-700">
            {formatCurrency(item.amount)}
          </span>
        </div>
      ))}

      <div
        className={`flex items-center justify-between gap-2 border-t px-3 py-2 text-xs font-bold ${
          isEarning
            ? "border-emerald-100 bg-emerald-50 text-emerald-800"
            : "border-rose-100 bg-rose-50 text-rose-800"
        }`}
      >
        <span>Total {isEarning ? "Earnings" : "Deductions"}</span>
        <span>{formatCurrency(total)}</span>
      </div>
    </div>
  );
};

const SalaryDetails = ({ employeeId, companyId, branchIds, month, year }) => {
  const [salaryData, setSalaryData] = useState([]);
  useEffect(() => {
    const fetchEmployeeSalaryDetails = async () => {
      if (!employeeId) return;
      try {
        const response = await getEmployeeStructureByEmployeeIdApi(Number(companyId), String(branchIds), Number(employeeId));
        console.log("Employee Salary API Response:", response.data);
        const apiSalary = response?.data?.[0];
        console.log("Employee Salary Details:", apiSalary);
        if (!apiSalary) {
          console.warn("Salary details not found.");
          return;
        }

        const mappedSalary = {
          month: apiSalary.SalaryPeriod,

          earnings: [
            {
              name: "Basic Salary",
              amount: apiSalary.BasicSalary,
            },
            {
              name: "DA",
              amount: apiSalary.DA,
            },
            {
              name: "HRA",
              amount: apiSalary.HRA,
            },
            {
              name: "Conveyance",
              amount: apiSalary.ConveyanceAllowance,
            },
            {
              name: "Medical Allowance",
              amount: apiSalary.MedicalAllowance,
            },
            {
              name: "Other Allowance",
              amount: apiSalary.OtherAllowance,
            },
          ],

          deductions: [
            {
              name: "Provident Fund (PF)",
              amount: apiSalary.PFEmployee,
            },
            {
              name: "ESI",
              amount: apiSalary.ESICEmployee,
            },
            {
              name: "Professional Tax",
              amount: apiSalary.ProfessionalTax,
            },
            {
              name: "Income Tax (TDS)",
              amount: apiSalary.TDS,
            },
            {
              name: "Other Deductions",
              amount: apiSalary.OtherDeduction,
            },
          ],

          totalEarnings: apiSalary.GrossSalary,
          totalDeductions: apiSalary.TotalDeduction,
          netPay: apiSalary.NetSalary,
        };

        console.log("Mapped Salary:", mappedSalary);

        setSalaryData(mappedSalary);
      } catch (error) {
        console.error("Employee Salary API Error:", error);
      }
    };

    fetchEmployeeSalaryDetails();
  }, [employeeId, companyId, branchIds, month, year]);

  const earnings = salaryData?.earnings || [];

  const deductions = salaryData?.deductions || [];

  const totalEarnings =
    salaryData?.totalEarnings ??
    earnings.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  const totalDeductions =
    salaryData?.totalDeductions ??
    deductions.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  const netPay = salaryData?.netPay ?? totalEarnings - totalDeductions;

  return (
    <section className="h-full rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-3 py-3">
        <h3 className="text-sm font-bold text-slate-800">
          Salary Details ({salaryData?.month || "Current Month"})
        </h3>
      </div>

      <div className="space-y-3 p-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <AmountList
            title="Earnings"
            items={earnings}
            type="earning"
            total={totalEarnings}
          />

          <AmountList
            title="Deductions"
            items={deductions}
            type="deduction"
            total={totalDeductions}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-emerald-50 px-3 py-3">
          <div>
            <p className="text-xs font-semibold text-emerald-800">
              Net Pay (Take Home)
            </p>

            <p className="text-[10px] text-emerald-700">
              Earnings − Deductions
            </p>
          </div>

          <p className="text-xl font-bold text-emerald-800">
            {formatCurrency(netPay)}
          </p>
        </div>
      </div>
    </section>
  );
};

export default SalaryDetails;