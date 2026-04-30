import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setCurrentView } from "../../redux/reducers/Current_State_Reducer";
import SubSidebar from "../common/SubSidebar";
import clsx from "clsx";

const SideBar = () => {
  const menuItems = ["Pre-Prod", "Production", "Tracability", "Dashboard"];
  const currentView = useSelector((state) => state?.currentState?.currentView);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  // const location = useLocation();
  // const loginData = location.state;
  // const loginData = useSelector((state) => state.login);
  const isLoggedIn = useSelector((state) => state.login.isLoggedIn); // Accessing isLoggedIn
  const sbuId = useSelector((state) => state.login.sbuId);
  console.log("redux :" + sbuId);

  // Check if loginData exists before accessing its properties
  if (!sbuId) {
    return <div>Unauthorized Access</div>; // Redirect back to login or display error
  }

  const [selectedMenuItem, setSelectedMenuItem] = useState(null);
  const [showTreeView, setShowTreeView] = useState(false);
  const handleMenuItemClick = (menuItem) => {
    setSelectedMenuItem(menuItem);
    // Basic navigation logic based on menu item
    switch (menuItem) {
      case "Pre-Prod":
        dispatch(setCurrentView("Pre-Prod"));
        navigate("/preprod", { state: sbuId }); // Pass login data to Pre-Prod page
        break;
      case "Production":
        dispatch(setCurrentView("Production"));
        navigate("/production", { state: sbuId });
        break;
      case "Tracability":
        dispatch(setCurrentView("Tracability"));
        navigate("/tracability", { state: sbuId });
        break;
      case "Dashboard":
        dispatch(setCurrentView("Dashboard"));
        navigate("/dashboard", { state: sbuId });
        break;
      default:
        console.log("Invalid menu item");
    }
  };
  return (
    <div className="bg-[#f0f0f0] h-[calc(100vh-62px)]">
      {/* <h3>Menu</h3> */}
      {/* <p>Staff No: {loginData.staffNo}</p>
  <p>Model ID: {loginData.modelId}</p> */}
      {/* <p>SBU ID: {sbuId}</p> */}
      {/* <p>State ID: {loginData.stateId}</p>
  <p>Prod Year: {loginData.prodYear}</p> */}
      <ul className="menu-list">
        {menuItems.map((item) => (
          <li
            key={item}
            onClick={() => handleMenuItemClick(item)}
            className={clsx(
              "ml-6 p-2 cursor-pointer",
              currentView === item && "text-cyan-800"
            )}
          >
            {item}
            {<SubSidebar currSideBar={currentView} currentActiveItem={item} />}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SideBar;
