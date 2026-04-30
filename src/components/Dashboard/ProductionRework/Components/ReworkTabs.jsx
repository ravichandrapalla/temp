import RingChartLayout from "./RingChartLayout";

const ReworkTabs = ({
  tabs,
  activeTab,
  onTabChange,
  unitType,
  rawData,
  selectedProcess,
  isLoading,
}) => {
  const allTabOptions = ["ALL SBU", ...tabs];

  return (
    <div className="bg-white shadow-xl h-max rounded-2xl p-6 overflow-hidden transition-all duration-500 hover:shadow-2xl">
      {/* Tabs Header */}
      <div className="flex flex-wrap gap-2 justify-center mb-4">
        {allTabOptions.map((tab) => (
          <button
            key={tab}
            className={`px-4 py-1 rounded-2xl text-sm font-medium transition-all duration-300 ease-out hover:cursor-pointer
              ${
                activeTab === tab
                  ? "bg-[#f1f518] text-black shadow-lg scale-105 hover:bg-yellow-600"
                  : "bg-gray-200 text-gray-700 hover:bg-blue-100 hover:text-black hover:scale-105"
              }`}
            onClick={() => onTabChange(tab)}
            disabled={isLoading}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      ) : (
        /* Donut Chart for this unit type */
        <RingChartLayout
          rawData={rawData}
          activeTab={activeTab}
          unitType={unitType}
          selectedProcess={selectedProcess}
        />
      )}
    </div>
  );
};

export default ReworkTabs;
