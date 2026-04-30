import { useMediaQuery } from "@mui/material";
import axios from "axios";
import clsx from "clsx";
import { lazy, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { getMappedSideMenu, getMenuOptions } from "../../globals";
import { setActiveProcessDetails } from "../../redux/reducers/Production_Details_Reducer";
import { getProcessDetails } from "../../utils/url";
import { initializeValue } from "../Schema/baseSchemas";
import AlertDetails from "./AlertDetails";
import "./Prod.css";
import DigitalSign from "./utils/DigitalSign";
import Dispatch from "./utils/Dispatch";
import FinalQA from "./utils/FinalQA";
import FinalTesting from "./utils/FinalTesting";
import FlashProg from "./utils/FlashProg";
import Inspection from "./utils/Inspection";
import LaserMark from "./utils/LaserMark";
import MechanicalAssm from "./utils/MechanicalAssm";
import Pcb from "./utils/Pcb";
import SurfaceMounting from "./utils/SurfaceMounting";
import WaveSoldering from "./utils/WaveSoldering";

function Prod() {
  // const activeStepRef = useRef();
  const isHd = useMediaQuery("(max-width:1337px)");
  const dispatch = useDispatch();
  const [currentView, setCurrentView] = useState(null);
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [alertToggle, setAlertToggle] = useState(false);
  const isStqcUser = useSelector(
    (state) => state.productionDetails.productionDetails.isStqcUser
  );

  const navigate = useNavigate(); // Get the navigate function
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );
  const userRoles = useSelector((state) => state?.login?.user?.Roles);
  const stateCode = useSelector((state) => state?.login?.login?.stateCode);
  const {
    productionType: { UnitName: ProductionUnitName },
    // productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails,
  } = useSelector((state) => state?.productionDetails?.productionDetails);

  const { productionType, productionSubType } = productionDetails;

  const sbuId = useSelector((state) => state.login?.login?.sbuId);

  useEffect(() => {
    const unitCode =
      ProductionUnitName !== "SENSOR"
        ? ProductionUnitName?.split("-")[1]?.charAt(0)
        : ProductionUnitName?.split("-")[0]?.charAt(0);

    const subUnitType = productionSubType?.UnitName?.split("-");

    const subType = Array.isArray(subUnitType)
      ? subUnitType[subUnitType?.length - 1]
      : "";

    initializeValue(stateCode, unitCode, subType, activeProcessDetails, sbuId);
  }, []);

  const handleMainMenuClick = (menuKey) => {
    setAlertToggle(false);
    // dispatch(setActiveProcessDetails(menuKey));
    setSelectedMenu(menuKey);
  };
  useEffect(() => {
    if (!selectedMenu) return;
    const params = {
      processCode: selectedMenu,
    };
    async function getData() {
      const resp = await axios.post(getProcessDetails, params);

      const processId = resp.data.data[0].ProcessId;

      dispatch(
        setActiveProcessDetails({
          processId: processId,
          activeProcessCode: selectedMenu,
        })
      );
    }
    getData();
  }, [selectedMenu]);

  const handleNavItemClick = (view) => {
    setCurrentView(view);
    if (view === "laserMark") {
      navigate("/production");
    } else if (view === "flashProg") {
      navigate("/production");
    } else {
      // navigate("/pre-prod");
    }
  };
  const currentMenuData = getMenuOptions(
    productionType.UnitName,
    productionSubType?.UnitName || "",
    userRoles,
    isStqcUser
  );

  const subMenuData = currentMenuData[selectedMenu];
  const handleToggleAlert = () => {
    setSelectedMenu("");
    setAlertToggle((prev) => !prev);
  };

  return (
    <div className="w-full h-full  flex  overflow-hidden">
      <div className="w-[15%]  bg-gray-200 text-black text-[20px] font-bold flex flex-col justify-between items-center pb-4 h-[95%]">
        <ul className="flex flex-col space-y-4 p-4 w-full">
          {Object.keys(currentMenuData).map((menuKey, index) => (
            <li
              key={index}
              onClick={() => handleMainMenuClick(menuKey)}
              className={clsx(
                "cursor-pointer p-2",
                isHd && "text-sm",
                selectedMenu === menuKey
                  ? "bg-gray-500 text-white font-bold rounded"
                  : "bg-transparent hover:bg-gray-300 hover:scale-105"
              )}
            >
              {getMappedSideMenu(menuKey)}
            </li>
          ))}
        </ul>
      </div>
      <div className="content  overflow-y-hidden  max-h-[100%]">
        {selectedMenu === "LM" && <LaserMark stepperOptions={subMenuData} />}

        {selectedMenu === "FP" && <FlashProg stepperOptions={subMenuData} />}
        {selectedMenu === "SMT" && (
          <SurfaceMounting stepperOptions={subMenuData} />
        )}
        {selectedMenu === "INSP" && <Inspection stepperOptions={subMenuData} />}
        {selectedMenu === "PCBTS" && <Pcb stepperOptions={subMenuData} />}
        {selectedMenu === "MA" && (
          <MechanicalAssm stepperOptions={subMenuData} />
        )}
        {selectedMenu === "WS" && (
          <WaveSoldering stepperOptions={subMenuData} />
        )}
        {selectedMenu === "DSC" && <DigitalSign stepperOptions={subMenuData} />}
        {selectedMenu === "FT" && <FinalTesting stepperOptions={subMenuData} />}
        {selectedMenu === "FQA" && <FinalQA stepperOptions={subMenuData} />}
        {selectedMenu === "DISPATCH" && (
          <Dispatch stepperOptions={subMenuData} />
        )}

        {alertToggle && <AlertDetails />}
      </div>
    </div>
  );
}
export default Prod;
