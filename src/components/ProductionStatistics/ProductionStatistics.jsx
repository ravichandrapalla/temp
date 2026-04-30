import { useMediaQuery } from "@mui/material";
import clsx from "clsx";
import React, { useState } from "react";
import LeftBarStatistics from "./components/LeftBarStatistics";
import DayWiseData from "./DayWiseData";
import OverallSBUWise from "./OverallSBUWise";
import ProcessWise from "./ProcessWise";
import WeeklyData from "./WeeklyData";

const ProductionStatistics = () => {
  const [currentView, setCurrentView] = useState("overallSbuWise");
  const isHd = useMediaQuery("(max-width:1337px)");

  const handleNavItemClick = (view) => {
    setCurrentView(view);
  };

  return (
    <div className="w-full flex">
      <div className="w-[30%] md:w-[15%]">
        <LeftBarStatistics
          currentView={currentView}
          handleNavItemClick={handleNavItemClick}
        />
      </div>
      <div
        className={clsx(
          "w-[70%] md:w-[85%]",
          isHd ? "h-[calc(100vh-100px)]" : "h-[calc(100vh-115px)]"
        )}
      >
        {currentView === "overallSbuWise" && <OverallSBUWise />}
        {currentView === "processWise" && <ProcessWise />}
        {currentView === "weeklyData" && <WeeklyData />}
        {currentView === "dayWiseData" && <DayWiseData />}
      </div>
    </div>
  );
};

export default ProductionStatistics;
