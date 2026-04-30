import React from "react";

const LeftBarStatistics = ({ currentView, handleNavItemClick }) => {
  // Array of navigation items
  const navItems = [
    { label: "Overall SBU Wise", view: "overallSbuWise" },
    { label: "Process Wise", view: "processWise" },
    { label: "Weekly Data", view: "weeklyData" },
    { label: "Day Wise Data", view: "dayWiseData" },
  ];

  return (
    <div className="w-full h-full flex flex-col justify-start items-center shadow bg-[#f0f0f0]">
      <h3 className="font-bold text-sm py-4 text-center md:text-md lg:text-lg">
        Production Statistics
      </h3>
      <div className="h-[1px] bg-gray-300 w-full mb-2"></div>

      <div className="flex flex-col w-full">
        {navItems.map((item, index) => (
          <div
            key={index}
            className={`w-full p-2 hover:cursor-pointer font-semibold ${
              currentView === item.view ? "bg-gray-300" : "hover:bg-gray-200"
            }`}
            onClick={() => handleNavItemClick(item.view)}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
};

export default LeftBarStatistics;
