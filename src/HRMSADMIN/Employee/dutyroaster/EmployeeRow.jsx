import DutyCell from "./DutyCell";

const EmployeeRow = ({ employee, rowNumber, days, onCellDoubleClick }) => {
  const getDutyValue = (day) => {
    const dayNumber = typeof day === "object" ? day.date : day;
    const fullDate = typeof day === "object" ? day.fullDate : null;

    const value =
      employee?.[String(dayNumber)] ??
      employee?.[`Day${dayNumber}`] ??
      (fullDate ? employee?.[fullDate] : null) ??
      "";

    return value == null ? "" : String(value);
  };

  const getDutyRecord = (day) => {
    const dayNumber = typeof day === "object" ? day.date : day;
    const fullDate = typeof day === "object" ? day.fullDate : null;

    return (
      employee?.dutyRecords?.[String(dayNumber)] ??
      employee?.dutyRecords?.[`Day${dayNumber}`] ??
      (fullDate ? employee?.dutyRecords?.[fullDate] : null) ??
      null
    );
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

      {days.map((day) => {
        const record = getDutyRecord(day);
        return (
          <DutyCell
            key={`${employee?.EmployeeId ?? employeeCode}-${day.date}`}
            value={getDutyValue(day)}
            day={day}
            employee={employee}
            record={record}
            onDoubleClick={onCellDoubleClick}
          />
        );
      })}

      <td className="w-[55px] border border-[#cfd6da] text-center text-[9px] text-slate-700 font-semibold">
        {days.length}
      </td>
    </tr>
  );
};

export default EmployeeRow;
