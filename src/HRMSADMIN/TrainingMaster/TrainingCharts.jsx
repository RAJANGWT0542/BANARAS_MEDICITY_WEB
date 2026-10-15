import { FiBookOpen, FiBarChart2, FiUsers } from 'react-icons/fi';

function TrainingCharts({ trainings }) {
  const categories = [
    'Induction',
    'Technical',
    'Compliance',
    'Safety',
    'Soft Skills',
    'Management',
  ];

  const departments = ['Nursing', 'IT', 'Front Office', 'Management', 'All'];
  const statuses = ['Completed', 'Ongoing', 'Scheduled', 'Planned'];
  const categoryCounts = categories.map((name) => ({
    name,
    count: trainings.filter((item) => item.type === name).length,
  }));
  const statusCounts = statuses.map((name) => ({
    name,
    count: trainings.filter((item) => item.status === name).length,
  }));
  const departmentCounts = departments.map((name) => ({
    name,
    count: trainings.filter((item) => item.department === name).length,
  }));
  const totalCategories = categoryCounts.reduce((total, item) => total + item.count, 0);
  const maxStatusCount = Math.max(1, ...statusCounts.map((item) => item.count));
  const maxDepartmentCount = Math.max(1, ...departmentCounts.map((item) => item.count));

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      {/* Training Categories */}
      <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <FiBookOpen size={19} className="text-[#042e41]" />

          <h3 className="font-bold text-[#042e41]">Training Categories</h3>
        </div>

        <div className="space-y-2.5">
          {categoryCounts.map((item) => {
            const categoryColors = {
              Induction: 'bg-emerald-400',
              Technical: 'bg-sky-400',
              Compliance: 'bg-amber-400',
              Safety: 'bg-rose-400',
              'Soft Skills': 'bg-violet-400',
              Management: 'bg-[#042e41]',
            };

            return (
              <div key={item.name}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-gray-600">{item.name}</span>

                  <span className="font-semibold text-[#042e41]">{item.count}</span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      categoryColors[item.name] || 'bg-gray-400'
                    }`}
                    style={{
                      width: `${totalCategories ? (item.count / totalCategories) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 border-t border-gray-100 pt-3">
          <p className="text-xs text-gray-600">
            Total training plans:{' '}
            <span className="font-semibold text-[#042e41]">{trainings.length}</span>
          </p>
        </div>
      </div>

      {/* Training Status */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <FiBarChart2 size={19} className="text-[#042e41]" />

          <h3 className="font-bold text-[#042e41]">Training Status Overview</h3>
        </div>

        <div className="flex h-44 items-end justify-around gap-3 border-b border-l border-gray-200 px-3">
          {statusCounts.map((item) => (
            <div
              key={item.name}
              className="flex h-full flex-1 flex-col items-center justify-end gap-2"
            >
              <span className="text-xs font-semibold text-[#042e41]">{item.count}</span>

              <div
                className={`w-full max-w-12 rounded-t-md ${
                  item.name === 'Completed'
                    ? 'bg-emerald-400'
                    : item.name === 'Ongoing'
                      ? 'bg-teal-400'
                      : item.name === 'Scheduled'
                        ? 'bg-amber-400'
                        : 'bg-gray-300'
                }`}
                style={{
                  height: `${Math.max(5, (item.count / maxStatusCount) * 100)}%`,
                }}
              />

              <span className="pb-2 text-center text-[10px] text-gray-600">{item.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Department Training */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <FiUsers size={19} className="text-[#042e41]" />

          <h3 className="font-bold text-[#042e41]">Department Wise Training</h3>
        </div>

        <div className="space-y-5">
          {departmentCounts.map((item) => (
            <div
              key={item.name}
              className="grid grid-cols-[100px_minmax(0,1fr)_24px] items-center gap-2"
            >
              <span className="truncate text-xs text-gray-600">
                {item.name === 'IT' ? 'IT Department' : item.name}
              </span>

              <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-[#042e41]"
                  style={{
                    width: `${(item.count / maxDepartmentCount) * 100}%`,
                  }}
                />
              </div>

              <span className="text-right text-xs font-semibold text-[#042e41]">{item.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default TrainingCharts;
