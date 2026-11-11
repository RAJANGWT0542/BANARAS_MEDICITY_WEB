import { TrendingUp, ChevronDown } from "lucide-react";
import { getMonthlyTrendApi, getAllEmployeeListApi } from "../../../Api/hrms";
import { useEffect, useState } from "react";
import { useAuth } from "../../../hook/AuthContext";

const OTMonthlyTrend = () => {
  const { user, selectedDepartmentIds, assignedDepartmentIds, assignedDeptsLoaded } = useAuth();
  const [monthlyData, setMonthlyData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [selectedMonths, setSelectedMonths] = useState(6);
  const [loading, setLoading] = useState(false);

  const isAdmin = String(user?.RoleName || '').trim().toLowerCase() === 'admin';
  const effectiveDepartmentIds =
    selectedDepartmentIds || (isAdmin ? assignedDepartmentIds : null) || null;

  useEffect(() => {
    if (user?.CompanyId && user?.BranchId) {
      if (isAdmin && !assignedDeptsLoaded) return;
      fetchEmployeeList();
    }
  }, [user?.CompanyId, user?.BranchId, effectiveDepartmentIds, isAdmin, assignedDeptsLoaded]);

  useEffect(() => {
    handleGetMonthlyTrend();
  }, [selectedMonths, selectedEmployeeId]);

  const fetchEmployeeList = async () => {
    try {
      const payload = {
        companyId: user?.CompanyId,
        branchIds: String(user?.BranchId),
        departmentIds: effectiveDepartmentIds,
        roleName: user?.RoleName || null,
      };
      const response = await getAllEmployeeListApi(payload);
      const list = response?.data || response || [];
      setEmployees(Array.isArray(list) ? list : []);
    } catch (error) {
      console.log("Error fetching employee list:", error);
    }
  };

  const handleGetMonthlyTrend = async () => {
    try {
      setLoading(true);
      const empId = selectedEmployeeId ? Number(selectedEmployeeId) : null;
      const res = await getMonthlyTrendApi(selectedMonths, empId);
      const data = res?.data || [];
      setMonthlyData(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log("Error fetching monthly trend:", error);
      setMonthlyData([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      {/* Header */}
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#042e41]/10">
            <TrendingUp className="h-4 w-4 text-[#042e41]" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#042e41]">Monthly OT Trend</h2>
            <p className="text-[11px] text-slate-500">
              Showing last {selectedMonths} {selectedMonths === 1 ? "month" : "months"}
            </p>
          </div>
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Employee Dropdown */}
          <div className="relative">
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="h-8 w-36 appearance-none rounded-md border border-slate-300 bg-white px-2 pr-7 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            >
              <option value="">All Employees</option>
              {employees.map((emp) => (
                <option key={emp.EmployeeId} value={emp.EmployeeId}>
                  {emp.EmployeeName} ({emp.EmployeeCode})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          </div>

          {/* Months Dropdown */}
          <div className="relative">
            <select
              value={selectedMonths}
              onChange={(e) => setSelectedMonths(Number(e.target.value))}
              className="h-8 w-28 appearance-none rounded-md border border-slate-300 bg-white px-2 pr-7 text-xs text-slate-700 outline-none focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
            >
              <option value={1}>Last 1 Month</option>
              <option value={2}>Last 2 Months</option>
              <option value={3}>Last 3 Months</option>
              <option value={4}>Last 4 Months</option>
              <option value={5}>Last 5 Months</option>
              <option value={6}>Last 6 Months</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[350px] text-left">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] text-slate-500">
              <th className="px-2 py-2 font-medium">Month</th>
              <th className="px-2 py-2 font-medium">OT Hours</th>
              <th className="px-2 py-2 text-right font-medium">OT Amount</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="py-6 text-center text-xs text-slate-400">
                  Loading trend data...
                </td>
              </tr>
            ) : monthlyData.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-6 text-center text-xs text-slate-400">
                  No trend data available
                </td>
              </tr>
            ) : (
              monthlyData.map((item, index) => (
                <tr
                  key={item.Month || item.month || index}
                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                >
                  <td className="px-2 py-2 text-xs font-medium text-slate-700">
                    {item.Month || item.month || "N/A"}
                  </td>
                  <td className="px-2 py-2 text-xs text-slate-600">
                    {item.OTHours ?? item.hours ?? "0.00"}
                  </td>
                  <td className="px-2 py-2 text-right text-xs font-semibold text-[#042e41]">
                    {item.OTAmount ?? item.amount ?? "₹0.00"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OTMonthlyTrend;
