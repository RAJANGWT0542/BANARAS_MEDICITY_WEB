const getShiftDisplayCode = (shift) => {
  const name = String(
    typeof shift === "string"
      ? shift
      : shift?.ShiftName ?? shift?.shiftName ?? ""
  )
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
  const code = String(
    typeof shift === "string"
      ? shift
      : shift?.ShiftCode ?? shift?.shiftCode ?? ""
  )
    .trim()
    .toUpperCase();
  const isNight =
    shift?.IsNightShift === true ||
    shift?.IsNightShift === 1 ||
    shift?.IsNightShift === "true" ||
    shift?.isNightShift === true;

  if (/^(?:M|E|N|G\d+|10H-\d+|12H-\d+)$/.test(code)) return code;
  if (name.includes("night") || isNight || code === "N") return "N";
  if (name.includes("morning") || code === "M") return "M";
  if (name.includes("evening") || code === "E") return "E";

  const generalMatch = name.match(/^general\s+(\d+)$/);
  if (generalMatch) return `G${generalMatch[1]}`;

  const tenHourMatch = name.match(/^ten hours duty\s+(\d+)$/);
  if (tenHourMatch) return `10H-${tenHourMatch[1]}`;

  const twelveHourMatch = name.match(/^twelve hours duty\s+(\d+)$/);
  if (twelveHourMatch) return `12H-${twelveHourMatch[1]}`;

  return "";
};

const SHIFT_DISPLAY_COLORS = {
  M: { backgroundColor: "#c9f3e4", color: "#1e293b" },
  E: { backgroundColor: "#fff5bf", color: "#1e293b" },
  N: { backgroundColor: "#f4d9e8", color: "#1e293b" },
  G1: { backgroundColor: "#dbeafe", color: "#1e3a8a" },
  G2: { backgroundColor: "#cffafe", color: "#155e75" },
  G3: { backgroundColor: "#ede9fe", color: "#5b21b6" },
  G4: { backgroundColor: "#ffedd5", color: "#9a3412" },
  G5: { backgroundColor: "#ecfccb", color: "#3f6212" },
  G6: { backgroundColor: "#ccfbf1", color: "#115e59" },
  G7: { backgroundColor: "#fce7f3", color: "#9d174d" },
  G8: { backgroundColor: "#e0e7ff", color: "#3730a3" },
  "10H-1": { backgroundColor: "#fef3c7", color: "#92400e" },
  "10H-2": { backgroundColor: "#fee2e2", color: "#991b1b" },
  "12H-1": { backgroundColor: "#e0f2fe", color: "#075985" },
  "12H-2": { backgroundColor: "#f3e8ff", color: "#6b21a8" },
  "12H-3": { backgroundColor: "#ffe4e6", color: "#9f1239" },
  OFF: { backgroundColor: "#e2e8f0", color: "#334155" },
  WH: { backgroundColor: "#fecaca", color: "#b91c1c" },
};

export const getShiftDisplayColors = (code) =>
  SHIFT_DISPLAY_COLORS[String(code || "").toUpperCase()] || {
    backgroundColor: "#f1f5f9",
    color: "#334155",
  };

export default getShiftDisplayCode;
