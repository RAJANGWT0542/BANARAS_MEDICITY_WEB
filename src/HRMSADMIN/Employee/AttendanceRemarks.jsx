import React from "react";

const AttendanceRemarks = () => {
  return (
    <div className="h-full min-h-[68px] rounded-[3px] border border-slate-300 bg-white px-3 py-2">
      {/* Title */}
      <h3 className="text-[10px] font-bold text-slate-700">
        Remarks :
      </h3>

      {/* Writing Lines */}
      <div className="mt-1 space-y-[7px]">
        <div className="h-[1px] w-full bg-slate-300" />

        <div className="h-[1px] w-full bg-slate-300" />

        <div className="h-[1px] w-full bg-slate-300" />

        <div className="h-[1px] w-full bg-slate-300" />
      </div>
    </div>
  );
};

export default AttendanceRemarks;