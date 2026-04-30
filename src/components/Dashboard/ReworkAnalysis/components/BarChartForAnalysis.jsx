import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import zoomPlugin from "chartjs-plugin-zoom";
import { useMemo, useRef, useState, useEffect } from "react";
import { Camera, Minus, Plus, RotateCcw } from "lucide-react";
import { colorPaletteBarChart } from "../../charts/colorForChart";

// Register ChartJS components and zoom plugin
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  zoomPlugin,
);

const BarChartForAnalysis = ({
  data,
  height = 400,
  yAxisLabel = "COUNT",
  xAxisLabel = "PROCESS",
  title = "",
  showZoomControls = true,
  showScreenshot = true,
  backgroundColor = "#ffffff",
}) => {
  const chartRef = useRef(null);
  const [hiddenDatasets, setHiddenDatasets] = useState({});
  const [isZoomed, setIsZoomed] = useState(false);

  // Create a color map for each unique SBU
  const getColorMap = useMemo(() => {
    if (!data || data.length === 0) return new Map();

    const uniqueSBUs = [...new Set(data.map((item) => item.SbuName))];
    const colorMap = new Map();

    uniqueSBUs.forEach((SbuName, index) => {
      const colorIndex = index % colorPaletteBarChart.length;
      colorMap.set(SbuName, {
        backgroundColor: colorPaletteBarChart[colorIndex],
        borderColor: colorPaletteBarChart[colorIndex],
      });
    });

    return colorMap;
  }, [data]);

  // Get color for specific SBU
  const getSBUColor = (SbuName, isBorder = false) => {
    const colors = getColorMap.get(SbuName);
    if (colors) {
      return isBorder ? colors.borderColor : colors.backgroundColor;
    }
    return isBorder ? "rgb(107, 114, 128)" : "rgba(107, 114, 128, 0.8)";
  };

  // Process data dynamically
  const processedData = useMemo(() => {
    if (!data || data.length === 0) {
      return { units: [], datasets: [], uniqueSBUs: [] };
    }

    const uniqueSBUs = [...new Set(data.map((item) => item.SbuName))];
    const unitMap = new Map();

    data.forEach((item) => {
      const unitName = item.FaultDescription;
      if (!unitMap.has(unitName)) {
        unitMap.set(unitName, {});
      }
      const unitData = unitMap.get(unitName);
      unitData[item.SbuName] = item.Count;
    });

    const units = Array.from(unitMap.keys());
    const datasets = uniqueSBUs.map((SbuName) => ({
      label: SbuName,
      data: units.map(
        (FaultDescription) => unitMap.get(FaultDescription)[SbuName],
      ),
      backgroundColor: getSBUColor(SbuName, false),
      borderColor: getSBUColor(SbuName, true),
      borderWidth: 1,
      borderRadius: 4,
      barPercentage: 0.7,
      categoryPercentage: 0.8,
      hidden: hiddenDatasets[SbuName] || false,
    }));

    return { units, datasets, uniqueSBUs };
  }, [data, hiddenDatasets]);

  // Reset hidden datasets when data changes
  useEffect(() => {
    setHiddenDatasets({});
    resetZoom();
  }, [data]);

  // Zoom In function
  const zoomIn = () => {
    const chart = chartRef.current;
    if (chart) {
      chart.zoom(1.2);
      setIsZoomed(true);
    }
  };

  // Zoom Out function
  const zoomOut = () => {
    const chart = chartRef.current;
    if (chart) {
      chart.zoom(0.8);
      setIsZoomed(true);
    }
  };

  // Reset Zoom function
  const resetZoom = () => {
    const chart = chartRef.current;
    if (chart) {
      chart.resetZoom();
      setIsZoomed(false);
    }
  };

  // Screenshot function
  const takeScreenshot = () => {
    const chart = chartRef.current;
    if (chart) {
      const canvas = chart.canvas;
      const link = document.createElement("a");
      link.download = `chart-${Date.now()}.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  // Check for empty data
  if (!data || data.length === 0) {
    return (
      <div className="flex justify-center items-center h-64 text-gray-400">
        No data available
      </div>
    );
  }

  const chartData = {
    labels: processedData.units,
    datasets: processedData.datasets,
  };

  // Chart options
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          usePointStyle: true,
          boxWidth: 10,
          padding: 15, // Increased gap between legend items
          font: {
            size: 11,
            weight: "normal",
          },
          generateLabels: (chart) => {
            const datasets = chart.data.datasets;
            const labels = [];

            datasets.forEach((dataset, i) => {
              const isHidden = dataset.hidden;

              labels.push({
                text: dataset.label,
                fillStyle: dataset.backgroundColor,
                strokeStyle: dataset.borderColor,
                lineWidth: isHidden ? 2 : 1,
                hidden: isHidden,
                index: i,
                datasetIndex: i,
                fontColor: isHidden ? "#9ca3af" : "#1f2937",
              });
            });

            return labels;
          },
        },
        onClick: (e, legendItem, legend) => {
          const datasetIndex = legendItem.datasetIndex;
          const chart = legend.chart;
          const dataset = chart.data.datasets[datasetIndex];
          const sbuLabel = dataset.label;

          const newHiddenState = !hiddenDatasets[sbuLabel];

          setHiddenDatasets((prev) => ({
            ...prev,
            [sbuLabel]: newHiddenState,
          }));

          chart.data.datasets[datasetIndex].hidden = newHiddenState;
          chart.update();
        },
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.dataset.label || "";
            const value = context.parsed.y;
            if (value === 0) return null;
            if (context.dataset.hidden) return null;
            return `${label}: ${value}`;
          },
          footer: (tooltipItems) => {
            if (tooltipItems.length === 0) return "";
            const unitName = tooltipItems[0].label;
            let total = 0;

            processedData.datasets.forEach((dataset) => {
              if (!dataset.hidden) {
                const index = processedData.units.indexOf(unitName);
                total += dataset.data[index] || 0;
              }
            });

            // return total > 0 ? `Total: ${total}` : "";
          },
        },
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        titleColor: "white",
        bodyColor: "white",
        footerColor: "rgba(255, 255, 255, 0.8)",
        padding: 10,
        cornerRadius: 8,
        //   callbacks: {
        //     title: (tooltipItems) => {
        //       return `Unit: ${tooltipItems[0].label}`;
        //     },
        //   },
      },
      zoom: {
        pan: {
          enabled: true,
          mode: "x",
          modifierKey: "shift",
        },
        zoom: {
          wheel: {
            enabled: true,
            speed: 0.1,
          },
          pinch: {
            enabled: true,
          },
          mode: "x",
          onZoom: () => setIsZoomed(true),
        },
        limits: {
          x: { min: "original", max: "original" },
          y: { min: "original", max: "original" },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        stacked: true,
        title: {
          display: true,
          text: yAxisLabel,
          font: {
            size: 12,
            weight: "bold",
          },
          // color: "#6B7280",
        },
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
          drawBorder: true,
        },
        ticks: {
          stepSize: 1,
          font: {
            size: 10,
          },
          callback: (value) => Math.floor(value),
        },
      },
      x: {
        stacked: true,
        title: {
          display: true,
          text: xAxisLabel,
          font: {
            size: 12,
            weight: "bold",
          },
          // color: "#6B7280",
        },
        ticks: {
          maxRotation: 35,
          minRotation: 35,
          font: {
            size: 10,
          },
        },
        grid: {
          display: false,
        },
      },
    },
    layout: {
      padding: {
        left: 5,
        right: 5,
        top: 10,
        bottom: 20,
      },
    },
    onClick: (event, activeElements) => {
      if (activeElements && activeElements.length > 0) {
        const element = activeElements[0];
        const datasetIndex = element.datasetIndex;
        const dataIndex = element.index;
        const FaultDescription = processedData.units[dataIndex];
        const SbuName = processedData.datasets[datasetIndex].label;
        const value = processedData.datasets[datasetIndex].data[dataIndex];
      }
    },
  };

  // Add CSS for visual feedback
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      .chartjs-legend li {
        cursor: pointer;
        transition: all 0.2s ease;
        position: relative;
      }
      .chartjs-legend li:hover {
        opacity: 0.7;
      }
      .zoom-controls {
        display: flex;
        gap: 8px;
        margin-bottom: 15px;
        justify-content: flex-end;
      }
      .icon-btn {
        width: 50px;
        height: 32px;
        padding: 0;
        background-color: #f3f4f6;
        border: 1px solid #e5e7eb;
        border-radius: 6px;
        cursor: pointer;
        font-size: 16px;
        transition: all 0.2s ease;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        position: relative;
        font-weight:bold
      }
      .icon-btn:hover {
        background-color: #e5e7eb;
        transform: translateY(-1px);
      }
      .icon-btn:active {
        transform: translateY(0);
      }
      .reset-btn {
        background-color: #3b82f6;
        color: white;
        border-color: #3b82f6;
      }
      .reset-btn:hover {
        background-color: #2563eb;
      }
      /* Tooltip styles */
      .icon-btn {
        position: relative;
      }
      .icon-btn::before {
        content: attr(data-tooltip);
        position: absolute;
        bottom: 100%;
        left: 50%;
        transform: translateX(-50%);
        padding: 4px 8px;
        background-color: #1f2937;
        color: white;
        font-size: 11px;
        white-space: nowrap;
        border-radius: 4px;
        visibility: hidden;
        opacity: 0;
        transition: opacity 0.2s ease;
        margin-bottom: 5px;
        pointer-events: none;
        z-index: 1000;
      }
      .icon-btn:hover::before {
        visibility: visible;
        opacity: 1;
      }
      /* Remove bottom margin from last child */
      .chart-container {
        display: flex;
        flex-direction: column;
        height: 100%;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className="w-full" style={{ height: `${height}px` }}>
      {/* Title */}
      {title && (
        <h3 className="text-center text-md font-semibold text-gray-800 mb-3">
          {title}
        </h3>
      )}

      {/* Zoom and Screenshot Controls - Icon only */}
      {(showZoomControls || showScreenshot) && (
        <div className="zoom-controls">
          {showZoomControls && (
            <>
              <button
                onClick={zoomIn}
                className="icon-btn"
                data-tooltip="Zoom In (Scroll)"
                title=""
              >
                <Plus size={14} color="black" />
              </button>
              <button
                onClick={zoomOut}
                className="icon-btn"
                data-tooltip="Zoom Out"
                title=""
              >
                <Minus size={16} color="black" />
              </button>
              {isZoomed && (
                <button
                  onClick={resetZoom}
                  className="icon-btn"
                  data-tooltip="Reset Zoom"
                  title=""
                >
                  <RotateCcw size={14} color="black" />
                </button>
              )}
            </>
          )}
          {showScreenshot && (
            <button
              onClick={takeScreenshot}
              className="icon-btn"
              data-tooltip="Download as PNG"
              title=""
            >
              <Camera size={16} color="black" />
            </button>
          )}
        </div>
      )}

      {/* Chart Container with proper spacing */}
      <div
        className="chart-container"
        style={{ height: "calc(100% - 50px)", marginTop: "10px" }}
      >
        <Bar ref={chartRef} data={chartData} options={options} redraw={false} />
      </div>

      {/* Instructions for zoom - subtle */}
      {showZoomControls && (
        <div className="text-xs text-gray-400 mt-1 text-center">
          💡 Shift + Drag to pan | Scroll to zoom
        </div>
      )}
    </div>
  );
};

export default BarChartForAnalysis;
