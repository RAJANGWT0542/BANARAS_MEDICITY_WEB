import { Plus, Trash2 } from "lucide-react";
import InterviewSectionCard from "./InterviewSectionCard";

const ExperienceSection = ({
  experience,
  handleExperienceChange,
  addExperience,
  removeExperience,
}) => {
  return (
    <InterviewSectionCard
      title="3. Work Experience (Latest First)"
      actionLabel="Add Experience"
      actionIcon={<Plus size={13} />}
      onAction={addExperience}
    >
    <div className="min-h-[82px] overflow-x-auto scrollbar-hide">
  <table className="w-full min-w-[800px] border-collapse text-[10px] sm:text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="w-10 border border-slate-200 px-1 py-1.5 text-center">
                S.No.
              </th>

              <th className="border border-slate-200 px-2 py-1.5">
                Organization Name
              </th>

              <th className="border border-slate-200 px-2 py-1.5">
                Designation
              </th>

              <th className="w-24 border border-slate-200 px-2 py-1.5">
                From
              </th>

              <th className="w-24 border border-slate-200 px-2 py-1.5">
                To
              </th>

              <th className="w-24 border border-slate-200 px-2 py-1.5 whitespace-nowrap">
                Total
                Duration
              </th>

              <th className="w-16 border border-slate-200 px-1 py-1.5">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {experience.map((item, index) => (
              <tr key={index}>
                {/* S.No */}
                <td className="border border-slate-200 px-1 py-1 text-center">
                  {index + 1}
                </td>

                {/* Organization */}
                <td className="border border-slate-200 p-1">
                  <input
                    type="text"
                    name="organizationName"
                    value={item.organizationName}
                    onChange={(e) => handleExperienceChange(index, e)}
                    placeholder="Organization name"
                    className="inputBox px-4 w-full"
                  />
                </td>

                {/* Designation */}
                <td className="border border-slate-200 p-1">
                  <input
                    type="text"
                    name="designation"
                    value={item.designation}
                    onChange={(e) => handleExperienceChange(index, e)}
                    placeholder="Designation"
                    className="inputBox px-4 w-full"
                  />
                </td>

                {/* From */}
                <td className="border border-slate-200 p-1">
                  <input
                    type="date"
                    name="fromDate"
                    value={item.fromDate}
                    onChange={(e) => handleExperienceChange(index, e)}
                    className="inputBox px-4 w-full"
                  />
                </td>

                {/* To */}
                <td className="border border-slate-200 p-1">
                  <input
                    type="date"
                    name="toDate"
                    value={item.toDate}
                    onChange={(e) => handleExperienceChange(index, e)}
                    className="inputBox px-4 w-full"
                  />
                </td>

                {/* Duration */}
                <td className="border border-slate-200 p-1">
                  <input
                    type="text"
                    name="totalDuration"
                    value={item.totalDuration}
                    onChange={(e) => handleExperienceChange(index, e)}
                    placeholder="e.g. 1 Y 11 M"
                    className="inputBox px-4 w-full"
                  />
                </td>

                {/* Delete */}
                <td className="border border-slate-200 p-1 text-center">
                  <button
                    type="button"
                    onClick={() => removeExperience(index)}
                    className="inline-flex items-center justify-center text-red-500 transition hover:text-red-700"
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </InterviewSectionCard>
  );
};

export default ExperienceSection;