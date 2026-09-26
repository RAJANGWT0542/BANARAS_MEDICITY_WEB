import InterviewSectionCard from "./InterviewSectionCard";

const SkillsSection = ({ skills, handleSkillChange }) => {
  const skillOptions = [
    "Patient Care",
    "Clinical Knowledge",
    "Hospital Software (HIS)",
    "MS Office",
    "Communication",
    "Team Work",
    "Problem Solving",
    "Leadership",
    "Attention to Detail",
    "Time Management",
    "Multi-tasking",
  ];

  return (
    <InterviewSectionCard title="4. Key Skills & Technical Knowledge">
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 md:grid-cols-3 lg:grid-cols-4">
        {skillOptions.map((skill) => (
          <label
            key={skill}
            className="flex cursor-pointer items-center gap-2 text-[11px] text-slate-700"
          >
            <input
              type="checkbox"
              checked={skills.includes(skill)}
              onChange={() => handleSkillChange(skill)}
              className="h-3.5 w-3.5 accent-[#042e41]"
            />

            <span>{skill}</span>
          </label>
        ))}
      </div>

      {/* Other Skill */}
      <div className="mt-2 flex flex-col gap-1 sm:flex-row sm:items-center">
        <label className="flex shrink-0 items-center gap-2 text-[11px] text-slate-700">
          <input
            type="checkbox"
            className="h-3.5 w-3.5 accent-[#042e41]"
          />

          <span>Other (Please Specify):</span>
        </label>

        <input
          type="text"
          placeholder="Enter other skills..."
          className="inputBox px-4 w-full"
        />
      </div>
    </InterviewSectionCard>
  );
};

export default SkillsSection;