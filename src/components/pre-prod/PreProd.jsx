import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import IGStores from "../IGStores/IGStores";
import "./PreProd.css";
import QAComponent from "../IGQA/QAComponent";
// import { useSelector } from "react-redux";
import PreprodSideBar from "./components/PreprodSideBar";
import QATestStatus from "../IGQA/QATestStatus";
import CreateIGStore from "../IGStores/components/CreateIGStore";
import TransferSmf from "../IGStores/TransferSmf";

function PreProd() {
  // const currentState = useSelector((state) => state);
  // console.log("currentState is ", currentState);
  const [currentView, setCurrentView] = useState(null);
  const navigate = useNavigate(); // Get the navigate function
  // State to control the expansion of the IGQA tree
  const [igqaExpanded, setIgqaExpanded] = useState(false);

  const handleIgqaToggle = () => {
    setIgqaExpanded(!igqaExpanded);
  };

  const handleNavItemClick = (view) => {
    setCurrentView(view);
    // if (view === "igstores") {
    //   navigate("/igstores");
    // } else if (view === "igqa") {
    //   navigate("/preprod");
    // } else if (view === "qa") {
    //   navigate("/preprod");
    // } else if (view === "qaqc") {
    //   navigate("/preprod");
    // } else {
    //   navigate("/preprod");
    // }
  };

  return (
    <div className="w-full h-full overflow-hidden flex">
      <div className="w-[15%] h-[95%]">
        <PreprodSideBar
          handleIgqaToggle={handleIgqaToggle}
          handleNavItemClick={handleNavItemClick}
          igqaExpanded={igqaExpanded}
          currentView={currentView}
          setIgqaExpanded={() => setIgqaExpanded((prev) => !prev)}
        />
      </div>
      <div className="flex-1 h-[95%] flex  justify-center">
        {/* {currentView === "igstores" && <IGStores />} */}
        {currentView === "create" && <CreateIGStore />}
        {currentView === "view" && <IGStores />}
        {currentView === "transfer" && <TransferSmf />}
        {/* {currentView === "igqa" && <QAComponent />} */}
        {/* Render the IGQA component */}
        {currentView === "qa" && <QAComponent />}
        {currentView === "qc" && <QATestStatus />}
        {/* {currentView === "qc" && <div>QAQC Content</div>} */}
        {/* {currentView === 'igqa' && (
          // Replace with your IGQA component
          <div>
            <h3>IGQA Content</h3>
            <p>This is the IGQA content</p>
          </div>
        )} */}
        {/* {currentView === null && <p>Select an option from the left navbar.</p>} */}
      </div>
    </div>
  );
}

export default PreProd;
