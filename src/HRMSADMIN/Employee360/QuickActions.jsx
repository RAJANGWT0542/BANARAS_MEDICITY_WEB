const actions = [
  { id: "apply-leave", label: "Apply Leave", icon: "▦" },
  { id: "raise-request", label: "Raise Request", icon: "▤" },
  { id: "download-payslip", label: "Download Payslip", icon: "⬇" },
  { id: "request-certificate", label: "Request Certificate", icon: "♙" },
  { id: "send-message", label: "Send Message", icon: "➤" },
  { id: "more-actions", label: "More Actions", icon: "•••" },
];

const QuickActions = ({ onAction }) => {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <h3 className="mb-3 text-sm font-bold text-slate-800">Quick Actions</h3>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={() => onAction?.(action.id)}
            className="flex items-center justify-center gap-2 rounded-md border border-slate-100 bg-sky-50 px-3 py-3 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-sky-100"
          >
            <span className="text-base text-blue-600">{action.icon}</span>
            <span>{action.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default QuickActions;
