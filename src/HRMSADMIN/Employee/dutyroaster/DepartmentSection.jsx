import EmployeeRow from "./EmployeeRow";

const DepartmentSection = ({
  department,
  departmentNumber,
  days,
  totalColumns,
}) => {
  return (
    <>
      <tr>
        <td
          colSpan={totalColumns}
          className="h-[27px] border border-[#c6d0d6] bg-[#c9e5f5] px-2"
        >
          <span className="text-[11px] font-bold text-slate-800">
            {departmentNumber}. {department.departmentName}
          </span>
        </td>
      </tr>

      {department.employees.map((employee, index) => (
        <EmployeeRow
          key={employee.EmployeeId ?? employee.EmployeeCode ?? index}
          employee={employee}
          rowNumber={index + 1}
          days={days}
        />
      ))}
    </>
  );
};

export default DepartmentSection;
