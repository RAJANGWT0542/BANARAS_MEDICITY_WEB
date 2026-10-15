
import { useState } from "react";
import { FiCalendar, FiChevronLeft, FiChevronRight } from "react-icons/fi";

function TrainingCalendar({ trainings }) {
  const [selectedYear, setSelectedYear] = useState(2025);

  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];


const typeColors = {
  Induction: "bg-emerald-400",
  Technical: "bg-sky-400",
  Compliance: "bg-amber-400",
  Safety: "bg-rose-400",
  "Soft Skills": "bg-violet-400",
  Management: "bg-[#042e41]",
};

  function getMonthPosition(date) {
    return new Date(`${date}T00:00:00`).getMonth();
  }

  const yearTrainings = trainings.filter(
    (item) =>
      new Date(`${item.startDate}T00:00:00`).getFullYear() === selectedYear
  );

  return (
    <div className="h-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

      {/* Calendar header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-4 py-4">
        <div className="flex items-center gap-2">
          <FiCalendar size={19} className="text-[#042e41]" />

          <h2 className="font-bold text-[#042e41]">
            Training Calendar / Timeline
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedYear((year) => year - 1)}
            className="rounded-md border border-gray-200 p-1.5 text-[#042e41] hover:bg-[#e5eef2]"
            aria-label="Previous year"
          >
            <FiChevronLeft size={16} />
          </button>

          <span className="min-w-12 text-center text-sm font-semibold text-[#042e41]">
            {selectedYear}
          </span>

          <button
            type="button"
            onClick={() => setSelectedYear((year) => year + 1)}
            className="rounded-md border border-gray-200 p-1.5 text-[#042e41] hover:bg-[#e5eef2]"
            aria-label="Next year"
          >
            <FiChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Timeline */}
      <div className="overflow-x-auto p-3">
        <div className="min-w-[620px]">

          {/* Month headings */}
          <div className="grid grid-cols-[150px_repeat(12,minmax(0,1fr))] border-b border-gray-200 bg-[#f5f8f9]">
            <div className="px-2 py-2 text-xs font-semibold text-[#042e41]">
              Training Title
            </div>

            {months.map((month) => (
              <div
                key={month}
                className="border-l border-gray-200 px-1 py-2 text-center text-[10px] font-semibold text-gray-600"
              >
                {month}
              </div>
            ))}
          </div>

          {/* Training rows */}
          {yearTrainings.length > 0 ? (
            yearTrainings.map((item, index) => {
              const startMonth = getMonthPosition(item.startDate);
              const endMonth = getMonthPosition(item.endDate);

              const span = Math.max(1, endMonth - startMonth + 1);

              return (
                <div
                  key={item.id}
                  className="grid grid-cols-[150px_repeat(12,minmax(0,1fr))] border-b border-gray-100"
                >
                  <div className="truncate px-2 py-3 text-[11px] text-gray-700" title={item.title}>
                    {item.title}
                  </div>

                  <div className="relative col-span-12 grid grid-cols-12">
                    {months.map((month) => (
                      <div
                        key={month}
                        className="min-h-10 border-l border-gray-100"
                      />
                    ))}

                    <div
                      title={`${item.title}: ${item.startDate} to ${item.endDate}`}
                      className={`absolute top-3 h-4 rounded-sm ${
                        typeColors[item.type] || "bg-gray-500"
                      }`}
                      style={{
                        left: `${(startMonth / 12) * 100}%`,
                        width: `${(span / 12) * 100}%`,
                      }}
                    />

                  </div>
                </div>
              );
            })
          ) : (
            <p className="p-6 text-center text-sm text-gray-500">
              No training plans for {selectedYear}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default TrainingCalendar;
