import { useEffect, useState } from "react";

const ReworkSummary = ({ summaryData, process }) => {
  // State for animation
  const [isVisible, setIsVisible] = useState(false);

  // Trigger animation after component mounts
  useEffect(() => {
    // Use setTimeout to avoid synchronous state update
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 50);

    return () => clearTimeout(timer);
  }, []);

  // 1. Define the desired order of the units
  const orderMap = ["UNIT-CU", "UNIT-BU", "UNIT-VVPAT"];

  // 2. Sort the data based on the orderMap
  // This ensures that even if the API returns them in a different order,
  // they will display as CU, then BU, then VVPAT.
  const sortedData = [...summaryData].sort((a, b) => {
    return orderMap.indexOf(a.unit) - orderMap.indexOf(b.unit);
  });

  return (
    <div className="flex flex-wrap w-full items-center justify-center gap-4 md:gap-5">
      {sortedData.map((item, index) => {
        const delay = index * 100;

        return (
          <div
            key={index}
            className={`
              bg-[#f1f518] hover:bg-yellow-400 transition-all duration-300 shadow-md hover:shadow-xl rounded-xl px-4 py-4 md:px-5 md:py-5 text-center font-sans 
              w-full sm:w-[48%] md:w-[31.33%] lg:w-[31.33%] flex-shrink-0
              ${isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}
            `}
            style={{
              transitionDelay: `${delay}ms`,
              transitionProperty: "all",
              transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
              transitionDuration: "500ms",
            }}
          >
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2">
              {item.unit.split("-")[1]}
            </h1>
            <p className="text-gray-800 mt-1 font-semibold text-sm sm:text-base">
              Execution Quantity:
              <span className="font-bold ml-1 text-base sm:text-md md:text-md">
                {item.executionQty?.toLocaleString()}
              </span>
            </p>
            <p className="text-gray-800 font-semibold text-sm sm:text-base">
              {process === "OVERALL"
                ? "Rework Quantity:"
                : `${process} Rework Quantity:`}
              <span className="font-bold ml-1 text-base sm:text-md md:text-md">
                {item.reworkQty?.toLocaleString()}
              </span>
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default ReworkSummary;
