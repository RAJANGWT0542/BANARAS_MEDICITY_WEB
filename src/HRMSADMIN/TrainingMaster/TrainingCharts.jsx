import { useMemo } from 'react';
import { FiBookOpen, FiBarChart2, FiUsers } from 'react-icons/fi';

const CATEGORY_COLOR_MAP = {
  Induction: 'bg-emerald-400',
  Technical: 'bg-sky-400',
  'Technical Skills': 'bg-sky-400',
  Compliance: 'bg-amber-400',
  Safety: 'bg-rose-400',
  'Soft Skills': 'bg-violet-400',
  'Software Skills': 'bg-blue-400',
  'Software Development': 'bg-indigo-400',
  Communication: 'bg-amber-400',
  'Hospital Information System': 'bg-teal-400',
  Management: 'bg-[#042e41]',
};

const PALETTE = [
  'bg-emerald-400',
  'bg-sky-400',
  'bg-amber-400',
  'bg-teal-400',
  'bg-indigo-400',
  'bg-violet-400',
  'bg-rose-400',
  'bg-[#042e41]',
];

function getCategoryColor(name, index) {
  if (CATEGORY_COLOR_MAP[name]) return CATEGORY_COLOR_MAP[name];
  return PALETTE[index % PALETTE.length];
}

function getStatusColor(name) {
  const lower = (name || '').toLowerCase();
  if (lower.includes('complete')) return 'bg-emerald-400';
  if (lower.includes('ongoing') || lower.includes('in progress')) return 'bg-teal-400';
  if (lower.includes('schedule')) return 'bg-amber-400';
  if (lower.includes('plan')) return 'bg-gray-300';
  return 'bg-blue-400';
}

function TrainingCharts({ trainings = [], dashboardData = null, isLoading = false }) {
  // 1. Categories
  const categoryCounts = useMemo(() => {
    if (
      dashboardData?.categories &&
      Array.isArray(dashboardData.categories) &&
      dashboardData.categories.length > 0
    ) {
      return dashboardData.categories.map((cat) => ({
        name: cat.CategoryName || cat.categoryName || cat.Name || 'Other',
        count: Number(cat.TotalTrainings ?? cat.totalTrainings ?? cat.Count ?? 0),
      }));
    }

    const defaultCategories = [
      'Induction',
      'Technical',
      'Compliance',
      'Safety',
      'Soft Skills',
      'Management',
    ];
    return defaultCategories.map((name) => ({
      name,
      count: trainings.filter((item) => (item.type || item.TrainingType) === name).length,
    }));
  }, [dashboardData?.categories, trainings]);

  // 2. Status Overview
  const statusCounts = useMemo(() => {
    if (
      dashboardData?.statusOverview &&
      Array.isArray(dashboardData.statusOverview) &&
      dashboardData.statusOverview.length > 0
    ) {
      // Exclude 'Total' entry since it's the aggregate total
      const filtered = dashboardData.statusOverview.filter(
        (item) => (item.StatusName || item.statusName || '').trim().toLowerCase() !== 'total'
      );
      if (filtered.length > 0) {
        return filtered.map((item) => ({
          name: item.StatusName || item.statusName,
          count: Number(item.TotalTrainings ?? item.totalTrainings ?? 0),
        }));
      }
    }

    const defaultStatuses = ['Completed', 'Ongoing', 'Scheduled', 'Planned'];
    return defaultStatuses.map((name) => ({
      name,
      count: trainings.filter((item) => (item.status || item.Status) === name).length,
    }));
  }, [dashboardData?.statusOverview, trainings]);

  // 3. Department Wise
  const departmentCounts = useMemo(() => {
    if (
      dashboardData?.departmentWise &&
      Array.isArray(dashboardData.departmentWise) &&
      dashboardData.departmentWise.length > 0
    ) {
      return dashboardData.departmentWise.map((item) => ({
        name: item.DepartmentName || item.departmentName || item.Name || 'Other',
        count: Number(item.TotalTrainings ?? item.totalTrainings ?? 0),
      }));
    }

    const defaultDepartments = ['Nursing', 'IT Department', 'Front Office', 'Management', 'All'];
    return defaultDepartments.map((name) => {
      const matchKey = name === 'IT Department' ? 'IT' : name;
      return {
        name,
        count: trainings.filter((item) => {
          const dept = item.department || item.DepartmentName;
          if (name === 'All') return true;
          return dept === name || dept === matchKey;
        }).length,
      };
    });
  }, [dashboardData?.departmentWise, trainings]);

  // Summaries & maximums for chart scales
  const totalCategories = categoryCounts.reduce((total, item) => total + item.count, 0);

  const totalPlansCount =
    dashboardData?.statusOverview?.find(
      (s) => (s.StatusName || s.statusName)?.trim().toLowerCase() === 'total'
    )?.TotalTrainings ??
    (totalCategories > 0 ? totalCategories : trainings.length);

  const maxStatusCount = Math.max(1, ...statusCounts.map((item) => item.count));
  const maxDepartmentCount = Math.max(1, ...departmentCounts.map((item) => item.count));

  if (isLoading && !dashboardData) {
    return (
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="animate-pulse rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
          >
            <div className="mb-4 h-5 w-40 rounded bg-gray-200" />
            <div className="space-y-3">
              <div className="h-4 rounded bg-gray-100" />
              <div className="h-4 rounded bg-gray-100" />
              <div className="h-4 rounded bg-gray-100" />
              <div className="h-4 rounded bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      {/* 1. Training Categories */}
      <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <FiBookOpen size={19} className="text-[#042e41]" />
          <h3 className="font-bold text-[#042e41]">Training Categories</h3>
        </div>

        <div className="space-y-2.5">
          {categoryCounts.map((item, idx) => (
            <div key={item.name}>
              <div className="mb-1 flex justify-between text-xs">
                <span className="truncate pr-2 text-gray-600" title={item.name}>
                  {item.name}
                </span>
                <span className="font-semibold text-[#042e41]">{item.count}</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${getCategoryColor(
                    item.name,
                    idx
                  )}`}
                  style={{
                    width: `${totalCategories ? (item.count / totalCategories) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 border-t border-gray-100 pt-3">
          <p className="text-xs text-gray-600">
            Total training plans:{' '}
            <span className="font-semibold text-[#042e41]">{totalPlansCount}</span>
          </p>
        </div>
      </div>

      {/* 2. Training Status Overview */}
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
                className={`w-full max-w-12 rounded-t-md transition-all duration-500 ${getStatusColor(
                  item.name
                )}`}
                style={{
                  height: `${
                    item.count > 0 ? Math.max(8, (item.count / maxStatusCount) * 100) : 5
                  }%`,
                }}
              />

              <span className="pb-2 text-center text-[10px] text-gray-600">{item.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Department Wise Training */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <FiUsers size={19} className="text-[#042e41]" />
          <h3 className="font-bold text-[#042e41]">Department Wise Training</h3>
        </div>

        <div className="space-y-4">
          {departmentCounts.map((item) => (
            <div
              key={item.name}
              className="grid grid-cols-[130px_minmax(0,1fr)_28px] sm:grid-cols-[150px_minmax(0,1fr)_32px] items-center gap-2.5"
            >
              <span className="truncate text-xs text-gray-600" title={item.name}>
                {item.name === 'IT' ? 'IT Department' : item.name}
              </span>

              <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-[#042e41] transition-all duration-500"
                  style={{
                    width: `${
                      maxDepartmentCount ? (item.count / maxDepartmentCount) * 100 : 0
                    }%`,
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
