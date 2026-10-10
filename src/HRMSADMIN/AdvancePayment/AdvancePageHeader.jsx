import { Plus, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDepartments } from "../../../Api/hrms";
import { useAuth } from "../../../hook/AuthContext";
import { downloadAdvancePaymentExcel } from "./advancePaymentExcel.js";
import DateRangePicker from "../../utils/DateRangePicker.jsx";

const AdvancePageHeader = ({
  onNewRequest,
  selectedDepartment,
  setSelectedDepartment,
  selectedYear,
  setSelectedYear,
  advanceRequests = []
}) => {
  const [departments, setDepartments] = useState([]);
  const { user, fromDate: authFromDate, toDate: authToDate, setDateRange } = useAuth();
  const companyId = user?.CompanyId;
  const branchId = user?.BranchId;

  const [localFromDate, setLocalFromDate] = useState('2026-09-01');
  const [localToDate, setLocalToDate] = useState('2026-09-30');

  const fromDate = authFromDate || localFromDate;
  const toDate = authToDate || localToDate;

  const handleDateChange = (start, end) => {
    if (setDateRange) {
      setDateRange(start, end);
    } else {
      setLocalFromDate(start);
      setLocalToDate(end);
    }
  };

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await getDepartments(companyId, branchId);
        console.log('DEPARTMENT RESPONSE:', response);
        if (response?.status === 1 && Array.isArray(response?.data)) {
          setDepartments(response.data);
        }
      } catch (error) {
        console.error('DEPARTMENT API ERROR:', error);
      }
    };

    fetchDepartments();
  }, [companyId, branchId]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-3">
      {/* Filters */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap items-center">
        {/* Year Select */}
        <select
          value={selectedYear || '2026'}
          onChange={(e) => setSelectedYear?.(e.target.value)}
          className="h-8 w-full pointer inputBox sm:w-28 px-2 text-[12px]"
        >
          <option value="2026">2026</option>
          <option value="2025">2025</option>
          <option value="2024">2024</option>
          <option value="2023">2023</option>
        </select>

        {/* Department */}
        <select
          value={selectedDepartment || ''}
          onChange={(e) => setSelectedDepartment?.(e.target.value)}
          className="h-8 w-full pointer inputBox sm:w-42 px-2 text-[12px]"
        >
          <option value="">All Departments</option>

          {departments.map((department) => (
            <option key={department.DepartmentId} value={department.DepartmentId}>
              {department.DepartmentName}
            </option>
          ))}
        </select>

        {/* Date */}
        <DateRangePicker
          fromDate={fromDate}
          toDate={toDate}
          onDateChange={handleDateChange}
          modal={true}
        />

        <button
          type="button"
          onClick={() => downloadAdvancePaymentExcel(advanceRequests)}
          className="flex h-9 items-center justify-center gap-1 rounded-md bg-emerald-600 px-5 pointer text-[12px] font-semibold text-white hover:bg-emerald-700"
        >
          <Download className="h-4 w-4" />
          Export
        </button>
      </div>

      <button
        type="button"
        onClick={() => navigate("/advance-request-form")}
        className="flex h-9 items-center gap-1.5 rounded-md bg-[#042e41] px-5 text-xs font-semibold !text-white transition hover:bg-[#063c53]"
      >
        <Plus className="h-4 w-4" />
        New Advance Request
      </button>
    </div>
  );
};

export default AdvancePageHeader;