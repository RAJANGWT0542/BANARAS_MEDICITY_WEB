const shiftCodes = [
  {
    code: "M",
    label: "Morning Shift",
    timing: "09:00 AM – 05:00 PM",
  },
  {
    code: "E",
    label: "Evening Shift",
    timing: "01:00 PM – 09:00 PM",
  },
  {
    code: "N",
    label: "Night Shift",
    timing: "09:00 PM – 06:00 AM",
  },
  {
    code: "OFF",
    label: "Weekly Off",
    timing: "",
  },
  {
    code: "WH",
    label: "Holiday",
    timing: "",
  },
];

const ShiftTiming = () => {
  const getCodeStyle = (code) => {
    const styles = {
      M: "bg-green-500 text-white",
      E: "bg-yellow-300 text-slate-800",
      N: "bg-pink-200 text-pink-700",
      OFF: "bg-slate-200 text-slate-700",
      WH: "bg-red-200 text-red-700",
    };

    return styles[code] || "bg-slate-100 text-slate-700";
  };

  return (
    <div className="h-full border-b border-slate-300 lg:border-b-0 lg:border-r">
      <div className="bg-[#063b67] px-3 py-2">
        <h3 className="text-[10px] font-semibold !text-white sm:text-sm ">
          Shift Timing & Codes
        </h3>
      </div>

      <div className="space-y-1.5 p-3">
        {shiftCodes.map((shift) => (
          <div
            key={shift.code}
            className="flex items-center gap-2 text-[10px] sm:text-xs"
          >
            <span
              className={`flex h-5 min-w-[32px] items-center justify-center rounded-sm font-bold ${getCodeStyle(
                shift.code
              )}`}
            >
              {shift.code}
            </span>

            <span className="font-medium text-slate-700">
              {shift.label}
            </span>

            {shift.timing && (
              <span className="text-slate-600">
                ({shift.timing})
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ShiftTiming;
