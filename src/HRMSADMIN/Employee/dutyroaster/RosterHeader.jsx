import logo from '../../../assets/logotrsp.png'
const RosterHeader = ({ month = "", location = "", departmentName = "" }) => {
  return (
    <header className="w-full bg-white">
      <div className="flex flex-col items-center gap-3 px-3 py-3 lg:flex-row lg:items-start lg:justify-between lg:px-4">
        {/* ================= LOGO ================= */}
        <div className="flex w-full items-center justify-center lg:w-[250px] lg:justify-start">
          <div className="text-center lg:text-left">
            <img
              src={logo}
              alt="Logo"
              className="mx-auto h-8 w-auto object-contain sm:h-10 lg:mx-0"
            />

            <p className="mt-1 text-[8px] italic text-slate-500 sm:text-[9px]">
              Innovating for a Better Tomorrow
            </p>
          </div>
        </div>

        {/* ================= TITLE ================= */}
        <div className="flex w-full max-w-[575px] flex-col items-center">
          <div className="w-full rounded-[3px]  px-3 py-2.5 text-center ">
            <h1 className="text-[15px] font-extrabold leading-none tracking-[0.02em] text-[#063b67] sm:text-[15px] lg:text-[15px]">
              EMPLOYEE DUTY ROSTER
            </h1>

            <p className="mt-1 text-[12px] font-medium leading-none tracking-wide text-black sm:text-[12px] lg:text-[12px]">
              (Department Wise{departmentName ? ` - ${departmentName}` : ''})
            </p>
          </div>
        </div>

        {/* ================= RIGHT SIDE ================= */}
        <div className="flex w-full flex-col items-center lg:w-[250px] lg:items-end">
         
          {/* Month + Location */}
          <div className="mt-2 flex w-full flex-nowrap items-center justify-center gap-2 lg:justify-end">
            {/* Month */}
            <div className="flex h-[29px] shrink-0 items-center overflow-hidden rounded-[4px] border border-[#b7d4e8] bg-[#dceefa] shadow-sm">
              <span className="px-2 text-[10px] font-medium text-slate-700 sm:text-[11px]">
                Month :
              </span>

              <span className="border-l border-[#b7d4e8] px-2 text-[11px] font-bold text-slate-800 sm:text-[12px]">
                {month}
              </span>
            </div>

            
          </div>
        </div>
      </div>
    </header>
  );
};

export default RosterHeader;
