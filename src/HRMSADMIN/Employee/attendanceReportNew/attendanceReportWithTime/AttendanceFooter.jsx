import AttendanceSummary from "./AttendanceSummary";

const AttendanceFooter = ({ summary }) => {
  return (
    <div className="mt-2 w-full overflow-hidden">
       <AttendanceSummary summary={summary} />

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