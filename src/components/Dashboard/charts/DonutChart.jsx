import { Doughnut } from "react-chartjs-2";
import PropTypes from "prop-types";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import { useEffect, useState } from "react";

// Register ChartJS components and plugin
ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

const DonutChart = ({
  datasets,
  labels,
  title,
  sbu,
  legendPosition,
  cutoutPercentage,
  orderQuantities,
  executionQuantities,
}) => {
  const [hiddenItems, setHiddenItems] = useState({});

  const chartData = {
    labels: labels,
    datasets: datasets.map((dataset, index) => ({
      ...dataset,
      label:
        dataset.label ||
        (index === 0 ? "Order Quantity" : "Execution Quantity"),
      borderRadius: 4,
      spacing: 0,
      borderWidth: 1,
      hoverOffset: 0,
      orderQty: orderQuantities,
      executionQty: executionQuantities,
    })),
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    cutout: cutoutPercentage,
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 2000,
      easing: "easeInOutCubic",
    },
    plugins: {
      legend: {
        position: legendPosition,
        display: legendPosition ? true : false,
        labels: {
          usePointStyle: true,
          pointStyle: "circle",
          padding: 12,
          font: {
            size: 11,
            family: "'Inter', system-ui, sans-serif",
            weight: "500",
          },
          color: (ctx) => {
            // Change color for hidden items
            const label = ctx.text;
            if (hiddenItems[label]) {
              return "#9ca3af"; // Gray color for hidden
            }
            return "#1f2937";
          },
          generateLabels: (chart) => {
            const items = [];
            const addedLabels = new Set();

            chart.data.labels.forEach((label, labelIndex) => {
              if (!addedLabels.has(label)) {
                let color = "#ccc";
                for (
                  let datasetIndex = 0;
                  datasetIndex < chart.data.datasets.length;
                  datasetIndex++
                ) {
                  const dataset = chart.data.datasets[datasetIndex];
                  const value = dataset.data[labelIndex];
                  if (value > 0 && dataset.backgroundColor[labelIndex]) {
                    color = dataset.backgroundColor[labelIndex];
                    break;
                  }
                }

                items.push({
                  text: label,
                  fillStyle: color,
                  strokeStyle: color,
                  lineWidth: 2,
                  hidden: hiddenItems[label] || false,
                  index: items.length,
                  fontColor: hiddenItems[label] ? "#9ca3af" : "#1f2937",
                });
                addedLabels.add(label);
              }
            });

            return items;
          },
        },
        onClick: (e, legendItem, legend) => {
          // Toggle hidden state
          const label = legendItem.text;
          setHiddenItems((prev) => ({
            ...prev,
            [label]: !prev[label],
          }));

          // Find and toggle visibility for all segments with this label
          const chart = legend.chart;
          chart.data.labels.forEach((labelName, labelIndex) => {
            if (labelName === label) {
              chart.data.datasets.forEach((dataset, datasetIndex) => {
                const meta = chart.getDatasetMeta(datasetIndex);
                if (meta.data[labelIndex]) {
                  meta.data[labelIndex].hidden = !meta.data[labelIndex].hidden;
                }
              });
            }
          });
          chart.update();
        },
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.85)",
        titleColor: "#fff",
        bodyColor: "#fff",
        borderColor: "rgba(255, 255, 255, 0.2)",
        borderWidth: 1,
        padding: 10,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function (context) {
            const datasetLabel = context.dataset.label || "";

            // Get the actual quantity based on dataset type
            let actualQty = "";
            if (datasetLabel === "Order Quantity") {
              // Get order quantity from the passed data
              const orderQtyValue =
                context.dataset.orderQty?.[context.dataIndex];
              if (orderQtyValue) {
                actualQty = `  ${orderQtyValue.toLocaleString()}`;
              }
            } else if (datasetLabel === "Execution Quantity") {
              // Get execution quantity from the passed data
              const executionQtyValue =
                context.dataset.executionQty?.[context.dataIndex];
              if (executionQtyValue) {
                actualQty = `  ${executionQtyValue.toLocaleString()}`;
              }
            }

            return `${actualQty}`;
          },
        },
      },
      // Update the datalabels section in your options
      datalabels: {
        backgroundColor: function (context) {
          return context.dataset.backgroundColor[context.dataIndex];
        },
        borderRadius: 4,
        color: "white",
        font: {
          weight: "bold",
          size: 8,
          family: "'Inter', system-ui, sans-serif",
        },
        formatter: (value, context) => {
          // Check if this segment is hidden
          const datasetIndex = context.datasetIndex;
          const dataIndex = context.dataIndex;
          const chart = context.chart;
          const meta = chart.getDatasetMeta(datasetIndex);

          // If segment is hidden, don't show anything
          if (meta.data[dataIndex] && meta.data[dataIndex].hidden) {
            return "";
          }

          if (value === 0) return "";
          return `${value.toFixed(2)}%`;
        },
        padding: {
          top: 4,
          bottom: 4,
          left: 6,
          right: 6,
        },
        align: "center",
        anchor: "center",
        offset: 0,
        display: function (context) {
          const value = context.dataset.data[context.dataIndex];
          const datasetIndex = context.datasetIndex;
          const dataIndex = context.dataIndex;
          const chart = context.chart;
          const meta = chart.getDatasetMeta(datasetIndex);

          // Check if segment is hidden
          const isHidden = meta.data[dataIndex] && meta.data[dataIndex].hidden;

          // Don't display if hidden OR value is <= 5%
          return !isHidden && value > 0;
        },
      },
    },
    layout: {
      padding: {
        top: 15,
        bottom: 15,
        left: 15,
        right: 15,
      },
    },
    elements: {
      arc: {
        borderWidth: 0,
        hoverOffset: 0,
      },
    },
  };

  // Add CSS for visual feedback
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      .chartjs-legend li {
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .chartjs-legend li:hover {
        opacity: 0.7;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className="w-full flex flex-col items-center justify-center">
      {/* Title */}
      {title && (
        <h2 className="text-center text-md font-semibold text-gray-800 mb-4 mt-1">
          Production count by {sbu ? sbu : "SBU"} for {title}
        </h2>
      )}

      {/* Chart wrapper */}
      <div className="relative w-full aspect-square max-w-[320px] mx-auto">
        <Doughnut data={chartData} options={options} />
      </div>
    </div>
  );
};

DonutChart.propTypes = {
  datasets: PropTypes.arrayOf(
    PropTypes.shape({
      data: PropTypes.arrayOf(PropTypes.number).isRequired,
      backgroundColor: PropTypes.arrayOf(PropTypes.string).isRequired,
      borderWidth: PropTypes.number,
      label: PropTypes.string,
    }),
  ).isRequired,
  labels: PropTypes.arrayOf(PropTypes.string).isRequired,
  title: PropTypes.string,
  legendPosition: PropTypes.oneOf(["top", "bottom", "left", "right", "none"]),
  cutoutPercentage: PropTypes.number,
};

DonutChart.defaultProps = {
  legendPosition: "bottom",
  cutoutPercentage: 70,
  title: "",
};

export default DonutChart;
