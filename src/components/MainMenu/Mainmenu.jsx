import { useEffect, useState } from "react";
import "./MainMenu.css"; // General styles

import { Button, useMediaQuery, useTheme } from "@mui/material";
import axios from "axios";
import clsx from "clsx";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  addProductTypeDetails,
  setActiveProdDetails,
  setIsStqcUser,
} from "../../redux/reducers/Production_Details_Reducer";
import {
  get_pcb_names,
  get_unit_names,
  getProductionDetails,
  isStqcUser,
} from "../../utils/url";
import AppModal from "../common/AppModal";

const MainMenu = ({ onPageChange }) => {
  const theme = useTheme();
  const isHd = useMediaQuery("(max-width:1337px)");
  const isFhd = useMediaQuery("(max-width:1920px)");
  const navigate = useNavigate();
  // const location = useLocation();
  // const loginData = location.state;
  // const loginData = useSelector((state) => state.login);
  const isLoggedIn = useSelector((state) => state.login.isLoggedIn); // Accessing isLoggedIn
  const selectedModelId = useSelector((state) => state.login?.login?.modelId);
  const sbuId = useSelector((state) => state.login.sbuId);
  const sbuName = useSelector((state) => state.login?.login?.sbuName);
  const [unitType, setUnitType] = useState([]);
  const [subUnitType, setSubUnitType] = useState([]);
  const userStaffNo = useSelector((state) => state?.login?.StaffNo);
  const [unitSelection, setUnitSelection] = useState({});
  const [subUnitSelection, setSubUnitSelection] = useState({});
  const [showProductionOptions, setShowProductionOptions] = useState(false);
  const dispatch = useDispatch();
  const currUserRoles = useSelector((state) => state?.login?.user?.Roles);
  const [optionError, setOptionError] = useState(false);
  const stateId = useSelector((state) => state?.login?.login?.stateId);
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const prodYear = useSelector((state) => state.login?.login?.prodYear);
  // if (!currUserRoles) {
  //   return <div>Loading roles...</div>; // Or an appropriate loading indicator
  // }
  const userRole = currUserRoles
    ?.map((role) => role.split(" ").filter(Boolean))
    .flat();

  const isOperator = userRole?.includes("Operator");

  const handleUnitType = (unitType) => {
    if (!unitType) return;
    if (unitType === "UNIT-CU") {
      return "C";
    } else if (unitType === "UNIT-BU") {
      return "B";
    } else if (unitType === "UNIT-VVPT") {
      return "V";
    } else if (unitType === "SENSOR") {
      return "S";
    }
  };

  useEffect(() => {
    if (!unitSelection || !subUnitSelection) return;
    if (
      Object.keys(!unitSelection).length === 0 &&
      Object.keys(!subUnitSelection).length === 0
    )
      setOptionError(false);

    dispatch(
      addProductTypeDetails({
        productType: unitSelection,
        productSubType: subUnitSelection,
        unitType: handleUnitType(unitSelection?.UnitName),
      }),
    );
  }, [unitSelection, subUnitSelection]);

  useEffect(() => {
    if (unitType.length == 0) return;
    // if (!unitSelection) {
    setSubUnitType([]);
    setSubUnitSelection({});
    // return;
    // }

    async function getpcbData() {
      try {
        const resp = await axios.post(get_pcb_names, {
          unitId: unitSelection.UnitId,
          unitName: unitSelection.UnitName,
        });
        setSubUnitType(resp.data.data);
      } catch (error) {
        console.log(error);
      }
    }
    getpcbData();
  }, [unitSelection]);

  useEffect(() => {
    if (!showProductionOptions) return;
    async function getPcbUnits() {
      try {
        const resp = await axios.get(get_unit_names);
        setUnitType(resp.data.data);
      } catch (error) {
        console.log(error);
      }
    }
    setUnitType([]);
    setUnitSelection({});
    getPcbUnits();
  }, [showProductionOptions]);

  const handleProdOptionsClose = async (propagateToNextScreen) => {
    // if (!unitSelection.UnitId || !subUnitSelection.UnitId) {
    //   return;
    // }

    setShowProductionOptions(false);
    if (
      propagateToNextScreen &&
      unitSelection?.UnitName &&
      subUnitSelection?.UnitName
    ) {
      try {
        const payload = {
          unitModelMasterId: selectedModelId, //model id
          unitMasterId: subUnitSelection.UnitId, // pcb id
          stateId: stateId,
          sbuId,
          prodYear,
        };
        const prodResp = await axios.post(getProductionDetails, payload);
        const stqcPayload = {
          operatorId: Number(userStaffNo),
          sbuId,
        };
        const isStqc = await axios.post(isStqcUser, stqcPayload);
        const prodId = prodResp.data.data[0].id;
        dispatch(
          setActiveProdDetails({
            prodId: prodId,
            isStqcUser: isStqc?.data.valid,
          }),
        );
        dispatch(setIsStqcUser({ isStqcUser: isStqc?.data.valid }));
        navigate("/production", { state: sbuId });
        // const activeProdDetails = resp?.data?.Data.find((obj) => obj);
      } catch (error) {
        const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
        const newState = {
          message: {
            header: msgHeader,
            body: msg,
            buttonCode: msgType,
          },
        };
        setPopupMsg(newState);
        setModalOpen(true);
        // console.log(error);
      }
    }
  };

  if (!sbuId) {
    return <div>Unauthorized Access</div>; // Redirect back to login or display error
  }

  const [selectedMenuItem, setSelectedMenuItem] = useState(null);
  const [showTreeView, setShowTreeView] = useState(false);

  const handleMenuItemClick = (menuItem) => {
    setSelectedMenuItem(menuItem.label);
    // Basic navigation logic based on menu item
    switch (menuItem.label) {
      case "Pre-Production":
        navigate("/preprod", { state: sbuId }); // Pass login data to Pre-Prod page
        break;
      case "Production": {
        setShowProductionOptions(true);
        break;
      }
      case "Traceability":
        navigate("/traceability", { state: sbuId });
        break;
      case "Dashboard":
        navigate("/dashboard", { state: sbuId });
        break;
      default:
        console.log("Invalid menu item", menuItem.label);
    }
  };
  // const preprodSpecificRoles = ["IG, IGQA"];
  // const production = []
  const preProdRolesFromApi = currUserRoles.filter(
    (role) =>
      role.includes("IG") ||
      role.includes("IGQA") ||
      role.includes("IGQA Admin"),
  );
  const isPreProdEnabled =
    preProdRolesFromApi.length ||
    currUserRoles.some((role) => role.includes("Admin"));

  const isProductionEnabled =
    currUserRoles.length > preProdRolesFromApi.length ||
    currUserRoles.some((role) => role === "Admin");

  const menuItems = [
    { label: "Pre-Production", shouldEnabled: false },
    { label: "Production", shouldEnabled: false },
    { label: "Traceability", shouldEnabled: false },
    { label: "Dashboard", shouldEnabled: false },
  ].map(({ label, shouldEnabled }) => {
    if (label === "Pre-Production") {
      return { label, shouldEnabled: !!isPreProdEnabled };
    } else if (label === "Production") {
      return { label, shouldEnabled: !!isProductionEnabled };
    } else if (label === "Dashboard") {
      return { label, shouldEnabled: !!isProductionEnabled };
    } else {
      return { label, shouldEnabled: true };
    }
  });

  return (
    <div className="w-full h-full relative flex  justify-center items-center overflow-hidden">
      {/* <h3>Menu</h3> */}
      {/* <p>Staff No: {loginData.staffNo}</p>
      <p>Model ID: {loginData.modelId}</p> */}
      {/* <p>SBU ID: {sbuId}</p> */}
      {/* <p>State ID: {loginData.stateId}</p>
      <p>Prod Year: {loginData.prodYear}</p> */}

      {showProductionOptions && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30 z-10">
          <form className="w-96 shadow-xl flex flex-col h-48  bg-white rounded-xl p-6 space-y-4">
            <div className="flex flex-col">
              <div className="w-[100%] flex items-center space-x-2 mt-4">
                <div className="w-[50%]">
                  {/* <label htmlFor="unitType" className="w-full">
              Unit Type :
            </label> */}
                  <select
                    id="unitType"
                    className="border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-[#9bbfac]"
                    onChange={(e) => {
                      const unitId = e.target.value;
                      const unitTypePayload = unitType.find(
                        (obj) => obj.UnitId == unitId,
                      );
                      handleUnitType(unitTypePayload?.UnitName);
                      setUnitSelection(unitTypePayload);
                    }}
                  >
                    <option value="">--select unit--</option>
                    {unitType?.map((item, index) => (
                      <option
                        key={index}
                        value={item.UnitId}
                        className="capitalize"
                      >
                        {item.UnitName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-[50%] ">
                  <select
                    id="pcbType"
                    className="border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-[#9bbfac]"
                    onChange={(e) => {
                      const unitId = e.target.value;
                      const subUnitPayload = subUnitType.find(
                        (obj) => obj.UnitId == unitId,
                      );

                      setSubUnitSelection(subUnitPayload);
                    }}
                  >
                    <option value="" className="">
                      --select pcb--
                    </option>
                    {subUnitType?.map((obj, index) => (
                      <option key={index} value={obj.UnitId}>
                        {obj.UnitName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {optionError && (
                <p className="text-center text-red-700 text-md font-medium">
                  Select Both option
                </p>
              )}
            </div>

            <div className="w-[100%] flex justify-around mt-8">
              <button
                className="py-2 px-4 w-[8rem] bg-[#548554] hover:bg-[#3a593a]"
                // type="submit"
                onClick={(e) => {
                  if (unitSelection?.UnitName && subUnitSelection?.UnitName) {
                    e.preventDefault();
                    handleProdOptionsClose(true);
                    setOptionError(false);
                  } else {
                    e.preventDefault();
                    setOptionError(true);
                    // handleProdOptionsClose(false);
                  }
                }}
              >
                Submit
              </button>
              <button
                className="py-2 px-4 bg-red-700 w-[8rem] hover:bg-red-800 "
                type="reset"
                onClick={() => {
                  setOptionError(false);
                  handleProdOptionsClose(false);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <ul className="h-[95%] w-[30%] flex flex-nowrap flex-col space-y-20 bg-gray-200 items-start p-5 absolute right-0 top-0  text-xl font-bold ">
        {menuItems.map((item) => (
          <li
            key={item.label}
            // className={`menu-item w-[70%] rounded p-4  ${
            //   item === selectedMenuItem ? "active" : ""
            // }`}
            className={clsx(
              "rounded-xl w-[100%] flex justify-start items-start mt-5",
              item.shouldEnabled &&
                "hover:shadow-xl hover:scale-105 hover:duration-200 cursor-not-allowed",
            )}
          >
            <Button
              disabled={!item.shouldEnabled}
              variant="contained"
              sx={{
                color: "white",
                background: "#548554",
                fontSize: isHd ? "1.3rem" : "2rem",
                width: "100%",
                borderRadius: "0.7rem",
                "&:hover": {
                  backgroundColor: "#3a593a",
                  opacity: 1,
                },
              }}
              onClick={() => handleMenuItemClick(item)}
            >
              {item.label}
            </Button>
          </li>
        ))}
      </ul>
      <AppModal
        message={popupMsg}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};

export default MainMenu;

// {!isOperator && (
//         <div className="border-[1px] border-white rounded-2xl p-4 w-full h-[20%] flex flex-wrap space-x-2 text-nowrap overflow-hidden">
//           {/* <div>
//             <Button
//               variant="contained"
//               onClick={() => navigate("/userActions")}
//               sx={{
//                 background: "#548554",
//                 "&:hover": {
//                   backgroundColor: "#3a593a",
//                 },
//               }}
//             >
//               ADD / UPDATE USER
//             </Button>
//           </div> */}
//           {/* <div className="w-[40%]">
//             <Button
//               variant="contained"
//               disabled
//               onClick={() => navigate("/userManagement")}
//             >
//               User Management
//             </Button>
//           </div> */}
//           {/* <div>
//             <Button
//               variant="contained"
//               onClick={() => navigate("/ProductionStatistics")}
//             >
//               Production Statistics
//             </Button>
//           </div> */}
//         </div>
//       )}
