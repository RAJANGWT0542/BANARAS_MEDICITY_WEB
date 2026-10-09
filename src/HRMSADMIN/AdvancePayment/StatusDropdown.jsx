
import { useState, useEffect, useRef } from "react";
import { Check, Clock3, X, ChevronDown } from "lucide-react";

const statusOptions = [
  {
    value: "Pending",
    label: "Pending",
    color: "text-orange-600",
    bg: "bg-orange-50",
    icon: Clock3,
  },
  {
    value: "InReview",
    label: "In Review",
    color: "text-blue-600",
    bg: "bg-blue-50",
    icon: Clock3,
  },
  {
    value: "Approved",
    label: "Approved",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    icon: Check,
  },
  {
    value: "Rejected",
    label: "Rejected",
    color: "text-red-600",
    bg: "bg-red-50",
    icon: X,
  },
];

const StatusDropdown = ({ value, onChange, disabled = false }) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selected =
    statusOptions.find((option) => option.value === value) ||
    statusOptions[0];

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const SelectedIcon = selected.icon;

  return (
    <div ref={dropdownRef} className="relative inline-block min-w-[105px]">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-full px-2.5 py-1 text-[10px] font-medium ${selected.bg} ${selected.color} disabled:cursor-not-allowed`}
      >
        <span className="flex items-center gap-1.5 whitespace-nowrap">
          <SelectedIcon className="h-3.5 w-3.5" />
          {selected.label}
        </span>

        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-32 rounded-md border border-slate-200 bg-white p-1 shadow-lg">
          {statusOptions.map((option) => {
            const OptionIcon = option.icon;
            const isSelected = option.value === selected.value;

            return (
              <button
                key={option.value}
                type="button"
                disabled={disabled}
                onClick={() => {
                  if (!isSelected) {
                    onChange(option.value);
                  }
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-2 rounded px-2 py-2 text-left text-xs transition-colors hover:${option.bg} ${option.color} ${
                  isSelected ? option.bg + " font-semibold" : ""
                }`}
              >
                <OptionIcon className="h-3.5 w-3.5 shrink-0" />
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StatusDropdown;
