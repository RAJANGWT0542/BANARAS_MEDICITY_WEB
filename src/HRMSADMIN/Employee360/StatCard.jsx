const StatCard = ({
  icon,
  title,
  value,
  subtitle,
  iconBg = "bg-blue-100",
  iconColor = "text-blue-600",
  valueColor = "text-slate-800",
}) => {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl ${iconBg} ${iconColor}`}
      >
        {icon}
      </div>

      <div className="min-w-0">
        <p className="truncate text-xs text-slate-500">{title}</p>

        <p className={`mt-0.5 text-xl font-bold ${valueColor}`}>
          {value ?? "—"}
        </p>

        {subtitle && (
          <p className="truncate text-[10px] text-slate-500">{subtitle}</p>
        )}
      </div>
    </div>
  );
};

export default StatCard;
