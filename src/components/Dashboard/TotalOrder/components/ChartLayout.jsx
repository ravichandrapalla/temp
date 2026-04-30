import { useEffect, useState } from "react";
import DonutChart from "../../charts/DonutChart";

const ChartLayout = ({ chartData = {} }) => {
  // Professional color palette for different SBUs
  const colorPalette = [
    "#3B82F6", // Blue
    "#F59E0B", // Amber
    "#EC4899", // Pink
    "#EF4444", // Red
    "#8B5CF6", // Purple
    "#10B981", // Green
    "#06B6D4", // Cyan
    "#84CC16", // Lime
    "#F97316", // Orange
    "#6366F1", // Indigo
  ];

  // State for animation
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 50);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
      {Object.keys(chartData).map((item, index) => {
        // Get all unique SBUs from both rings
        const allSBUs = [
          ...new Set([
            ...(chartData?.[item].outerRing?.label || []),
            ...(chartData?.[item].innerRing?.label || []),
          ]),
        ];

        // Create color mapping for each SBU
        const colorMap = {};
        allSBUs.forEach((sbu, idx) => {
          colorMap[sbu] = colorPalette[idx % colorPalette.length];
        });

        // Create datasets with consistent colors based on SBU
        const outerData = allSBUs.map((sbu) => {
          const idx = chartData?.[item].outerRing?.label?.indexOf(sbu);

          return idx !== -1
            ? chartData?.[item].outerRing?.percentage?.[idx]
            : 0;
        });

        const outerColors = allSBUs.map((sbu) => colorMap[sbu]);

        const innerData = allSBUs.map((sbu) => {
          const idx = chartData?.[item].innerRing?.label?.indexOf(sbu);
          return idx !== -1
            ? chartData?.[item].innerRing?.percentage?.[idx]
            : 0;
        });

        const innerColors = allSBUs.map((sbu) => colorMap[sbu]);
        const delay = index * 100;
        return (
          <div
            key={index}
            className={`relative bg-white shadow-xl rounded-2xl overflow-hidden transition-all duration-500 hover:shadow-2xl 
              ${isVisible ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"}`}
            style={{
              transitionDelay: `${delay}ms`,
              transitionProperty: "all",
              transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
            }}
          >
            {/* Content */}
            <div className="p-6 bg-white rounded-2xl">
              {/* Chart container */}
              <div className="relative flex justify-center items-center">
                <div className="w-full max-w-[280px] mx-auto">
                  <DonutChart
                    datasets={[
                      {
                        data: outerData,
                        backgroundColor: outerColors,
                        borderWidth: 0,
                        label: "Order Quantity",
                      },
                      {
                        data: innerData,
                        backgroundColor: innerColors,
                        borderWidth: 0,
                        label: "Execution Quantity",
                      },
                    ]}
                    labels={allSBUs}
                    title={item.split("-")[1]}
                    legendPosition="bottom"
                    cutoutPercentage={50}
                    orderQuantities={chartData[item].outerRing?.value}
                    executionQuantities={chartData[item].innerRing?.value}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ChartLayout;
