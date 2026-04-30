import BarChart from "../../charts/BarChart";

const ExecutionReworkLayout = ({ rawData }) => {
  const executionData = rawData?.excutionBarchat || [];
  const reworkData = rawData?.reworkBarchat || [];
  const fallbackData = rawData?.execution || [];
  const ExecutionchartData =
    executionData.length > 0 ? executionData : fallbackData;

  const ReworkchartData = reworkData.length > 0 ? reworkData : fallbackData;

  return (
    <>
      <div className="bg-white shadow-xl rounded-2xl p-6 overflow-hidden transition-all duration-500 hover:shadow-2xl">
        <BarChart
          data={ExecutionchartData}
          height={300}
          yAxisLabel="EXECUTION COUNT"
          xAxisLabel="PROCESS UNITS"
          title="Execution Count for Units by SBU"
          showZoomControls={true}
          showScreenshot={true}
        />
      </div>
      <div className="bg-white shadow-xl rounded-2xl p-6 overflow-hidden transition-all duration-500 hover:shadow-2xl my-5">
        <BarChart
          data={ReworkchartData}
          height={300}
          yAxisLabel="REWORK COUNT"
          xAxisLabel="PROCESS UNITS"
          title="Rework Count for Units by SBU"
          showZoomControls={true}
          showScreenshot={true}
        />
      </div>
    </>
  );
};

export default ExecutionReworkLayout;
