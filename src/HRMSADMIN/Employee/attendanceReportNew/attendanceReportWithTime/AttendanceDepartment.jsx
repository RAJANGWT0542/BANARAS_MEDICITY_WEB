import React from "react";
import AttendanceEmployeeRow from "./AttendanceEmployeeRow";

const AttendanceDepartment = ({
  attendance = [],
  attendanceDays = [],
}) => {
  const totalColumns = 4 + attendanceDays.length + 13;

  if (!attendance.length) {
    return (
      <tr>
        <td
          colSpan={totalColumns}
          className="border border-slate-300 py-8 text-center text-xs font-medium text-slate-500 bg-white"
        >
          No attendance records found for this period.
        </td>
      </tr>
    );
  }

  const departmentMap = new Map();

  attendance.forEach((employee) => {
    const departmentId = employee?.DepartmentId || "other";

    if (!departmentMap.has(departmentId)) {
      departmentMap.set(departmentId, {
        id: departmentId,
        name: employee?.DepartmentName || "General",
        code: employee?.DepartmentCode ?? "",
        shortName: employee?.DepartmentShortName ?? "",
        employees: [],
      });
    }

    departmentMap.get(departmentId).employees.push(employee);
  });

  const departments = Array.from(departmentMap.values());

  return (
    <>
      {departments.map((department, departmentIndex) => (
        <React.Fragment key={department.id}>
          {/* ================= DEPARTMENT BANNER ================= */}
          <tr>
            <td
              colSpan={totalColumns}
              className="h-[30px] border border-[#c6d0d6] bg-[#c9efd8] px-3 py-0"
            >
              <div className="sticky left-4 flex h-full items-center text-[11px] font-bold text-[#063b67] w-max select-none">
                <span className="mr-1.5 rounded bg-[#063b67] px-1.5 py-0.5 text-[10px] text-white">
                  {departmentIndex + 1}
                </span>
                <span className="tracking-wide uppercase">
                  {department.name}
                </span>
                <span className="ml-2 text-[10px] font-semibold text-slate-600">
                  ({department.employees.length} {department.employees.length === 1 ? "Employee" : "Employees"})
                </span>
              </div>
            </td>
          </tr>

          {/* ================= EMPLOYEES ================= */}
          {department.employees.map((employee, empIdx) => (
            <AttendanceEmployeeRow
              key={employee?.EmployeeId || `${department.id}-${empIdx}`}
              employee={employee}
              attendanceDays={attendanceDays}
            />
          ))}
        </React.Fragment>
      ))}
    </>
  );
};

export default AttendanceDepartment;