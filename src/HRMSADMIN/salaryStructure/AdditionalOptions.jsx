
const AdditionalOptions = ({ options, onChange }) => {
  const toggleOption = (id, checked) => {
    onChange(
      options.map((option) =>
        option.id === id ? { ...option, checked } : option
      )
    );
  };

  return (
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <h3 className="border-b border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-800">
        7. Additional Options
      </h3>

      <div className="space-y-3 p-3">
        {options.map((option) => (
          <label key={option.id} className="flex cursor-pointer items-start gap-2 text-[11px] text-slate-700">
            <input
              type="checkbox"
              checked={option.checked}
              onChange={(e) => toggleOption(option.id, e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-blue-600"
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </section>
  );
};

export default AdditionalOptions;
