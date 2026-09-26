import { Plus, Trash2 } from "lucide-react";
import InterviewSectionCard from "./InterviewSectionCard";

const EducationSection = ({
  education,
  handleEducationChange,
  addEducation,
  removeEducation,
}) => {
  return (
    <InterviewSectionCard
      title="2. Educational Qualification"
      actionLabel="Add Education"
      actionIcon={<Plus size={13} />}
      onAction={addEducation}
    >
   <div className="min-h-[82px] overflow-x-auto scrollbar-hide">
  <table className="w-full min-w-[650px] border-collapse text-[10px] sm:text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="w-10 border border-slate-200 px-1 py-1.5 text-center">
                S.No.
              </th>

              <th className="border border-slate-200 px-2 py-1.5">
                Course / Degree
              </th>

              <th className="border border-slate-200 px-2 py-1.5">
                Board / University
              </th>

              <th className="w-20 border border-slate-200 px-1 py-1.5 whitespace-nowrap">
                Year of
             
                Passing
              </th>

              <th className="w-18 border border-slate-200 px-1 py-1.5 whitespace-nowrap">
                Percentage /
                CGPA
              </th>

              <th className="w-16 border border-slate-200 px-1 py-1.5">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {education.map((item, index) => (
              <tr key={index}>
                {/* S.No */}
                <td className="border border-slate-200 px-1 py-1 text-center">
                  {index + 1}
                </td>

                {/* Course */}
                <td className="border border-slate-200 p-1">
                  <input
                    type="text"
                    name="courseDegree"
                    value={item.courseDegree}
                    onChange={(e) => handleEducationChange(index, e)}
                    placeholder="Course / Degree"
                    className="inputBox w-full px-2"
                  />
                </td>

                {/* University */}
                <td className="border border-slate-200 p-1">
                  <input
                    type="text"
                    name="boardUniversity"
                    value={item.boardUniversity}
                    onChange={(e) => handleEducationChange(index, e)}
                    placeholder="Board / University"
                    className="inputBox px-4 w-full"
                  />
                </td>

                {/* Year */}
                <td className="border border-slate-200 p-1">
                  <input
                    type="number"
                    name="yearOfPassing"
                    value={item.yearOfPassing}
                    onChange={(e) => handleEducationChange(index, e)}
                    placeholder="Year"
                    className="inputBox px-4 w-full text-center"
                  />
                </td>

                {/* Percentage */}
                <td className="border border-slate-200 p-1">
                  <input
                    type="number"
                    step="0.01"
                    name="percentageCGPA"
                    value={item.percentageCGPA}
                    onChange={(e) => handleEducationChange(index, e)}
                    placeholder="% / CGPA"
                    className="inputBox px-4 w-full text-center"
                  />
                </td>

                {/* Delete */}
                <td className="border border-slate-200 p-1 text-center">
                  <button
                    type="button"
                    onClick={() => removeEducation(index)}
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

export default EducationSection;