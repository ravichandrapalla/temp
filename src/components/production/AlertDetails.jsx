import {
  Button,
  Card,
  Grid,
  styled,
  TextField,
  // useMediaQuery,
} from "@mui/material";
import React, { useState } from "react";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import {
  Columns3CogIcon,
  DownloadCloud,
  ListFilter,
  SearchIcon,
} from "lucide-react";

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateAreas: `
      "topLeft topCenter topRight lastTop"
      "bottomLeft bottomCenter bottomRight lastBottom"
    `,
  gridTemplateColumns: "1fr 1fr 1fr 1fr",
  // gridTemplateRows: "1fr 1fr",
  columnGap: "25px",
  rowGap: "35px",
});
const tabsArray = ["PENDING", "CLEARED"];
const AlertDetails = () => {
  // const isHd = useMediaQuery("(max-width:1337px)");
  // const [activeTable, setActiveTable] = useState("pending");
  const [value, setValue] = useState(0);

  // const handleTableChange = (tableName) => {
  //   setActiveTable(tableName);
  // };
  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <Card
      variant="outlined"
      className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780]"
      style={{
        // marginTop: "4rem",
        padding: "35px",
        width: "100%",
        position: "relative",
        border: "1px solid #367f5780",
        borderRadius: "8px",
        overflow: "visible",
      }}
    >
      {/* <div className="flex justify-center flex-col items-center mt-[-2rem]"> */}
      <div className="flex justify-center flex-col items-center">
        {/* <div className="w-[70%] bg-white p-6 border shadow-lg rounded-lg gap-5 justify-start items-center overflow-hidden"> */}
        <div className="w-full bg-white p-6 border shadow-lg rounded-lg gap-5 justify-start items-center overflow-hidden">
          {/* <div className="max-h-[60vh] overflow-y-auto"> */}
          <div className="">
            <div>
              <div>
                <h2 className="text-xl font-medium p-2">Alert Summary</h2>
              </div>
              <table className="bg-white boder-collapse w-full ">
                <thead className="uppercase sticky top-0 bg-[#367f5780]">
                  <tr className="">
                    <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                      TOTAL ALERTS
                    </th>
                    <th className="px-10 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                      CLEARED
                    </th>
                    <th className="px-10 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                      PENDING
                    </th>
                  </tr>
                </thead>
                <tbody className="border border-gray-800 z-1">
                  <tr>
                    <td className="px-6 py-2 text-black-600 border text-2xl font-semibold border-gray-800 text-center">
                      4
                    </td>
                    <td className="px-6 py-2 text-black-600 border text-2xl font-semibold border-gray-800 text-center">
                      4
                    </td>
                    <td className="px-6 py-2 text-black-600 border text-2xl font-semibold border-gray-800 text-center">
                      0
                    </td>
                  </tr>
                  {/* <tr className="hover:bg-gray-200 transition-colors duration-200">
                    <td className="px-6 py-2 text-black-600 border font-semibold border-gray-800 text-center"></td>
                    <td className="px-10 py-2 text-black-600 border font-semibold border-gray-800 text-center"></td>
                    <td className="px-10 py-2 text-black-600 border border-gray-800 text-center"></td>
                  </tr> */}
                  {/* <tr>
                    <td colSpan="3" className="text-center p-2 font-medium">
                      No data found..!
                    </td>
                  </tr> */}
                </tbody>
              </table>
            </div>
          </div>
          <Tabs
            value={value}
            onChange={handleChange}
            sx={{
              display: "flex",
              height: "100%",
              overflow: "hidden",
              marginTop: "1rem",
            }}
          >
            {tabsArray.map((t) => (
              <Tab
                label={t}
                key={t}
                sx={{
                  width: "10%",
                  "&:hover": {
                    backgroundColor: "transparent",
                  },
                  // backgroundColor: value === index ? "#d1d5db" : "white",
                }}
              />
            ))}
          </Tabs>
          <hr />
          {value === 0 && (
            <div className="mt-4">
              <div className="shadow overflow-x-auto">
                {" "}
                {/* For horizontal scrolling if needed */}
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-medium p-2">Pending Alerts</h2>
                  <div className="p-2 flex space-x-5">
                    <SearchIcon />
                    <DownloadCloud />
                    <Columns3CogIcon />
                    <ListFilter />
                  </div>
                </div>
                <table className="min-w-full table-auto">
                  <thead className="uppercase sticky top-0 bg-[#367f5780]">
                    <tr>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        PART NO
                      </th>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        FACILITY NAME
                      </th>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        TYPE
                      </th>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        ALERT CODE
                      </th>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        ALERT DESCRIPTION
                      </th>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        SBU
                      </th>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        CLEAR
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-6 py-4"></td>
                      <td className="px-6 py-4"></td>
                      <td className="px-6 py-4"></td>
                      <td className="px-6 py-4"></td>
                      <td className="px-6 py-4"></td>
                      <td className="px-6 py-4"></td>
                      <td className="px-6 py-4"></td>
                    </tr>
                    <tr>
                      <td
                        colSpan="7"
                        className="text-center p-2 font-medium uppercase"
                      >
                        No data found..!
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {value === 1 && (
            <div className="mt-4">
              <div className="shadow overflow-x-auto">
                {" "}
                {/* For horizontal scrolling if needed */}
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-medium p-2">Cleared Alerts</h2>
                  <div className="p-2 flex space-x-5">
                    <SearchIcon />
                    <DownloadCloud />
                    <Columns3CogIcon />
                    <ListFilter />
                  </div>
                </div>
                <table className="min-w-full table-auto">
                  <thead className="uppercase sticky top-0 bg-[#367f5780]">
                    <tr>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        PART NO
                      </th>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        FACILITY NAME
                      </th>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        TYPE
                      </th>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        ALERT CODE
                      </th>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        ALERT REASON
                      </th>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        REMARKS
                      </th>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        STATUS
                      </th>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        USER
                      </th>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        DATE
                      </th>
                      <th className="px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                        SBU
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-6 py-4"></td>
                      <td className="px-6 py-4"></td>
                      <td className="px-6 py-4"></td>
                      <td className="px-6 py-4"></td>
                      <td className="px-6 py-4"></td>
                      <td className="px-6 py-4"></td>
                      <td className="px-6 py-4"></td>
                      <td className="px-6 py-4"></td>
                      <td className="px-6 py-4"></td>
                      <td className="px-6 py-4"></td>
                    </tr>
                    <tr>
                      <td
                        colSpan="10"
                        className="text-center p-2 font-medium uppercase"
                      >
                        No data found..!
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {/* <div className="flex space-x-4 mt-4">
            <button
              onClick={() => handleTableChange("pending")}
              className={`px-4 py-2 bg-white text-black hover:bg-white ${
                activeTable === "pending" ? "text-[#367f5780]" : ""
              }`}
            >
              PENDING
            </button>
            <button
              onClick={() => handleTableChange("cleared")}
              className={`px-4 py-2 bg-white text-black hover:bg-white ${
                activeTable === "cleared" ? "text-[#367f5780]" : ""
              }`}
            >
              CLEARED
            </button>
          </div> */}
          {/* <div className="flex mt-3 justify-between">
              <button
                onClick={() => gotoPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`transition-all bg-[#367f5780] p-2 rounded-full  ${
                  currentPage === 1
                    ? "cursor-not-allowed hover:bg-[#367f5780]"
                    : "cursor-pointer hover:bg-[#4e7e65]"
                } `}
              >
                <ArrowLeftCircleIcon />
              </button>
              <span className="font-medium">
                Page {currentPage} of {totalPage}
              </span>
              <button
                onClick={() => gotoPage(currentPage + 1)}
                disabled={currentPage === totalPage}
                className={`transition-all bg-[#367f5780] p-2 rounded-full  ${
                  currentPage === totalPage
                    ? "cursor-not-allowed hover:bg-[#367f5780]"
                    : "cursor-pointer hover:bg-[#4e7e65]"
                } `}
              >
                <ArrowRightCircleIcon />
              </button>
            </div> */}
        </div>
      </div>
    </Card>
  );
};

export default AlertDetails;
