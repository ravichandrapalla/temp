import React from "react";
import TraceabilitySidebar from "./Components/ui/TraceabilitySidebar";
import { useSelector } from "react-redux";
import SearchSerialNumber from "./Components/SearchSerialNumber";
import Reassociation from "./pages/Reassociation";
import { initializeValueForTraceablity } from "../Schema/baseSchemas";
import LotApporvalStatus from "./pages/LotApproval/LotApporvalStatus";
import OperatorDetails from "./pages/OperatorDetails";
import ReworkReplacementDetails from "./Components/ui/ReworkReplacementDetails";

import TraceabilityStacker from "./Components/ui/TraceabilityStacker";
import UnitHistory from "./Components/ui/UnitHistory";
import IgqaqcDetails from "./Components/ui/IgqaqcDetails";
import SmfigUtilization from "./Components/ui/SmfigUtilization";
import { DateWiseTraceability } from "./pages/DateWiseTraceability/DateWiseTraceability";
import { SerialTraceability } from "./pages/SerialNumberTraceability/SerialTraceability";
import BottomUpTraceability from "./pages/BottomUpTraceability/BottomUpTraceability";
import SmfigrefNoDetails from "./pages/SmfigrefNoDetails";

const TraceabilityHome = () => {
  const currentSelectedMenu = useSelector(
    (state) => state.traceability?.TraceabilityDetails?.currentSelectedMenu
  );
  const stateCode = useSelector((state) => state?.login?.login?.stateCode);

  initializeValueForTraceablity(stateCode);
  return (
    <div className="w-full h-full  flex  overflow-hidden">
      <div className="w-[15%]  bg-gray-200 text-black text-[20px] font-bold flex flex-col justify-between items-center pb-4 h-[95%] overflow-hidden">
        <ul className="flex flex-col space-y-4 w-full">
          <TraceabilitySidebar />
        </ul>
      </div>
      <div className="content  overflow-y-auto  max-h-[95%]">
        {/* {currentSelectedMenu.includes("Serial") && (
          <SearchSerialNumber label={currentSelectedMenu} />
        )} */}

        {currentSelectedMenu === "Search by Serial Number" && (
          <SearchSerialNumber label={currentSelectedMenu} />
        )}
        {currentSelectedMenu === "Unit Serial Number" && (
          <SearchSerialNumber label={currentSelectedMenu} />
        )}
        {currentSelectedMenu === "PCB Serial Number" && (
          <SearchSerialNumber label={currentSelectedMenu} />
        )}
        {currentSelectedMenu.includes("Reassociation") && (
          <Reassociation label={currentSelectedMenu} />
        )}
        {currentSelectedMenu.includes("Lot Apporval Status") && (
          <LotApporvalStatus label={currentSelectedMenu} />
        )}
        {currentSelectedMenu.includes("Operator Details") && (
          <OperatorDetails />
        )}
        {currentSelectedMenu.includes("Rework / Replacement Data") && (
          <ReworkReplacementDetails />
        )}
        {currentSelectedMenu.includes("Unit History") && <UnitHistory />}
        {currentSelectedMenu.includes("IG QAQC Details") && <IgqaqcDetails />}
        {currentSelectedMenu.includes("Traceability") && null}
        {currentSelectedMenu.includes("SMFIGREFNO Utilization") && (
          <SmfigUtilization />
        )}
        {currentSelectedMenu.includes("Date Wise") && <DateWiseTraceability />}
        {currentSelectedMenu === "Serial Number" && <SerialTraceability />}
        {currentSelectedMenu === "Traceability" && <BottomUpTraceability />}
        {currentSelectedMenu === "SMFIGREFNO Details" && <SmfigrefNoDetails />}
      </div>
    </div>
  );
};

export default TraceabilityHome;
