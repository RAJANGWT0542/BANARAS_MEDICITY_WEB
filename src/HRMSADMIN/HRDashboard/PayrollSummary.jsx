import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Wallet } from "lucide-react";
import { useAuth } from "../../../hook/AuthContext";
import { getMonthlySalaryDistributionApi } from "../../../Api/hrms";

const formatCurrency = (amount) => {
  const n = Number(amount);
  if (!Number.isFinite(n)) return "₹ 0";
  return `₹ ${n.toLocaleString("en-IN")}`;
};

const PayrollSummary = ({
  departmentId,
  departmentIds: propDepartmentIds,
  branchIds: propBranchIds,
  assignedDeptsLoaded: propAssignedDeptsLoaded,
}) => {
  const {
    user,
    refreshKey,
    assignedDepartmentIds,
    assignedDeptsLoaded: authAssignedDeptsLoaded,
    fetchAssignDepartmentApi,
    selectedDepartmentIds,
    selectedBranchIds,
    branchesLoaded,
  } = useAuth();

  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;
  const userId = user?.UserId;
  const roleName = user?.RoleName;
  const isAdmin = String(roleName || "").trim().toLowerCase() === "admin";

  const assignedDeptsLoaded =
    propAssignedDeptsLoaded !== undefined ? propAssignedDeptsLoaded : authAssignedDeptsLoaded;

  const departmentIds = useMemo(() => {
    if (selectedDepartmentIds) {
      return selectedDepartmentIds;
    }
    if (propDepartmentIds !== undefined) {
      return propDepartmentIds;
    }
    if (departmentId !== undefined) {
      return departmentId;
    }
    return isAdmin ? assignedDepartmentIds : null;
  }, [selectedDepartmentIds, propDepartmentIds, departmentId, isAdmin, assignedDepartmentIds]);

  const effectiveBranchIds =
    (propBranchIds !== undefined ? propBranchIds : selectedBranchIds) ||
    (branchId != null ? String(branchId) : null);

  useEffect(() => {
    if (user?.EmployeeId && isAdmin && !assignedDeptsLoaded && fetchAssignDepartmentApi) {
      fetchAssignDepartmentApi(user.EmployeeId);
    }
  }, [user?.EmployeeId, isAdmin, assignedDeptsLoaded, fetchAssignDepartmentApi]);

  const now = new Date();
  const salaryMonth = now.getMonth() + 1;
  const salaryYear = now.getFullYear();

  const isQueryEnabled =
    Boolean(companyId && effectiveBranchIds) &&
    branchesLoaded &&
    (!isAdmin || assignedDeptsLoaded);

  const {
    data: payroll = null,
    isLoading: loading,
    error: queryError,
  } = useQuery({
    queryKey: [
      "monthlySalaryDistribution",
      companyId,
      effectiveBranchIds,
      salaryMonth,
      salaryYear,
      userId,
      departmentIds,
      roleName,
      refreshKey,
    ],
    queryFn: async () => {
      const payload = {
        companyId,
        branchIds: String(effectiveBranchIds),
        salaryMonth,
        salaryYear,
        employeeId: null,
        createdBy: userId,
        departmentIds: departmentIds ? String(departmentIds) : null,
      };

      const response = await getMonthlySalaryDistributionApi(payload);
      if (response?.status === 1) {
        const first = Array.isArray(response?.data)
          ? response.data[0]
          : response?.data;
        return first || null;
      }
      return null;
    },
    enabled: isQueryEnabled,
  });

  const error = queryError ? "Failed to load salary distribution." : null;

  const breakdown = [
    { id: "basic", title: "Basic Salary", amount: payroll?.BasicSalary },
    { id: "allowances", title: "Allowances", amount: payroll?.Allowances },
    { id: "deductions", title: "Deductions", amount: payroll?.Deductions },
    { id: "totalCost", title: "Total Payroll Cost", amount: payroll?.TotalPayrollCost },
  ];

  const change = Number(payroll?.PercentageChange ?? 0);
  const isUp = change >= 0;
  const hasPrevious = Number(payroll?.PreviousMonthPayroll ?? 0) > 0;

  return (
    <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm min-h-full overflow-y-auto scrollbar-hide">
      <h3 className="mb-3 text-sm font-bold text-slate-800">
        Payroll Summary (This Month)
      </h3>

      {loading ? (
        <div className="py-6 text-center text-xs text-slate-500">
          Loading payroll…
        </div>
      ) : error ? (
        <div className="py-6 text-center text-xs text-rose-500">{error}</div>
      ) : !payroll ? (
        <div className="py-6 text-center text-xs text-slate-500">
          No payroll data available for this month.
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Wallet size={24} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs text-slate-500">
                Net Payroll · {payroll?.EmployeeCount ?? 0} employees
              </p>

              <p className="text-xl font-bold text-slate-800">
                {formatCurrency(payroll?.NetPayroll)}
              </p>
            </div>

            <div className="text-right">
              <p
                className={`text-xs font-semibold ${
                  isUp ? "text-emerald-600" : "text-rose-500"
                }`}
              >
                {isUp ? "▲" : "▼"} {isUp ? "+" : ""}
                {change}%
              </p>
              <p className="text-[10px] text-slate-500">
                {hasPrevious
                  ? `vs ${formatCurrency(payroll?.PreviousMonthPayroll)}`
                  : "No previous data"}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 xl:grid-cols-4">
            {breakdown.map((item) => (
              <div
                key={item.id}
                className="min-w-0 rounded-md border border-slate-100 bg-slate-50 px-2 py-3 text-center"
              >
                <p className="truncate text-xs font-bold text-slate-700">
                  {formatCurrency(item.amount)}
                </p>

                <p className="mt-1 text-[10px] text-slate-500">{item.title}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default PayrollSummary;