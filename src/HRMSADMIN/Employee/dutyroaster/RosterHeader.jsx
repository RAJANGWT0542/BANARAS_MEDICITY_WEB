const RosterHeader = ({ month = "", location = "" }) => {
  return (
    <header className="w-full bg-white">
      <div className="flex flex-col items-center gap-3 px-3 py-3 lg:flex-row lg:items-start lg:justify-between lg:px-4">
        {/* ================= LOGO ================= */}
        <div className="flex w-full items-center justify-center lg:w-[250px] lg:justify-start">
          <div className="text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start">
              {/* Temporary Gravity Logo */}
              <div className="mr-2 flex h-10 w-10 items-center justify-center rounded-md bg-slate-800 text-2xl font-bold text-white">
                G
              </div>

              <div>
                <h2 className="text-2xl font-extrabold leading-none tracking-wide text-slate-800">
                  GRAVITY
                </h2>

                <p className="text-[8px] font-semibold tracking-wide text-slate-600 sm:text-[9px]">
                  WEB TECHNOLOGIES PRIVATE LIMITED
                </p>
              </div>
            </div>

            <p className="mt-1 text-[8px] italic text-slate-500 sm:text-[9px]">
              Innovating for a Better Tomorrow
            </p>
          </div>
        </div>

        {/* ================= TITLE ================= */}
        <div className="flex w-full max-w-[575px] flex-col items-center">
          <div className="w-full rounded-[3px] bg-[#063b67] px-3 py-2.5 text-center shadow-sm sm:px-5 sm:py-3">
            <h1 className="text-[23px] font-extrabold leading-none tracking-[0.02em] text-white sm:text-[29px] lg:text-[34px]">
              EMPLOYEE DUTY ROSTER
            </h1>

            <p className="mt-1 text-[16px] font-medium leading-none tracking-wide text-white sm:text-[19px] lg:text-[21px]">
              (Department Wise)
            </p>
          </div>

          <p className="mt-1.5 text-center text-[8px] font-bold tracking-[0.18em] text-[#163d5d] sm:text-[10px] lg:text-[11px]">
            PLAN&nbsp;&nbsp; | &nbsp;&nbsp;COORDINATE&nbsp;&nbsp; | &nbsp;&nbsp;
            DELIVER&nbsp;&nbsp; | &nbsp;&nbsp;TOGETHER
          </p>
        </div>

        {/* ================= RIGHT SIDE ================= */}
        <div className="flex w-full flex-col items-center lg:w-[250px] lg:items-end">
          <p className="font-serif text-[19px] italic leading-none text-[#163d5d] sm:text-[20px]">
            People&nbsp;&nbsp;/&nbsp;&nbsp;Process&nbsp;&nbsp;/&nbsp;&nbsp;Progress
          </p>

          <p className="mt-2 text-[13px] font-semibold leading-none text-[#163d5d] sm:text-[14px]">
            Together We Grow
          </p>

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

            {/* Location */}
            <div className="flex h-[29px] shrink-0 items-center overflow-hidden rounded-[4px] border border-[#b7d4e8] bg-[#dceefa] shadow-sm">
              <span className="px-2 text-[10px] font-medium text-slate-700 sm:text-[11px]">
                Location :
              </span>

              <span className="border-l border-[#b7d4e8] px-2 text-[11px] font-bold text-slate-800 sm:text-[12px]">
                {location}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default RosterHeader;
