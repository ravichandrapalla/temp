import { colorPalette } from "../../charts/colorForChart";
import DonutChartRework from "./DonutChartRework";

const RingChartLayout = ({ rawData, activeTab, unitType }) => {
  // Check if rawData and the necessary properties exist
  if (!rawData || !rawData.execution || !rawData.rework) {
    return <div className="text-center p-4">No data available</div>;
  }

  const { execution, rework } = rawData;

  /**
   * FILTERING based on unitType (CU, BU, VVPAT)
   */
  let filteredExecution = execution.filter((item) =>
    item.unit.includes(unitType),
  );

  let filteredRework = rework.filter((item) => item.unit.includes(unitType));

  // If no data for this unit type at all
  if (filteredExecution.length === 0) {
    return (
      <div className="text-center p-4 text-gray-500">
        No data available for {unitType}
      </div>
    );
  }

  /**
   * ADDITIONAL FILTER: When activeTab is NOT "ALL SBU", filter by selected SBU
   * This applies for BOTH "OVERALL" and specific processes
   */
  if (activeTab !== "ALL SBU") {
    filteredExecution = filteredExecution.filter(
      (item) => item.sbu === activeTab,
    );
    filteredRework = filteredRework.filter((item) => item.sbu === activeTab);
  }

  // If after filtering no data exists for this unit type with selected SBU
  if (filteredExecution.length === 0) {
    return (
      <div className="text-center p-4 text-gray-500">
        No data available for {unitType} - {activeTab}
      </div>
    );
  }

  let labels = [];
  let executionDataValues = [];
  let executionQtyValues = [];
  let reworkDataValues = [];
  let reworkQtyValues = [];

  /**
   * LOGIC:
   * - When selectedProcess === "OVERALL" AND activeTab === "ALL SBU": Show SBU names as labels (EM, MR)
   * - When selectedProcess === "OVERALL" AND activeTab is specific SBU: Show data for that specific SBU only
   * - When selectedProcess is specific process: Show unit names as labels
   */
  if (activeTab === "ALL SBU") {
    // Group data by SBU for the current unitType (showing all SBUs)
    const sbuMap = new Map();

    filteredExecution.forEach((item) => {
      const sbu = item.sbu;
      if (!sbuMap.has(sbu)) {
        sbuMap.set(sbu, {
          executionQty: 0,
          reworkQty: 0,
        });
      }
      const existing = sbuMap.get(sbu);
      existing.executionQty += item.executionQty;
      existing.reworkQty += item.reworkQty;
    });

    // Calculate percentages for each SBU
    const totalExecution = Array.from(sbuMap.values()).reduce(
      (sum, item) => sum + item.executionQty,
      0,
    );

    const totalRework = Array.from(sbuMap.values()).reduce(
      (sum, item) => sum + item.reworkQty,
      0,
    );

    // Prepare data for chart
    labels = Array.from(sbuMap.keys()); // SBU names: ["EM", "MR"]
    executionQtyValues = Array.from(sbuMap.values()).map(
      (item) => item.executionQty,
    );
    reworkQtyValues = Array.from(sbuMap.values()).map((item) => item.reworkQty);

    // Calculate percentages
    executionDataValues = executionQtyValues.map((qty) =>
      totalExecution > 0 ? (qty / totalExecution) * 100 : 0,
    );

    reworkDataValues = reworkQtyValues.map((qty) =>
      totalRework > 0 ? (qty / totalRework) * 100 : 0,
    );
  } else {
    // When:
    // 1. selectedProcess === "OVERALL" AND activeTab is specific SBU (EM, MR)
    // 2. selectedProcess is specific process (PCB, etc.) AND activeTab is specific SBU or ALL SBU
    // Show unit names as labels

    // Labels (Units)
    labels = filteredExecution.map((item) => item.unit);

    // Execution Data (Outer Ring)
    executionDataValues = filteredExecution.map((item) => item.percentage);
    executionQtyValues = filteredExecution.map((item) => item.executionQty);

    // Rework Data (Inner Ring)
    reworkDataValues = filteredRework.map((item) => item.percentage);
    reworkQtyValues = filteredRework.map((item) => item.reworkQty);
  }

  /**
   * DATASETS for Donut Chart
   */
  const datasets = [
    {
      label: "Execution Quantity",
      data: executionDataValues,
      backgroundColor: colorPalette,
    },
    {
      label: "Order Quantity",
      data: reworkDataValues,
      backgroundColor: colorPalette.map((color) => color.replace("0.8", "0.4")),
    },
  ];

  return (
    <div className="w-full max-w-md p-4">
      <DonutChartRework
        title={unitType}
        sbu={activeTab}
        labels={labels}
        datasets={datasets}
        executionQuantities={executionQtyValues}
        orderQuantities={reworkQtyValues}
        cutoutPercentage={60}
        legendPosition="bottom"
      />
    </div>
  );
};

export default RingChartLayout;
