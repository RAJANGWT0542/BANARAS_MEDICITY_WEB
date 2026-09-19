import DutyCell from "./DutyCell";

const EmployeeRow = ({ employee, rowNumber, days }) => {
  const getDutyValue = (dayNumber) => {

    const value =
      employee?.[String(dayNumber)] ??
      employee?.[`Day${dayNumber}`] ??
      "";

    return value == null ? "" : String(value);
  };

  const employeeName =
    employee?.EmployeeName ??
    employee?.FullName ??
    "";

  const employeeCode =
    employee?.EmployeeCode ??
    employee?.EmployeeId ??
    "";

  const designation =
    employee?.DesignationName ??
    employee?.Designation ??
    "";

  return (
    <tr className="h-[25px] bg-white">
      <td className="w-[40px] border border-[#cfd6da] px-1 text-center text-[9px] text-slate-700">
        {employee?.SNo ?? employee?.SN ?? rowNumber}
      </td>

      <td className="w-[145px] border border-[#cfd6da] px-2 text-left text-[9px] text-slate-700">
        {employeeName || "—"}
      </td>

      <td className="w-[95px] border border-[#cfd6da] px-1 text-center text-[9px] text-slate-700">
        {employeeCode || "—"}
      </td>

      <td className="w-[125px] border border-[#cfd6da] px-1 text-left text-[9px] text-slate-700">
        {designation || "—"}
      </td>

      {days.map((day) => (
        <DutyCell
          key={`${employee?.EmployeeId ?? employeeCode}-${day.date}`}
          value={getDutyValue(day.date)}
        />
      ))}

      <td className="w-[55px] border border-[#cfd6da] text-center text-[9px] text-slate-700">
        {days.length}
      </td>
    </tr>
  );
};

export default EmployeeRow;
