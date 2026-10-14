// const AttendanceCell = ({ status, isWeekend = false }) => {
//   const statusStyles = {
//     P: "text-[#159447] bg-white",
//     A: "text-[#e53935] bg-white",
//     L: "text-[#174bd1] bg-white",
//     H: "text-[#2196d2] bg-white",
//     R: "text-slate-500 bg-[#e5e5e5]",
//     WFH: "text-[#8b5cf6] bg-white",
//     WO: "text-slate-500 bg-[#e5e5e5]",

  

//   };

//   const style = statusStyles[status] || "text-slate-500 bg-white";

// return (
//   <td
//     className={`h-[26px] w-[28px] min-w-[28px] border border-[#d0d7dc] p-0 text-center align-middle ${
//       isWeekend ? "bg-[#e5e5e5]" : style
//     }`}
//   >
//     <span
//       className={`text-[9px] font-bold leading-none ${
//         isWeekend && (status === "R" || status === "WO")
//           ? "text-slate-500"
//           : status === "P"
//             ? "text-[#159447]"
//             : status === "A"
//               ? "text-[#e53935]"
//               : status === "L"
//                 ? "text-[#174bd1]"
//                 : status === "H"
//                   ? "text-[#2196d2]"
//                   : status === "WFH"
//                     ? "text-[#8b5cf6]"
//                     : status === "WO"
//                       ? "text-slate-500"
//                       : "text-slate-500"
//       }`}
//     >
//       {status}
//     </span>
//   </td>
// );
// };

// export default AttendanceCell;


const AttendanceCell = ({
  status,
  isWeekend = false,
  checkInTime = null,
  checkOutTime = null,
}) => {
  const statusStyles = {
    P: "text-[#159447] bg-white",
    A: "text-[#e53935] bg-white",
    L: "text-[#174bd1] bg-white",
    H: "text-[#2196d2] bg-white",
    R: "text-slate-500 bg-[#e5e5e5]",
    WFH: "text-[#8b5cf6] bg-white",
    WO: "text-slate-500 bg-[#e5e5e5]",
  };

  const formatTime = (time) => {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const hour = Number(hours);
    const period = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;

    return `${String(formattedHour).padStart(2, "0")}:${minutes} ${period}`;
  };

  const style = statusStyles[status] || "text-slate-500 bg-white";

  const statusColor =
    status === "P"
      ? "text-[#159447]"
      : status === "A"
        ? "text-[#e53935]"
        : status === "L"
          ? "text-[#174bd1]"
          : status === "H"
            ? "text-[#2196d2]"
            : status === "WFH"
              ? "text-[#8b5cf6]"
              : "text-slate-500";

  return (
<td
  className={`h-[60px] min-h-[60px] w-[82px] min-w-[82px] max-w-[82px] overflow-hidden border border-[#d0d7dc] px-0.5 py-1 text-center align-middle ${
    isWeekend ? "bg-[#e5e5e5]" : style
  }`}
>
      {status === "P" ? (
        <div className="flex flex-col items-center justify-center gap-0.5 leading-tight">
          <span className="text-[10px] font-bold text-[#159447]">
            P
          </span>

          <span className="whitespace-nowrap text-[8px] font-medium text-[#159447]">
            In: {formatTime(checkInTime)}
          </span>

         {checkOutTime&& <span className="whitespace-nowrap text-[8px] font-medium text-[#2563eb]">
            Out: {formatTime(checkOutTime)}
          </span>}
        </div>
      ) : (
        <span
          className={`text-[9px] font-bold leading-none ${
            isWeekend && (status === "R" || status === "WO")
              ? "text-slate-500"
              : statusColor
          }`}
        >
          {status}
        </span>
      )}
    </td>
  );
};

export default AttendanceCell;
