const ApprovalSection = () => {
  const fields = [
    "Prepared By",
    "Checked By",
    "Approved By",
    "Date",
  ];

  return (
    <div className="h-full">
      <div className="space-y-3 px-3 py-2">
        {fields.map((field) => (
          <div
            key={field}
            className="grid grid-cols-[75px_1fr] items-center gap-2"
          >
            <span className="text-[9px] font-medium text-slate-700 sm:text-[10px]">
              {field}
            </span>

            <div className="border-b border-slate-400" />
          </div>
        ))}
      </div>

      <div className="mt-3 text-center">
        <p className="font-serif text-sm italic text-slate-700">
          Work Together, Grow Together
        </p>

        <div className="mx-auto mt-1 h-[2px] w-[130px] bg-emerald-600" />
      </div>
    </div>
  );
};

export default ApprovalSection;