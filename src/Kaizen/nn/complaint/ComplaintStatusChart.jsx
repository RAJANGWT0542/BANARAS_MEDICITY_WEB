import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

const ComplaintStatusChart = ({ data }) => {
  const apiData = [
    { name: 'Resolved',              value: data?.resolvedCases   ?? 0, color: '#20B486' },
    { name: 'In Progress',           value: data?.inProgressCases ?? 0, color: '#F6A623' },
    { name: 'Pending (SLA Breach)',  value: data?.pendingCases    ?? 0, color: '#F04455' },
    { name: 'Closed (Not an Issue)', value: data?.closedCases     ?? data?.resolvedCases ?? 0, color: '#8B5CF6' },
  ];

  const total = data?.totalCases ?? 0;

  return (
    <div className="rounded-lg border border-blue-100 bg-white p-3 shadow-sm">
      <h3 className="text-sm font-bold text-[#123A70]">
        Complaint Status Distribution
      </h3>

      <div className="mt-2 grid grid-cols-1 items-center gap-3 sm:grid-cols-2">
        {/* Donut */}
        <div className="h-[190px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={apiData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="55%"
                outerRadius="78%"
                paddingAngle={1}
                stroke="none"
              >
                {apiData.map((item) => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Pie>

              <Tooltip formatter={(value, name) => [`${value}`, name]} />

              <text
                x="50%"
                y="47%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-[#123A70] text-[22px] font-bold"
              >
                {total}
              </text>

              <text
                x="50%"
                y="58%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-gray-500 text-[9px]"
              >
                Total Complaints
              </text>
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="space-y-3">
          {apiData.map((item) => (
            <div key={item.name} className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate text-[10px] text-gray-600">
                  {item.name}
                </span>
              </div>
              <span className="text-xs font-semibold text-[#123A70]">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ComplaintStatusChart;