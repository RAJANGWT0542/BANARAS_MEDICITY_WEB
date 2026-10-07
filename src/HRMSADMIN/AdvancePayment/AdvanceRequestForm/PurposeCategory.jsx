import { Circle, CircleCheck } from "lucide-react";

const categories = [
  "Medical",
  "Education",
  "Personal",
  "Marriage",
  "Home Loan",
  "Others",
];

const PurposeCategory = ({ value, onChange }) => {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-medium text-slate-700">
        Purpose / Category <span className="text-red-500">*</span>
      </label>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map((category) => {
          const selected = value === category;

          return (
            <button
              key={category}
              type="button"
              onClick={() => onChange(category)}
              className={`flex h-9 items-center justify-center gap-1.5 rounded-md border px-2 text-[11px] font-medium transition ${
                selected
                  ? "border-[#042e41]/20 bg-[#042e41]/5 text-[#042e41]"
                  : "border-slate-200 bg-white text-slate-600 hover:border-[#042e41]/30 hover:bg-[#042e41]/5"
              }`}
            >
              {selected ? (
                <CircleCheck className="h-3.5 w-3.5" />
              ) : (
                <Circle className="h-3.5 w-3.5" />
              )}

              <span>{category}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default PurposeCategory;