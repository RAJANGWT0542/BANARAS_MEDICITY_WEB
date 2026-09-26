import InterviewSectionCard from "./InterviewSectionCard";

const RecommendationSection = ({
  finalRecommendation,
  otherRecommendation,
  onRecommendationChange,
  onOtherRecommendationChange,
}) => {
  return (
    <InterviewSectionCard title="8. Recommendation">
      <div className="space-y-2">
        {/* Main Recommendations */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {/* Selected */}
          <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-700">
            <input
              type="radio"
              name="recommendation"
              value="Selected"
              checked={finalRecommendation === "Selected"}
              onChange={() => onRecommendationChange("Selected")}
              className="h-3.5 w-3.5 accent-green-600"
            />

            <span>Selected</span>
          </label>

          {/* Waitlisted */}
          <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-700">
            <input
              type="radio"
              name="recommendation"
              value="Waitlisted"
              checked={finalRecommendation === "Waitlisted"}
              onChange={() => onRecommendationChange("Waitlisted")}
              className="h-3.5 w-3.5 accent-blue-600"
            />

            <span>Waitlisted</span>
          </label>

          {/* Not Selected */}
          <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-700">
            <input
              type="radio"
              name="recommendation"
              value="Not Selected"
              checked={finalRecommendation === "Not Selected"}
              onChange={() => onRecommendationChange("Not Selected")}
              className="h-3.5 w-3.5 accent-red-500"
            />

            <span>Not Selected</span>
          </label>
        </div>

        {/* Other */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-[11px] text-slate-700">
            <input
              type="radio"
              name="recommendation"
              value="Other"
              checked={finalRecommendation === "Other"}
              onChange={() => onRecommendationChange("Other")}
              className="h-3.5 w-3.5 accent-[#042e41]"
            />

            <span>Other:</span>
          </label>

          {finalRecommendation === "Other" && <input
            type="text"
            value={otherRecommendation}
            onChange={onOtherRecommendationChange}
            disabled={finalRecommendation !== "Other"}
            placeholder="Please specify..."
            className="inputBox px-4 w-1/2 disabled:cursor-not-allowed disabled:bg-slate-100"
          />}
        </div>
      </div>
    </InterviewSectionCard>
  );
};

export default RecommendationSection;