import {
  Info,
} from "lucide-react";

const ImportantGuidelines = () => {
  const guidelines = [
    "Advance will be deducted from salary in equal installments.",
    "Attach valid proof documents (if applicable).",
    "Maximum eligible amount is based on company policy.",
    "Request will be processed after approval from Reporting Manager and HR.",
    "Advance is non-interest bearing and for genuine needs only.",
  ];

  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-slate-200 bg-[#042e41]/5 px-3 py-2.5">
        <Info className="h-4 w-4 text-[#042e41]" />

        <h2 className="text-sm font-bold text-[#042e41]">
          Important Guidelines
        </h2>
      </div>

      <div className="p-3">
        <ul className="space-y-2">
          {guidelines.map((item, index) => (
            <li
              key={index}
              className="flex items-start gap-2 text-[10px] leading-4 text-slate-600"
            >
              <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-[#042e41]" />

              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ImportantGuidelines;