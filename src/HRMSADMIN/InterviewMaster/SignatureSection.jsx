import InterviewSectionCard from "./InterviewSectionCard";

const SignatureSection = ({
  signatures,
  handleSignatureChange,
}) => {
  return (
    <InterviewSectionCard title="9. Signatures">
      <div className="space-y-2">
        {/* Interviewed By */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_150px_45px_130px] sm:items-center">
          <label className="text-[11px] font-medium text-slate-700">
            Interviewed By
          </label>

          <select
            value={signatures.interviewedBy}
            onChange={(e) =>
              handleSignatureChange("interviewedBy", e.target.value)
            }
            className="form-input"
          >
            <option value="">Select Interviewer</option>
            <option value="1">Interviewer 1</option>
            <option value="2">Interviewer 2</option>
          </select>

          <span className="text-[11px] text-slate-700 sm:text-right">
            Date:
          </span>

          <input
            type="date"
            value={signatures.interviewedByDate}
            onChange={(e) =>
              handleSignatureChange(
                "interviewedByDate",
                e.target.value
              )
            }
            className="form-input"
          />
        </div>

        {/* HR Representative */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_150px_45px_130px] sm:items-center">
          <label className="text-[11px] font-medium text-slate-700">
            HR Representative
          </label>

          <select
            value={signatures.hrRepresentative}
            onChange={(e) =>
              handleSignatureChange(
                "hrRepresentative",
                e.target.value
              )
            }
            className="form-input"
          >
            <option value="">Select HR</option>
            <option value="1">HR 1</option>
            <option value="2">HR 2</option>
          </select>

          <span className="text-[11px] text-slate-700 sm:text-right">
            Date:
          </span>

          <input
            type="date"
            value={signatures.hrRepresentativeDate}
            onChange={(e) =>
              handleSignatureChange(
                "hrRepresentativeDate",
                e.target.value
              )
            }
            className="form-input"
          />
        </div>

        {/* Department Head */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_150px_45px_130px] sm:items-center">
          <label className="text-[11px] font-medium text-slate-700">
            Department Head
          </label>

          <select
            value={signatures.departmentHead}
            onChange={(e) =>
              handleSignatureChange(
                "departmentHead",
                e.target.value
              )
            }
            className="form-input"
          >
            <option value="">Select</option>
            <option value="1">Department Head 1</option>
            <option value="2">Department Head 2</option>
          </select>

          <span className="text-[11px] text-slate-700 sm:text-right">
            Date:
          </span>

          <input
            type="date"
            value={signatures.departmentHeadDate}
            onChange={(e) =>
              handleSignatureChange(
                "departmentHeadDate",
                e.target.value
              )
            }
            className="form-input"
          />
        </div>
      </div>
    </InterviewSectionCard>
  );
};

export default SignatureSection;