import { useLayoutEffect } from "react";

import * as am5 from "@amcharts/amcharts5";
import * as am5percent from "@amcharts/amcharts5/percent";
import am5themes_Animated from "@amcharts/amcharts5/themes/Animated";

function AttendanceDonutChart({ dashboardData }) {
    useLayoutEffect(() => {
        const root = am5.Root.new("attendance-donut-chart");

        root.setThemes([
            am5themes_Animated.new(root),
        ]);

        // Create donut chart
        const chart = root.container.children.push(
            am5percent.PieChart.new(root, {
                radius: am5.percent(90),
                innerRadius: am5.percent(58),
                layout: root.verticalLayout,
            })
        );

        // Prepare data from dashboardData
        const data = [
            {
                category: "Present",
                value: Number(dashboardData?.PresentToday) || 0,
            },
            {
                category: "Absent",
                value: Number(dashboardData?.AbsentToday) || 0,
            },
            {
                category: "On Leave",
                value: Number(dashboardData?.OnLeave) || 0,
            },
        ].filter((item) => item.value > 0);

        // Create series
        const series = chart.series.push(
            am5percent.PieSeries.new(root, {
                name: "Attendance",
                valueField: "value",
                categoryField: "category",
                startAngle: -90,
                endAngle: 270,
            })
        );

        // Hide labels and ticks
        series.labels.template.set("forceHidden", true);
        series.ticks.template.set("forceHidden", true);

        // Remove borders
        series.slices.template.set("strokeOpacity", 0);

        // Radial gradient
        series.slices.template.set(
            "fillGradient",
            am5.RadialGradient.new(root, {
                stops: [
                    {
                        brighten: -0.8,
                    },
                    {
                        brighten: -0.8,
                    },
                    {
                        brighten: -0.5,
                    },
                    {
                        brighten: 0,
                    },
                    {
                        brighten: -0.5,
                    },
                ],
            })
        );

        // Set colors
        series.get("colors").set("colors", [
            am5.color(0x22c55e), // Present
            am5.color(0xef4444), // Absent
            am5.color(0xeab308), // On Leave
        ]);

        series.data.setAll(data);
        series.appear(1000, 100);

        return () => {
            root.dispose();
        };
    }, [
        dashboardData?.PresentToday,
        dashboardData?.AbsentToday,
        dashboardData?.OnLeave,
    ]);

    return (
        <div
            id="attendance-donut-chart"
            className="w-80 h-80 pt-6"
        />
    );
}

export default AttendanceDonutChart;