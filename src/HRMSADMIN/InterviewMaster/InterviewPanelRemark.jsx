import InterviewSectionCard from "./InterviewSectionCard";

const InterviewPanelRemark = ({ value, onChange }) => {
  return (
    <InterviewSectionCard title="7. Interview Panel Remark">
      <textarea
        name="panelRemark"
        value={value}
        onChange={onChange}
        rows={3}
        placeholder="Enter overall remarks about the candidate..."
        className="w-full resize-none rounded border border-slate-300 p-2 text-[11px] text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#042e41] focus:ring-1 focus:ring-[#042e41]"
      />
    </InterviewSectionCard>
  );
};

export default InterviewPanelRemark;