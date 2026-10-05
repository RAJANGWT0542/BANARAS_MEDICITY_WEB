import { Users, Clock3, IndianRupee } from "lucide-react";
import { useEffect, useState } from "react";
import { getAllOTEmployeesApi } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";

const OTSummary = ({ filters }) => {
  const { refreshKey } = useAuth();
  const [otData, setOtData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fromDate = filters?.fromDate;
  const toDate = filters?.toDate;

  useEffect(() => {
    if (fromDate && toDate) {
      fetchOTSummaryData();
    }
  }, [fromDate, toDate, refreshKey]);

  const fetchOTSummaryData = async () => {
    try {
      setLoading(true);
      const res = await getAllOTEmployeesApi(fromDate, toDate);
      const data = res?.data || [];
      setOtData(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log("Error fetching OT summary data:", err);
      setOtData([]);
    } finally {
      setLoading(false);
    }
  };

  // Local filtering based on filters
  const filteredData = otData.filter((emp) => {
    if (
      filters?.department &&
      filters.department !== "All Departments" &&
      filters.department !== "All"
    ) {
      if (emp.DepartmentName !== filters.department) return false;
    }
    if (filters?.employeeSearch?.trim()) {
      const term = filters.employeeSearch.toLowerCase().trim();
      const matchName = emp.EmployeeName?.toLowerCase().includes(term);
      const matchCode = emp.EmployeeCode?.toLowerCase().includes(term);
      if (!matchName && !matchCode) return false;
    }
    if (filters?.otType && filters.otType !== "All") {
      const dayName = emp.DayName || "";
      const isWeekend = dayName === "Saturday" || dayName === "Sunday";
      const isHoliday =
        emp.AttendanceStatus === "Holiday" ||
        emp.WorkMode === "Holiday" ||
        (emp.OTRate && emp.OTRate >= 2.0);

      if (filters.otType === "Weekday" && (isWeekend || isHoliday)) return false;
      if (filters.otType === "Weekend" && !isWeekend) return false;
      if (filters.otType === "Holiday" && !isHoliday) return false;
    }
    return true;
  });

  // Unique Employee Count (no duplicates for same EmployeeId)
  const totalEmployees = new Set(
    filteredData.map((emp) => emp.EmployeeId)
  ).size;

  // Total OT Hours
  const totalOtHours = filteredData.reduce(
    (acc, emp) => acc + Number(emp.OTHours || 0),
    0
  );

  // Total OT Amount
  const totalOtAmount = filteredData.reduce(
    (acc, emp) => acc + Number(emp.OTAmount || 0),
    0
  );

  const summary = [
    {
      label: "Total Employees",
      value: loading ? "..." : String(totalEmployees),
      icon: Users,
    },
    {
      label: "Total OT Hours",
      value: loading
        ? "..."
        : totalOtHours.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }),
      icon: Clock3,
    },
    {
      label: "Total OT Amount",
      value: loading
        ? "..."
        : `₹${totalOtAmount.toLocaleString("en-IN", {
            maximumFractionDigits: 2,
          })}`,
      icon: IndianRupee,
    },
  ];

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-[#042e41]">OT Summary</h2>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
        {summary.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-md border border-slate-100 bg-slate-50 p-2.5"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#042e41]/10">
                <Icon className="h-4 w-4 text-[#042e41]" />
              </div>

              <div>
                <p className="text-[11px] text-slate-500">{item.label}</p>
                <p className="text-sm font-bold text-[#042e41]">{item.value}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OTSummary;