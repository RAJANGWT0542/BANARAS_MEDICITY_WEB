import ShiftTiming from "./ShiftTiming";
import DepartmentHeadcount from "./DepartmentHeadcount";
import RosterNotes from "./RosterNotes";
import ApprovalSection from "./ApprovalSection";

const RosterFooter = () => {
  return (
    <footer className="mt-2 w-full overflow-hidden rounded-sm border border-slate-300 bg-white">
      <div className="grid grid-cols-1 lg:grid-cols-4">
        {/* Column 1 */}
        <ShiftTiming />

        {/* Column 2 */}
        <DepartmentHeadcount />

        {/* Column 3 */}
        <RosterNotes />

        {/* Column 4 */}
        <ApprovalSection />
      </div>

      <div className="flex min-h-[45px] flex-col items-center justify-between gap-1 bg-[#063b67] px-4 py-2 text-white sm:flex-row">
        <p className="text-center text-[9px] font-semibold tracking-wide sm:text-left sm:text-[15px]">
          GRAVITY WEB TECHNOLOGIES PRIVATE LIMITED
        </p>

        <p className="text-center text-[9px] sm:text-[14px]">
          Innovative Solutions for a Healthier Tomorrow
        </p>
      </div>
    </footer>
  );
};

export default RosterFooter;
