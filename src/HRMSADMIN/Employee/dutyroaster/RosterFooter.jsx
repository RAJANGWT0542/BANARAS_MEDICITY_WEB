import ShiftTiming from "./ShiftTiming";
import DepartmentHeadcount from "./DepartmentHeadcount";
import RosterNotes from "./RosterNotes";

const RosterFooter = ({
  departmentId,
  departmentIds,
  companyId,
  branchId,
  employees,
}) => {
  return (
    <footer className="mt-2 w-full overflow-hidden rounded-sm border border-slate-300 bg-white">
      <div className="grid grid-cols-1 lg:grid-cols-3">
        <ShiftTiming employees={employees} />
        <DepartmentHeadcount
          departmentId={departmentId || departmentIds}
          companyId={companyId}
          branchId={branchId}
          employees={employees}
        />
        <RosterNotes />
      </div>

      <div className="flex min-h-[45px] flex-col items-center justify-between gap-1 bg-[#063b67] px-4 py-2 text-white sm:flex-row">
        <p className="text-center text-[5px] font-semibold tracking-wide sm:text-left sm:text-[11px]">
          GRAVITY WEB TECHNOLOGIES PRIVATE LIMITED
        </p>

        <p className="text-center text-[9px] sm:text-[10px]">
          Innovative Solutions for a Healthier Tomorrow
        </p>
      </div>
    </footer>
  );
};

export default RosterFooter;
