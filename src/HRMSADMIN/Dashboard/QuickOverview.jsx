import React, { useEffect, useRef, useState } from 'react';
import * as am5 from '@amcharts/amcharts5';
import * as am5percent from '@amcharts/amcharts5/percent';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';

const QuickOverview = ({ dashboardData }) => {
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const [isMounted, setIsMounted] = useState(false);

  const totalEmployees = Number(dashboardData?.TotalEmployees) || 0;
  const present = Number(dashboardData?.PresentToday) || 0;
  const absent = Number(dashboardData?.AbsentToday) || 0;
  const onLeave = Number(dashboardData?.OnLeave) || 0;

  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  useEffect(() => {
    if (chartInstanceRef.current) {
      chartInstanceRef.current.dispose();
      chartInstanceRef.current = null;
    }

    if (!isMounted || totalEmployees === 0 || !chartRef.current) return;

    const timer = setTimeout(() => {
      if (!chartRef.current || chartInstanceRef.current) return;

      try {
        const root = am5.Root.new(chartRef.current);
        root.setThemes([am5themes_Animated.new(root)]);

        // Create donut chart
        const chart = root.container.children.push(
          am5percent.PieChart.new(root, {
            layout: root.verticalLayout,
            innerRadius: am5.percent(60),
          })
        );

        // Data for donut chart
        const data = [
          { category: 'Present', value: present, color: am5.color('#22C55E') },
          { category: 'Absent', value: absent, color: am5.color('#EF4444') },
          { category: 'On Leave', value: onLeave, color: am5.color('#F59E0B') },
        ].filter((item) => item.value > 0);

        // Create series
        const series = chart.series.push(
          am5percent.PieSeries.new(root, {
            name: 'Attendance',
            categoryField: 'category',
            valueField: 'value',
            fill: am5.color('#3B82F6'),
            legendLabelText: '{category}',
            legendValueText: "{value} ({valuePercentTotal.formatNumber('#.#')}%)",
            tooltip: am5.Tooltip.new(root, {
              labelText: "{category}: {value} ({valuePercentTotal.formatNumber('#.#')}%)",
            }),
          })
        );

        // Set colors for each slice
        series.slices.template.setAll({
          stroke: am5.color('#FFFFFF'),
          strokeWidth: 2,
        });

        // Apply colors to each slice based on data
        series.data.setAll(data);

        // Customize slice colors
        series.slices.template.adapters.add('fill', (fill, target) => {
          const dataItem = target.dataItem;
          if (dataItem) {
            const index = dataItem.index;
            return data[index]?.color || fill;
          }
          return fill;
        });

        // Add labels inside slices
        series.labels.template.setAll({
          text: '{category}: {value}',
          fontSize: 12,
          fill: am5.color('#FFFFFF'),
          fontWeight: 'bold',
          radius: am5.percent(-30),
        });

        // Add legend
        const legend = chart.children.push(
          am5.Legend.new(root, {
            centerX: am5.percent(50),
            x: am5.percent(50),
            layout: root.horizontalLayout,
            marginTop: 15,
            marginBottom: 15,
          })
        );

        legend.data.setAll(series.dataItems);

        // Add center label showing total
        const centerLabel = chart.series.push(
          am5percent.PieSeries.new(root, {
            categoryField: 'category',
            valueField: 'value',
            fill: am5.color('transparent'),
            stroke: am5.color('transparent'),
          })
        );

        // Add custom text in center
        const label = root.container.children.push(
          am5.Label.new(root, {
            text: `Total\n${totalEmployees}`,
            fontSize: 20,
            fontWeight: 'bold',
            textAlign: 'center',
            centerX: am5.percent(50),
            centerY: am5.percent(50),
            fill: am5.color('#1F2937'),
          })
        );

        // Position label at center
        label.adapters.add('x', () => {
          return am5.percent(50);
        });
        label.adapters.add('y', () => {
          return am5.percent(50);
        });

        // Animate chart
        series.appear(1000, 100);
        chart.appear(1000, 100);

        chartInstanceRef.current = root;
      } catch (error) {
        console.error('Error creating chart:', error);
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      if (chartInstanceRef.current) {
        chartInstanceRef.current.dispose();
        chartInstanceRef.current = null;
      }
    };
  }, [isMounted, present, absent, onLeave, totalEmployees]);

  return (
    <div className="pt-2">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 h-100 flex items-center justify-center">
          {totalEmployees > 0 ? (
            <div
              ref={chartRef}
              className="w-full h-full max-w-2xl min-h-[300px]"
              style={{ minHeight: '300px' }}
            />
          ) : (
            <div className="text-center text-gray-400">
              <p className="text-lg font-medium">No data available</p>
              <p className="text-sm">Employee data will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuickOverview;
