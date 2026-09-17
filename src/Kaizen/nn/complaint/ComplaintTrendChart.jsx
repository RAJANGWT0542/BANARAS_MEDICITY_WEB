import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";
import { getComplaintsTrendApi } from "../../../../Api/kaizen";


const ComplaintTrendChart = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [time,setTIime] = useState(null)


  useEffect(() => {
    const fetchComplaintTrend = async () => {
      try {
        const response = await getComplaintsTrendApi()
        console.log("Complaint Trend:", response);
        setTIime(response?.data[0].days)
        if (response?.isSuccess && Array.isArray(response.data)) {
          const formattedData = response.data.map((item) => ({
            month:
              item.month ||
              item.monthName ||
              item.period ||
              "",

            received: Number(
              item.received ||
                item.receivedCount ||
                item.totalReceived ||
                0
            ),

            resolved: Number(
              item.resolved ||
                item.resolvedCount ||
                item.totalResolved ||
                0
            ),
          }));

          console.log("Formatted Trend Data:", formattedData);

          setData(formattedData);
        }
      } catch (error) {
        console.error("Complaint Trend API Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaintTrend();
  }, []);

  return (
    <div className="w-full min-w-0 rounded-lg border border-blue-100 bg-white p-3 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-[#123A70]">
          Complaints Trend Last {time} days
        </h3>

        {/* Legend */}
        <div className="flex shrink-0 items-center gap-3">
          <div className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1687E8]" />

            <span className="text-[10px] text-[#52729A]">
              Received
            </span>
          </div>

          <div className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#20B486]" />

            <span className="text-[10px] text-[#52729A]">
              Resolved
            </span>
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex h-[235px] items-center justify-center text-xs text-gray-500">
          Loading trend...
        </div>
      ) : data.length === 0 ? (
        <div className="flex h-[235px] items-center justify-center text-xs text-gray-500">
          No trend data found
        </div>
      ) : (
        /* Chart */
        <div className="mt-2 h-[235px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{
                top: 15,
                right: 5,
                left: -15,
                bottom: 5,
              }}
            >
              {/* Grid */}
              <CartesianGrid
                stroke="#E6EEF7"
                strokeDasharray="0"
                vertical={true}
                horizontal={true}
              />

              {/* X Axis */}
              <XAxis
                dataKey="month"
                tick={{
                  fontSize: 10,
                  fill: "#123A70",
                }}
                axisLine={{
                  stroke: "#DCE7F1",
                }}
                tickLine={false}
                padding={{
                  left: 8,
                  right: 8,
                }}
              />

              {/* Y Axis */}
              <YAxis
                domain={[0, "auto"]}
                tick={{
                  fontSize: 9,
                  fill: "#52729A",
                }}
                axisLine={false}
                tickLine={false}
                width={30}
              />

              {/* Tooltip */}
              <Tooltip
                contentStyle={{
                  borderRadius: "6px",
                  border: "1px solid #DCEAF5",
                  backgroundColor: "#FFFFFF",
                  fontSize: "11px",
                }}
                labelStyle={{
                  color: "#123A70",
                  fontWeight: 600,
                }}
              />

              {/* Received Line */}
              <Line
                type="monotone"
                dataKey="received"
                name="Received"
                stroke="#1687E8"
                strokeWidth={2}
                dot={{
                  r: 4,
                  fill: "#1687E8",
                  stroke: "#1687E8",
                  strokeWidth: 1,
                }}
                activeDot={{
                  r: 5,
                }}
              >
                <LabelList
                  dataKey="received"
                  position="top"
                  offset={7}
                  fill="#123A70"
                  fontSize={10}
                  fontWeight={600}
                />
              </Line>

              {/* Resolved Line */}
              <Line
                type="monotone"
                dataKey="resolved"
                name="Resolved"
                stroke="#20B486"
                strokeWidth={2}
                dot={{
                  r: 4,
                  fill: "#20B486",
                  stroke: "#20B486",
                  strokeWidth: 1,
                }}
                activeDot={{
                  r: 5,
                }}
              >
                <LabelList
                  dataKey="resolved"
                  position="bottom"
                  offset={7}
                  fill="#126E59"
                  fontSize={10}
                  fontWeight={600}
                />
              </Line>
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default ComplaintTrendChart;