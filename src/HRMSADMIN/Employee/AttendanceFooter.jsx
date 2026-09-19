import AttendanceRemarks from "./AttendanceRemarks";
import AttendanceSummary from "./AttendanceSummary";

const AttendanceFooter = ({ summary }) => {
  return (
    <div className="mt-2 w-full overflow-hidden">
      <div className="grid grid-cols-1 gap-2 lg:grid-cols-[29%_39%_32%] lg:gap-0">
        
        <div className="lg:pr-2">
      
    <div className="flex h-full min-h-[68px] flex-col rounded-[3px] border border-slate-300 bg-white">
      {/* Header */}
      <div className="px-3 pt-2">
        <h3 className="text-[10px] font-bold text-slate-700">
          Attendance Legend
        </h3>
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-x-5 gap-y-1 px-3 pb-2 pt-1">
        {/* P */}
        <div className="flex items-center gap-2">
          <span className="flex h-[19px] w-[28px] items-center justify-center rounded-[1px] bg-[#16a765] text-[10px] font-bold text-white">
            P
          </span>

          <span className="text-[9px] font-medium text-slate-700">
            Present
          </span>
        </div>

        {/* H */}
        <div className="flex items-center gap-2">
          <span className="flex h-[19px] w-[28px] items-center justify-center rounded-[1px] bg-[#2196d2] text-[10px] font-bold text-white">
            H
          </span>

          <span className="text-[9px] font-medium text-slate-700">
            Half Day
          </span>
        </div>

        {/* A */}
        <div className="flex items-center gap-2">
          <span className="flex h-[19px] w-[28px] items-center justify-center rounded-[1px] bg-[#ef2024] text-[10px] font-bold text-white">
            A
          </span>

          <span className="text-[9px] font-medium text-slate-700">
            Absent
          </span>
        </div>

        {/* R */}
        <div className="flex items-center gap-2">
          <span className="flex h-[19px] w-[28px] items-center justify-center rounded-[1px] bg-[#d9d9d9] text-[10px] font-bold text-white">
            R
          </span>

          <span className="text-[9px] font-medium text-slate-700">
            Weekly Off / Holiday
          </span>
        </div>

        {/* L */}
        <div className="flex items-center gap-2">
          <span className="flex h-[19px] w-[28px] items-center justify-center rounded-[1px] bg-[#174bd1] text-[10px] font-bold text-white">
            L
          </span>

          <span className="text-[9px] font-medium text-[#c58a22]">
            Leave
          </span>
        </div>
      </div>
    </div>

        </div>

        <div className="lg:px-2">
          <AttendanceSummary summary={summary} />
        </div>

        <div className="lg:pl-2">
          <AttendanceRemarks />
        </div>

      </div>

      <div className="mt-2 flex min-h-[27px] items-center justify-between bg-[#063b67] px-5 py-1">
        <p className="text-[9px] font-medium italic tracking-wide text-white sm:text-[10px]">
          Work Today for a Stronger Tomorrow
        </p>

        <p className="text-[8px] font-bold tracking-wide text-white sm:text-[9px]">
          GRAVITY WEB TECHNOLOGIES PRIVATE LIMITED
        </p>
      </div>
    </div>
  );
};

export default AttendanceFooter;