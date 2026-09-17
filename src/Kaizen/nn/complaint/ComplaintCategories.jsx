
import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts";

import { getTopComplaintCategoriesApi } from "../../../../Api/kaizen";

const colors = [
  "#2F8DE4",
  "#20B486",
  "#F6A623",
  "#F25F7A",
  "#8B5CE6",
  "#9AA6B2",
];

const ComplaintCategories = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getTopComplaintCategoriesApi()

        console.log("Top Complaint Categories:", response);

        if (response?.isSuccess && Array.isArray(response.data)) {
          const formattedData = response.data.map((item, index) => ({
            category: item.category,
            complaints: Number(item.caseCount),
            percentage: Number(item.percentage),
            color: colors[index % colors.length],
          }));

          console.log("Formatted Chart Data:", formattedData);

          setData(formattedData);
        }
      } catch (error) {
        console.error("Category API Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div className="w-full min-w-0 rounded-lg border border-blue-100 bg-white p-3 shadow-sm">
      {/* Heading */}
      <h3 className="text-sm font-bold text-[#123A70]">
        Top Complaint Categories
      </h3>

      {/* Loading */}
      {loading ? (
        <div className="flex h-[230px] items-center justify-center text-xs text-gray-500">
          Loading categories...
        </div>
      ) : (
        <div className="mt-3 h-[230px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{
                top: 5,
                right: 65,
                left: 0,
                bottom: 5,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke="#E5EEF7"
              />

              <XAxis
                type="number"
                domain={[0, "dataMax + 5"]}
                tick={{
                  fontSize: 9,
                  fill: "#52729A",
                }}
                axisLine={{
                  stroke: "#D8E5F0",
                }}
                tickLine={false}
              />

              <YAxis
                type="category"
                dataKey="category"
                width={135}
                tick={{
                  fontSize: 9,
                  fill: "#123A70",
                }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                cursor={{ fill: "#F4F8FC" }}
                formatter={(value, name, props) => [
                  `${value} (${props.payload.percentage}%)`,
                  "Complaints",
                ]}
                contentStyle={{
                  borderRadius: "6px",
                  border: "1px solid #DCEAF5",
                  fontSize: "11px",
                }}
              />

              <Bar
                dataKey="complaints"
                radius={[0, 4, 4, 0]}
                barSize={20}
              >
                {data.map((item, index) => (
                  <Cell
                    key={`${item.category}-${index}`}
                    fill={item.color}
                  />
                ))}

                <LabelList
                  dataKey="complaints"
                  position="right"
                  content={(props) => {
                    const {
                      x,
                      y,
                      width,
                      height,
                      value,
                      index,
                    } = props;

                    const item = data[index];

                    if (!item) return null;

                    return (
                      <text
                        x={x + width + 8}
                        y={y + height / 2}
                        fill="#123A70"
                        fontSize={11}
                        fontWeight={500}
                        dominantBaseline="middle"
                      >
                        {value} ({item.percentage}%)
                      </text>
                    );
                  }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default ComplaintCategories;