import clsx from "clsx";
import React from "react";

const PreprodSideBar = ({ handleNavItemClick, currentView }) => {
  return (
    <div className="bg-gray-300 p-6 h-full w-[100%]">
      <ul className="flex flex-col space-y-4">
        <li
          onClick={() => {
            handleNavItemClick("igstores");
          }}
          className={clsx(
            "cursor-pointer",
            currentView === "igstores"
              ? "bg-gray-500 text-white p-2 text-2xl font-bold rounded"
              : "bg-transparent",
            "text-2xl font-bold"
          )}
        >
          IG STORES
        </li>
        {(currentView === "igstores" ||
          currentView === "create" ||
          currentView === "view" ||
          currentView === "transfer") && (
          <ul className="flex flex-col space-y-4">
            <li
              onClick={() => handleNavItemClick("create")} // Corrected click handler
              className={clsx(
                "cursor-pointer",
                currentView === "create"
                  ? "bg-gray-500 text-white p-2 text-2xl font-bold rounded"
                  : "bg-transparent text-2xl font-bold"
              )}
            >
              <span className="indent"></span>Create
            </li>
            <li
              onClick={() => handleNavItemClick("transfer")} // Corrected click handler
              className={clsx(
                "cursor-pointer",
                currentView === "transfer"
                  ? "bg-gray-500 text-white p-2 text-2xl font-bold rounded"
                  : "bg-transparent text-2xl font-bold"
              )}
            >
              <span className="indent"></span>Transfer
            </li>
            <li
              onClick={() => {
                handleNavItemClick("view");
              }} // Corrected click handler
              className={clsx(
                "cursor-pointer",
                currentView === "view"
                  ? "bg-gray-500 text-white p-2 text-2xl font-bold rounded"
                  : "bg-transparent text-2xl font-bold"
              )}
            >
              <span className="indent"></span>View
            </li>
          </ul>
        )}
        <li
          onClick={() => {
            handleNavItemClick("igqa");
          }}
          className={clsx(
            "cursor-pointer",
            currentView === "igqa"
              ? "bg-gray-500 text-white p-2 text-2xl font-bold rounded"
              : "bg-transparent text-2xl font-bold"
          )}
        >
          IGQA
        </li>
        {(currentView === "igqa" ||
          currentView === "qa" ||
          currentView === "igqateststatus" ||
          currentView === "qc") && (
          <ul className="flex flex-col space-y-4">
            <li
              onClick={() => handleNavItemClick("qa")} // Corrected click handler
              className={clsx(
                "cursor-pointer",
                currentView === "qa"
                  ? "bg-gray-500 text-white p-2 text-2xl font-bold rounded"
                  : "bg-transparent text-2xl font-bold"
              )}
            >
              <span className="indent"></span>QA
            </li>
            <li
              onClick={() => handleNavItemClick("qc")} // Corrected click handler
              className={clsx(
                "cursor-pointer",
                currentView === "qc"
                  ? "bg-gray-500 text-white p-2 text-2xl font-bold rounded"
                  : "bg-transparent text-2xl font-bold"
              )}
            >
              <span className="indent"></span>IGQC
            </li>
            {/* <li
              onClick={() => {
                handleNavItemClick("igqateststatus");
              }}
              className={clsx(
                "cursor-pointer",
                currentView === "igqateststatus"
                  ? "bg-gray-500 text-white p-2 text-2xl font-bold rounded"
                  : "bg-transparent text-2xl font-bold"
              )}
            >
              <span className="indent"></span>
            </li> */}
          </ul>
        )}
      </ul>
    </div>
  );
};

export default PreprodSideBar;
