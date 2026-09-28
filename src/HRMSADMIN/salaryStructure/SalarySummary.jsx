
const formatMoney = (value) =>
  `₹ ${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const SummaryRow = ({ label, value, className = "" }) => (
  <div className={`flex items-center justify-between gap-3 border-b border-slate-100 px-3 py-2 text-xs last:border-b-0 ${className}`}>
    <span>{label}</span>
    <strong className="shrink-0 text-right tabular-nums">{formatMoney(value)}</strong>
  </div>
);

const SalarySummary = ({ earnings, deductions, contributions }) => {
  const basicPay = Number(earnings.find((item) => item.component === "Basic Pay")?.amount) || 0;

  const earningTotal = earnings.reduce(
    (sum, item) =>
      sum +
      (item.type === "Percentage"
        ? (basicPay * Number(item.amount || 0)) / 100
        : Number(item.amount || 0)),
    0
  );

  const deductionTotal = deductions.reduce(
    (sum, item) =>
      sum +
      (item.type === "Percentage"
        ? (basicPay * Number(item.amount || 0)) / 100
        : Number(item.amount || 0)),
    0
  );

  const contributionTotal = contributions.reduce(
    (sum, item) =>
      sum +
      (item.type === "Percentage"
        ? (basicPay * Number(item.amount || 0)) / 100
        : Number(item.amount || 0)),
    0
  );

  const netSalary = earningTotal - deductionTotal;
  const monthlyCTC = netSalary + contributionTotal;

  return (
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <h3 className="border-b border-[#042e41]/20 bg-[#042e41] px-3 py-2 text-xs font-bold !text-white">
        5. Salary Summary
      </h3>

      <SummaryRow label="Total Earnings (A)" value={earningTotal} />
      <SummaryRow label="Total Deductions (B)" value={deductionTotal} />
      <SummaryRow
        label="Net Salary (A - B)"
        value={netSalary}
        className="bg-emerald-50 text-emerald-800"
      />
      <SummaryRow label="Employer Contribution (C)" value={contributionTotal} />
      <SummaryRow
        label="Monthly CTC (A - B + C)"
        value={monthlyCTC}
        className="bg-[#042e41]/5 font-semibold text-[#042e41]"
      />
      <SummaryRow
        label="Annual CTC (Monthly CTC × 12)"
        value={monthlyCTC * 12}
        className="bg-slate-50 font-bold text-slate-800"
      />
    </section>
  );
};

export default SalarySummary;
