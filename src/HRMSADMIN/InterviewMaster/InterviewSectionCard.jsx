const InterviewSectionCard = ({
  title,
  actionLabel,
  onAction,
  actionIcon,
  children,
}) => {
  return (
    <section className="flex h-full flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div
        className="flex min-h-[32px] items-center justify-between gap-2 px-3 py-1"
        style={{ backgroundColor: "#e2f1fa" }}
      >
        <h2
          className="min-w-0 truncate text-xs font-semibold sm:text-sm"
          style={{ color: "#042e41" }}
        >
          {title}
        </h2>

        {actionLabel && (
          <button
            type="button"
            onClick={onAction}
            className="flex shrink-0 items-center gap-1 rounded px-3 py-1 text-[10px] font-medium text-white transition hover:opacity-90 sm:text-xs"
            style={{ backgroundColor: "#042e41" }}
          >
            {actionIcon}
            {actionLabel}
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 p-1.5 sm:p-2">
        {children}
      </div>
    </section>
  );
};

export default InterviewSectionCard;