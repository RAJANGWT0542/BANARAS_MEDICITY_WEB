const AttendanceSummary = ({ summary }) => {
  const summaryData = [
    {
      label: "Total Employees",
      value: summary?.TotalEmployees ?? 0,
    },
    {
      label: "Total Present Days",
      value: summary?.TotalPresentDays ?? 0,
    },
    {
      label: "Total Absent Days",
      value: summary?.TotalAbsentDays ?? 0,
    },
    {
      label: "Total Leave Days",
      value: summary?.TotalLeaveDays ?? 0,
    },
    {
      label: "Total Half Days",
      value: summary?.TotalHalfDays ?? 0,
    },
  ];

  return (
    <div className="w-full overflow-hidden border border-slate-300 bg-white">
      {/* ================= TITLE ================= */}
      <div className="flex h-[23px] items-center justify-center bg-[#063b67]">
        <h3 className="text-[11px] font-bold leading-none text-white">
          Summary (All Departments)
        </h3>
      </div>

      {/* ================= TABLE ================= */}
      <table className="w-full table-fixed border-collapse">
        <thead>
          <tr>
            {summaryData.map((item) => (
              <th
                key={item.label}
                className="h-[27px] border border-slate-300 bg-[#dbeaf4] px-1 text-center text-[9px] font-bold leading-[10px] text-slate-800"
              >
                {item.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          <tr>
            {summaryData.map((item) => (
              <td
                key={item.label}
                className="h-[25px] border border-slate-300 bg-white text-center text-[10px] font-medium text-slate-700"
              >
                {item.value}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default AttendanceSummary;