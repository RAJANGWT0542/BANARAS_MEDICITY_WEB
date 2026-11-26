import getShiftDisplayCode, { getShiftDisplayColors } from "./shiftDisplay";

const formatShiftTime = (time) => {
  if (!time) return "";

  const [hoursPart, minutes] = String(time).trim().split(":");
  const hours = Number(hoursPart);
  if (!Number.isInteger(hours) || !minutes) return String(time);

  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  return `${String(displayHours).padStart(2, "0")}:${minutes} ${period}`;
};

const DutyCell = ({ value = "", day, employee, record, onDoubleClick }) => {
  const raw = String(value ?? "").trim();
  const duty = raw
    ? getShiftDisplayCode(record?.ShiftName ? record : raw)
    : "";

  const style = duty
    ? getShiftDisplayColors(duty)
    : { backgroundColor: "#ffffff", color: "#334155" };
  const hasDetailRecord = Boolean(record?.DutyRosterDetailId);
  const shiftName =
    record?.ShiftName ||
    (duty === "N" ? "Night Shift" : duty === "M" ? "Morning" : duty);
  const startTime = formatShiftTime(record?.StartTime);
  const endTime = formatShiftTime(record?.EndTime);
  const timing = startTime && endTime ? ` (${startTime} - ${endTime})` : "";
  const tooltipText = hasDetailRecord
    ? `Double click to change shift (${shiftName || "Shift"}${timing})`
    : duty
      ? `Shift: ${shiftName || duty}${timing}`
      : "Double click to select shift";

  return (
    <td
      onDoubleClick={() => onDoubleClick?.(employee, day, record)}
      title={tooltipText}
      style={style}
      className="h-[25px] w-[25px] min-w-[25px] border border-[#d0d7dc] p-0 text-center align-middle cursor-pointer hover:ring-1 hover:ring-[#042E41] hover:brightness-95 transition select-none"
    >
      <span className="text-[9px] font-medium">{duty}</span>
    </td>
  );
};

export default DutyCell;
