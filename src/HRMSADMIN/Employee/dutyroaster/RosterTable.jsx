import React, { useMemo } from "react";
import DepartmentSection from "./DepartmentSection";

const getMonthDays = (year, month) => {
  const totalDays = new Date(year, month, 0).getDate();

  return Array.from({ length: totalDays }, (_, index) => {
    const date = index + 1;

    const weekday = new Date(year, month - 1, date).getDay();
    const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    return {
      date,
      day: weekdayNames[weekday],
    };
  });
};

const RosterTable = ({ employees = [], month = 9, year = 2026 }) => {
  const days = useMemo(() => getMonthDays(year, month), [year, month]);

  const departments = useMemo(() => {
    const departmentMap = new Map();

    employees.forEach((employee) => {
      const departmentId =
        employee.DepartmentId ?? employee.DepartmentName ?? "unknown";

      if (!departmentMap.has(departmentId)) {
        departmentMap.set(departmentId, {
          departmentId,
          departmentName: employee.DepartmentName || "Department",
          employees: [],
        });
      }

      departmentMap.get(departmentId).employees.push(employee);
    });

    return Array.from(departmentMap.values());
  }, [employees]);

  const totalColumns = 4 + days.length + 1;

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[1100px] table-fixed border-collapse">
        <thead>
          <tr className="bg-[#063b67] text-white">
            <th
              rowSpan={2}
              className="w-[40px] border border-[#9db3c4] px-1 py-2 text-center text-[9px]"
            >
              S.No.
            </th>

            <th
              rowSpan={2}
              className="w-[145px] border border-[#9db3c4] px-1 py-2 text-center text-[9px]"
            >
              Employee Name
            </th>

            <th
              rowSpan={2}
              className="w-[95px] border border-[#9db3c4] px-1 py-2 text-center text-[9px]"
            >
              Employee ID
            </th>

            <th
              rowSpan={2}
              className="w-[125px] border border-[#9db3c4] px-1 py-2 text-center text-[9px]"
            >
              Designation
            </th>

            <th
              colSpan={days.length}
              className="border border-[#9db3c4] px-1 py-1 text-center text-[10px]"
            >
              Date (1 - {days.length})
            </th>

            <th
              rowSpan={2}
              className="w-[55px] border border-[#9db3c4] px-1 py-2 text-center text-[9px]"
            >
              Total Days
            </th>
          </tr>

          <tr className="bg-white">
            {days.map((day) => (
              <th
                key={day.date}
                className="w-[25px] min-w-[25px] border border-[#9db3c4] px-0 py-1 text-center text-[8px] font-bold"
              >
                <div>{day.date}</div>
                <div className="font-normal">{day.day}</div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {departments.map((department, index) => (
            <DepartmentSection
              key={department.departmentId}
              department={department}
              departmentNumber={index + 1}
              days={days}
              totalColumns={totalColumns}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RosterTable;
