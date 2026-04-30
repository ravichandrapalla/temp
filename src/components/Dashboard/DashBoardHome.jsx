import { useSelector } from "react-redux";
import { initializeValueForTraceablity } from "../Schema/baseSchemas";
import DashboardSidebar from "./DashBoardSideBar";
import TotalOrderQty from "./TotalOrder/TotalOrder";
import DispatchDashboard from "./Disptach/DispatchDashboard";
import ProductionReworkCount from "./ProductionRework/ProductionReworkCount";
import ReworkAnalysis from "./ReworkAnalysis/ReworkAnalysis";

const DashBoardHome = () => {
  const currentSelectedMenu = useSelector(
    (state) => state.traceability?.TraceabilityDetails?.currentSelectedMenu,
  );
  const stateCode = useSelector((state) => state?.login?.login?.stateCode);

  initializeValueForTraceablity(stateCode);
  return (
    <div className="w-full h-full  flex  overflow-hidden">
      <div className="w-[15%]  bg-gray-200 text-black text-[20px] font-bold flex flex-col justify-between items-center pb-4 h-[95%] overflow-hidden">
        <ul className="flex flex-col space-y-4 w-full">
          <DashboardSidebar />
        </ul>
      </div>
      <div className="w-full overflow-y-auto bg-[#ebfafa] max-h-[95%]">
        {currentSelectedMenu === "Total Order Qty" && <TotalOrderQty />}
        {currentSelectedMenu === "Production vs Rework Count" && (
          <ProductionReworkCount />
        )}
        {currentSelectedMenu === "Rework Analysis" && <ReworkAnalysis />}
        {currentSelectedMenu === "Dispatch" && <DispatchDashboard />}
      </div>
    </div>
  );
};

export default DashBoardHome;
