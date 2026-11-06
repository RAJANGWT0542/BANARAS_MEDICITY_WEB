import EmployeeRow from "./EmployeeRow";

const DepartmentSection = ({
  department,
  departmentNumber,
  days,
  totalColumns,
  onCellDoubleClick,
}) => {
  const headcount = department?.employees?.length ?? 0;

  return (
    <>
      <tr>
        <td
          colSpan={totalColumns}
          className="h-[27px] border border-[#c6d0d6] bg-[#c9e5f5] px-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-800">
              {departmentNumber}. {department.departmentName}
            </span>
            <span className="text-[10px] font-semibold text-slate-700 bg-white/80 px-2 py-0.5 rounded border border-[#b2d3eb]">
              Headcount: {headcount}
            </span>
          </div>
        </td>
      </tr>

      {department.employees.map((employee, index) => (
        <EmployeeRow
          key={employee.EmployeeId ?? employee.EmployeeCode ?? index}
          employee={employee}
          rowNumber={index + 1}
          days={days}
          onCellDoubleClick={onCellDoubleClick}
        />
      ))}
    </>
  );
};

export default DepartmentSection;
