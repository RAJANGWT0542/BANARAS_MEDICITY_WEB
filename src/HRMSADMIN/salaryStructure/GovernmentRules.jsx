import { CheckCircle2, Landmark } from "lucide-react";

const GovernmentRules = ({ rules }) => {
  return (
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <h3 className="border-b border-[#042e41]/20 bg-[#042e41]/5 px-3 py-2 text-xs font-bold text-[#042e41]">
        6. Statutory & Government Rules
      </h3>

      <div className="p-3">
        <div className="mb-3 flex flex-col items-center justify-center rounded-md bg-slate-50 p-3 text-center">
          <Landmark size={32} className="mb-1 text-slate-600" />
          <p className="text-sm font-bold text-slate-800">भारत सरकार</p>
          <p className="text-[10px] text-slate-600">Government of India</p>
        </div>

        <p className="mb-2 text-[11px] font-medium text-slate-600">
          Configured as per applicable rules:
        </p>

        <div className="space-y-2">
          {rules.map((rule) => (
            <div key={rule.id} className="flex items-start gap-2 text-[11px] text-slate-700">
              <CheckCircle2
                size={13}
                className={rule.enabled ? "mt-0.5 shrink-0 text-emerald-600" : "mt-0.5 shrink-0 text-slate-300"}
              />
              <span>{rule.name}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-md border border-[#042e41]/20 bg-[#042e41]/5 p-2.5 text-[10px] leading-relaxed text-[#042e41]">
          <strong>Note:</strong> Rates and limits are configurable and should be updated as per latest Government notifications.
        </div>
      </div>
    </section>
  );
};

export default GovernmentRules;
