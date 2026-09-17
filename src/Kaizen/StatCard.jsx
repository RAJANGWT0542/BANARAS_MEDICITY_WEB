const StatCard = ({
  icon: Icon,
  value,
  title,
  comparison,
  iconBg,
  valueColor,
}) => {
  return (
    <div className="flex min-h-[92px] flex-1 items-center gap-3 rounded-lg border border-white bg-white px-3 py-3 shadow-sm">
      {/* Icon */}
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${iconBg}`}
      >
        <Icon size={24} />
      </div>

      {/* Content */}
      <div className="min-w-0">
        <p
          className={`text-xl font-bold leading-none ${valueColor}`}
        >
          {value}
        </p>
        <p className="mt-1 text-[11px] font-medium text-[#123A70]">
          {title}
        </p>
        <div className="mt-1 flex items-center gap-1">
          <span className="text-[9px] text-gray-400">
            {comparison}
          </span>
        </div>
      </div>
    </div>
  );
};

export default StatCard;
