import React from "react";

const RosterNotes = () => {
  return (
    <div className="h-full border-b border-slate-300 lg:border-b-0 lg:border-r">
      <div className="px-3 py-2">
        <h3 className="text-xs font-bold text-slate-700 sm:text-sm">
          Notes :
        </h3>
      </div>

      <div className="px-3 pb-3">
        <ul className="space-y-1 text-[9px] leading-relaxed text-slate-700 sm:text-[10px]">
          <li>
            • Duty roster is subject to change as per business
            requirements.
          </li>

          <li>
            • Employees are requested to check their shifts
            regularly.
          </li>

          <li>
            • In case of swap, prior approval from reporting
            manager is mandatory.
          </li>

          <li>
            • Contact HR for any clarification.
          </li>
        </ul>

        <div className="mt-2 flex min-h-[45px] items-center justify-center bg-green-100 px-2 text-center">
          <div>
            <p className="text-sm font-bold leading-tight text-slate-800">
              Discipline Today 🌿
            </p>

            <p className="text-sm font-bold leading-tight text-slate-800">
              A Better Tomorrow
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RosterNotes;