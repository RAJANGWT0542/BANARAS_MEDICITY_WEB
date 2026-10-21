const AttendanceCell = ({ status, isWeekend = false }) => {
  const statusStyles = {
    P: "text-[#159447] bg-white",
    A: "text-[#e53935] bg-white",
    L: "text-[#174bd1] bg-white",
    H: "text-[#2196d2] bg-white",
    R: "text-slate-500 bg-[#e5e5e5]",
    WFH: "text-[#8b5cf6] bg-white",
    WO: "text-slate-500 bg-[#e5e5e5]",

  

  };

  const style = statusStyles[status] || "text-slate-500 bg-white";

return (
  <td
    className={`h-[26px] w-[28px] min-w-[28px] border border-[#d0d7dc] p-0 text-center align-middle ${
      isWeekend ? "bg-[#e5e5e5]" : style
    }`}
  >
    <span
      className={`text-[9px] font-bold leading-none ${
        isWeekend && (status === "R" || status === "WO")
          ? "text-slate-500"
          : status === "P"
            ? "text-[#159447]"
            : status === "A"
              ? "text-[#e53935]"
              : status === "L"
                ? "text-[#174bd1]"
                : status === "H"
                  ? "text-[#2196d2]"
                  : status === "WFH"
                    ? "text-[#8b5cf6]"
                    : status === "WO"
                      ? "text-slate-500"
                      : "text-slate-500"
      }`}
    >
      {status}
    </span>
  </td>
);
};

export default AttendanceCell;