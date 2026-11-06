const DutyCell = ({ value = "", day, employee, record, onDoubleClick }) => {
  const raw = String(value ?? "").trim();
  let duty = raw.toUpperCase();

  if (duty.includes("NIGHT") || duty === "N") {
    duty = "N";
  } else if (duty.includes("MORNING") || duty === "M") {
    duty = "M";
  } else if (duty.includes("EVENING") || duty === "E") {
    duty = "E";
  } else {
    duty = ""; // if Not then empty
  }

  const dutyStyles = {
    M: "bg-[#c9f3e4] text-slate-800",
    E: "bg-[#fff5bf] text-slate-800",
    N: "bg-[#f4d9e8] text-slate-800",
  };

  const style = dutyStyles[duty] || "bg-white text-slate-700";
  const hasDetailRecord = Boolean(record?.DutyRosterDetailId);

  const tooltipText = hasDetailRecord
    ? `Double click to change shift (${record.ShiftName || (duty === 'N' ? 'Night Shift' : duty === 'M' ? 'Morning Shift' : 'Shift')})`
    : duty
    ? `Shift: ${duty}`
    : "Double click to select shift";

  return (
    <td
      onDoubleClick={() => onDoubleClick?.(employee, day, record)}
      title={tooltipText}
      className={`h-[25px] w-[25px] min-w-[25px] border border-[#d0d7dc] p-0 text-center align-middle cursor-pointer hover:ring-1 hover:ring-[#042E41] hover:brightness-95 transition select-none ${style}`}
    >
      <span className="text-[9px] font-medium">{duty}</span>
    </td>
  );
};

export default DutyCell;
