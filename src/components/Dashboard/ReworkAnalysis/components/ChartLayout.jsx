import BarChartForAnalysis from "./BarChartForAnalysis";

const ChartLayout = ({ rawData, category }) => {
  const chartData = rawData || [];

  return (
    <div className="bg-white shadow-xl rounded-2xl p-6 overflow-hidden transition-all duration-500 hover:shadow-2xl">
      <BarChartForAnalysis
        data={chartData}
        height={500}
        yAxisLabel="COUNT"
        xAxisLabel="FAULT CATEGORY"
        title={`PRODUCTION ${category} ANALYSIS`}
        showZoomControls={true}
        showScreenshot={true}
      />
    </div>
  );
};

export default ChartLayout;
