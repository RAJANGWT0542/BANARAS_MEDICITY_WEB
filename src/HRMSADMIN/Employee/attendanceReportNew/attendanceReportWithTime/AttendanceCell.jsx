const AttendanceCell = ({
  status,
  isWeekend = false,
  checkInTime = null,
  checkOutTime = null,
}) => {
  const isOffDay = isWeekend || status === "WO" || status === "R";

  const statusStyles = {
    P: "text-[#159447] bg-white",
    A: "text-[#e53935] bg-white",
    L: "text-[#174bd1] bg-white",
    H: "text-[#d97706] bg-amber-50/40",
    R: "text-slate-600 bg-[#e5e5e5]",
    WFH: "text-[#8b5cf6] bg-purple-50/40",
    WO: "text-slate-600 bg-[#e5e5e5]",
  };

  const formatTime = (time) => {
    if (!time) return "";
    let timeStr = String(time).trim();
    if (timeStr.includes("T")) {
      timeStr = timeStr.split("T")[1];
    }
    const parts = timeStr.split(":");
    if (parts.length < 2) return timeStr;
    const hour = Number(parts[0]);
    if (isNaN(hour)) return timeStr;
    const minutes = parts[1].padStart(2, "0");
    const period = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;
    return `${String(formattedHour).padStart(2, "0")}:${minutes} ${period}`;
  };

  const formattedIn = formatTime(checkInTime);
  const formattedOut = formatTime(checkOutTime);
  const hasTimes = Boolean(formattedIn || formattedOut);

  const getStatusColor = () => {
    switch (status) {
      case "P":
        return "text-[#159447]";
      case "A":
        return "text-[#e53935]";
      case "L":
        return "text-[#174bd1]";
      case "H":
        return "text-[#d97706]";
      case "WFH":
        return "text-[#8b5cf6]";
      case "WO":
      case "R":
        return "text-slate-600";
      default:
        return "text-slate-500";
    }
  };

  const cellBg = isOffDay
    ? "bg-[#e5e5e5]"
    : statusStyles[status]
      ? statusStyles[status].split(" ")[1]
      : "bg-white";

  return (
    <td
      className={`h-[56px] min-h-[56px] w-[82px] min-w-[82px] max-w-[82px] overflow-hidden border border-[#d0d7dc] px-1 py-1 text-center align-middle ${cellBg}`}
    >
      {hasTimes ? (
        <div className="flex flex-col items-center justify-center gap-0.5 leading-tight">
          <span className={`text-[10px] font-bold ${getStatusColor()}`}>
            {status || "P"}
          </span>

          {formattedIn && (
            <span className="whitespace-nowrap text-[8px] font-semibold text-[#159447]">
              In: {formattedIn}
            </span>
          )}

          {formattedOut && (
            <span className="whitespace-nowrap text-[8px] font-semibold text-[#2563eb]">
              Out: {formattedOut}
            </span>
          )}
        </div>
      ) : (
        <span
          className={`text-[10px] font-bold leading-none ${getStatusColor()}`}
        >
          {status || "-"}
        </span>
      )}
    </td>
  );
};

export default AttendanceCell;
