import React from "react";

const SubSidebar = ({ currSideBar, currentActiveItem }) => {
  const getCurrentSubMenu = (currSideBar, currentActiveItem) => {
    if (currSideBar === currentActiveItem) {
      return (
        <div className="ml-6">
          <ul className=" mt-2 flex flex-col space-y-2 text-black">
            <li
            //   onClick={() => handleNavItemClick("igstores")}
            //   className={currentView === "igstores" ? "active" : ""}
            >
              IG Stores
            </li>
            <li
            //   onClick={() => handleIgqaToggle("igqa")}
            //   className={currentView === "igqa" ? "active" : ""}
            >
              IGQA
            </li>
            {igqaExpanded && (
              <ul className="igqa-tree">
                <li>
                  <li
                    onClick={() => handleNavItemClick("igqa")}
                    className={currentView === "igqa" ? "active" : ""}
                  >
                    <span className="indent"></span>QA
                  </li>
                </li>
                <li>
                  <span className="indent"></span>QAQC
                </li>
              </ul>
            )}
          </ul>
        </div>
      );
    }
  };
  return <div>{getCurrentSubMenu(currSideBar, currentActiveItem)}</div>;
};

export default SubSidebar;
