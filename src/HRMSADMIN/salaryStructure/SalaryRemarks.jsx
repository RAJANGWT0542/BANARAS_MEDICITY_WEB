
const SalaryRemarks = ({ value, onChange }) => {
  const maxLength = 500;

  return (
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <h3 className="border-b border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-800">
        8. Remarks
      </h3>

      <div className="p-3">
        <textarea
          value={value}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
          placeholder="Enter remarks..."
          className="w-full resize-y rounded-md border border-slate-300 p-2 text-xs text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100"
        />

        <p className="mt-1 text-right text-[10px] text-slate-400">
          {value.length}/{maxLength}
        </p>
      </div>
    </section>
  );
};

export default SalaryRemarks;
