const DutyCell = ({ value = "" }) => {
  const duty = String(value).trim().toUpperCase();

  const dutyStyles = {
    M: "bg-[#c9f3e4] text-slate-800",
    E: "bg-[#fff5bf] text-slate-800",
    N: "bg-[#f4d9e8] text-slate-800",
    OFF: "bg-[#eef2f7] text-slate-700",
  };

  const style = dutyStyles[duty] || "bg-white text-slate-700";

  return (
    <td
      className={`h-[25px] w-[25px] min-w-[25px] border border-[#d0d7dc] p-0 text-center align-middle ${style}`}
    >
      <span className="text-[9px] font-medium">{duty}</span>
    </td>
  );
};

export default DutyCell;
