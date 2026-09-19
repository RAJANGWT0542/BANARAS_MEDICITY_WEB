import React from "react";
import AttendanceEmployeeRow from "./AttendanceEmployeeRow";

const AttendanceDepartment = ({
  attendance = [],
  attendanceDays = [],
}) => {
  if (!attendance.length) {
    return (
      <tr>
        <td
          colSpan={4 + attendanceDays.length + 5}
          className="border border-slate-300 py-4 text-center text-[10px] text-slate-500"
        >
          No attendance data found.
        </td>
      </tr>
    );
  }

  // =====================================================
  // GROUP EMPLOYEES BY DEPARTMENT
  // =====================================================
  const departmentMap = new Map();

  attendance.forEach((employee) => {
    const departmentId = employee?.DepartmentId;

    if (!departmentId) {
      return;
    }

    if (!departmentMap.has(departmentId)) {
      departmentMap.set(departmentId, {
        id: departmentId,
        name: employee?.DepartmentName ?? "",
        code: employee?.DepartmentCode ?? "",
        shortName: employee?.DepartmentShortName ?? "",
        employees: [],
      });
    }

    departmentMap
      .get(departmentId)
      .employees.push(employee);
  });

  const departments = Array.from(
    departmentMap.values()
  );

  const totalColumns =
    4 + attendanceDays.length + 5;

  return (
    <>
      {departments.map((department, departmentIndex) => (
        <React.Fragment key={department.id}>

          {/* ================= DEPARTMENT HEADER ================= */}
          <tr>
            <td
              colSpan={totalColumns}
              className="h-[26px] border border-[#c6d0d6] bg-[#c9efd8] px-2 py-0"
            >
              <div className="flex h-full items-center">

                <span className="mr-1 text-[11px] font-bold text-slate-800">
                  {departmentIndex + 1}.
                </span>

                <span className="text-[11px] font-bold text-slate-800">
                  {department.name}
                </span>

              </div>
            </td>
          </tr>

          {/* ================= EMPLOYEES ================= */}
          {department.employees.map((employee) => (
            <AttendanceEmployeeRow
              key={employee.EmployeeId}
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