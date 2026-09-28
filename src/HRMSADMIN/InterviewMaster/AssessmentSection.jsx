import InterviewSectionCard from "./InterviewSectionCard";

const AssessmentSection = ({
  assessments,
  handleAssessmentChange,
}) => {
  const ratingOptions = [
    {
      value: 5,
      label: "Excellent (5)",
    },
    {
      value: 4,
      label: "Good (4)",
    },
    {
      value: 3,
      label: "Average (3)",
    },
    {
      value: 2,
      label: "Below Average (2)",
    },
    {
      value: 1,
      label: "Poor (1)",
    },
  ];

  return (
    <div className="mt-3">
      <InterviewSectionCard title="6. Interview Assessment (To be filled by Interview Panel)">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] border-collapse text-[10px] sm:text-xs">
            {/* ================= HEADER ================= */}

            <thead>
              <tr className="bg-slate-100">
                <th className="w-[180px] border border-slate-200 px-2 py-1.5 text-left">
                  Parameter
                </th>

                {ratingOptions.map((rating) => (
                  <th
                    key={rating.value}
                    className="w-[95px] border whitespace-nowrap border-slate-200 px-1 py-1.5 text-center"
                  >
                    {rating.label}
                  </th>
                ))}

                <th className="min-w-[220px] border border-slate-200 px-2 py-1.5">
                  Remarks
                </th>
              </tr>
            </thead>

            {/* ================= BODY ================= */}

            <tbody>
              {assessments.map((item, index) => (
                <tr key={item.parameterName}>
                  {/* Parameter */}
                  <td className="border border-slate-200 px-2 py-1 font-medium text-slate-700">
                    {item.parameterName}
                  </td>

                  {/* Ratings */}
                  {ratingOptions.map((rating) => (
                    <td
                      key={rating.value}
                      className="border border-slate-200 px-1 py-1 text-center"
                    >
                      <input
                        type="radio"
                        name={`assessment-${index}`}
                        value={rating.value}
                        checked={Number(item.rating) === rating.value}
                        onChange={() =>
                          handleAssessmentChange(
                            index,
                            "rating",
                            rating.value
                          )
                        }
                        className="h-3.5 w-3.5 cursor-pointer accent-[#042e41]"
                      />
                    </td>
                  ))}

                  {/* Remarks */}
                  <td className="border border-slate-200 p-1">
                    <input
                      type="text"
                      value={item.remarks}
                      onChange={(e) =>
                        handleAssessmentChange(
                          index,
                          "remarks",
                          e.target.value
                        )
                      }
                      placeholder="Enter remarks..."
                      className="inputBox px-4 w-full"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </InterviewSectionCard>
    </div>
  );
};

export default AssessmentSection;