import { TextField, Tooltip } from "@mui/material";
import React, { useEffect, useState } from "react";
import { CloudDownloadIcon, Loader2, RefreshCcw } from "lucide-react";
import DayWiseTable from "./components/DayWiseTable";
import SingleSelectDropdown from "./components/SingleSelectDropdown";
import axios from "axios";
import handleDownloadExcel from "./components/HandleDownloadExcel";
import { useSelector } from "react-redux";
import { reformatData } from "./components/SortingFunction";
import GetButtons from "../common/ModalButtons";
import getDatabaseServerTime from "../common/GetServerTimeDataBaseFormate";
import { calculateNext15Minutes } from "./components/GetNextUpdateDateTime";
import InfoBar from "./components/InfoBar";
import {
  get_sbu_details_url,
  get_state_details_url,
  getByDate,
} from "../../utils/url";

const unitOptions = ["CU", "BU", "VVPAT"];

const today = new Date();
const year = today.getFullYear();
const month = String(today.getMonth() + 1).padStart(2, "0");
const day = String(today.getDate()).padStart(2, "0");
const formattedDate = `${year}-${month}-${day}`;

const DayWiseData = () => {
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [selectedProcess, setSelectedProcess] = useState(null);
  const [selectedDate, setSelectedDate] = useState(formattedDate);
  const [disableSBU, setDisableSBU] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [tableData, setTableData] = useState({});
  const [showTime, setShowTime] = useState(null);
  const [nextUpdateTime, setNextUpdateTime] = useState(null);
  const [states, setStates] = useState([]);
  const [selectedStates, setSelectedStates] = useState("");
  const [sbuOptions, setSbuOptions] = useState([]);

  const prodYear = useSelector((state) => state?.login?.login?.prodYear);

  // GET STATE
  useEffect(() => {
    const getStateDetails = async () => {
      try {
        const response = await axios.get(get_state_details_url);

        if (response.data.Status === "OK") {
          setStates(response.data.data.map((item) => item.StateCode));
        }
      } catch (error) {
        modal.show({
          header: "Error While Fetching State Details",
          msg: error,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      }
    };
    getStateDetails();
  }, []);

  // Reset when state change
  useEffect(() => {
    if (!selectedStates) return;
    setSelectedUnit(null);
    setSelectedProcess(null);
    setShowTable(false);
    setTableData({});
    setShowTime(null);
    setNextUpdateTime(null);
  }, [selectedStates]);

  // Reset all when unit change
  useEffect(() => {
    if (selectedUnit) {
      setDisableSBU(false);
    } else {
      setDisableSBU(true);
      setSelectedProcess(null);
    }
  }, [selectedUnit]);

  //  Get sbu details - Commented out original API call
  useEffect(() => {
    if (!selectedStates || !selectedUnit) return;
    const fetchSbuData = async () => {
      try {
        const response = await axios.get(get_sbu_details_url);

        if (response.data.Status === "OK") {
          setSbuOptions(response.data.data.map((item) => item.SbuName));
        }
      } catch (error) {
        modal.show({
          header: "Error While Fetching SBU Details",
          msg: error,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      }
    };
    fetchSbuData();
  }, [selectedUnit, selectedStates]);

  // Get Day Wise data - Commented out original API call
  async function getByDateWise() {
    const timee = await getDatabaseServerTime();

    const nextupdatingtime = calculateNext15Minutes(timee);
    setShowTime(timee);
    setNextUpdateTime(nextupdatingtime);

    const newPayload = {
      unitName: `UNIT-${selectedUnit}`,
      sbuName: selectedProcess,
      date: selectedDate,
      prodYear: String(prodYear),
      stateCode: selectedStates,
    };

    const { data } = await axios.post(getByDate, newPayload);

    if (data.Status === "OK") {
      setTableData(reformatData(data?.data));
      setShowTable(true);
      setLoading(false);
    } else {
      setShowTable(false);
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!selectedProcess) return;
    setLoading(true);
    getByDateWise();
  }, [selectedProcess, selectedDate]);

  // AUTO CALL EACH 15 MIN
  useEffect(() => {
    if (!selectedProcess) return;

    const intervalId = setInterval(() => {
      getByDateWise();
    }, 15 * 60 * 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, [selectedProcess, selectedDate]);

  const handleUnitDropdownChange = (selectedOption) => {
    setSelectedUnit(selectedOption);
    setSelectedProcess(null);
    setSelectedDate(formattedDate);
    setShowTable(false);
    setTableData({});
    setShowTime(null);
    setNextUpdateTime(null);
  };

  const handleSBUDropdownChange = (selectedOption) => {
    setSelectedProcess(selectedOption);
    setSelectedDate(formattedDate);
    setShowTable(false);
    setTableData({});
  };

  const handleDateChange = (e) => {
    const dateValue = e.target.value;
    setSelectedDate(dateValue);
    setLoading(true);
  };

  // Refresh handler
  const handleRefresh = () => {
    if (selectedProcess) {
      setLoading(true);
      getByDateWise();
    }
  };

  // Excel Data
  const headers = ["Unit", "Process", "Inward Count", "Outward Count"];

  // code for excel
  const flattenedData = [];
  const excelData = Object.entries(tableData).map(([unit, values]) => {
    const rows = [];
    values?.map((obj) => {
      const row = {
        UNIT: unit,
        PROCESS: obj.process,
        "Inward Count": obj.InwordCount,
        "Outward Count": obj.OutwordCount,
      };
      rows.push(row);
    });

    return rows;
  });

  excelData.forEach((array) => {
    array.forEach((item) => {
      const row = { ...item };
      flattenedData.push(row);
    });
  });

  const hyperLinkPayload = {
    prodYear,
    selectedUnit,
    selectedDate,
    selectedStates,
    selectSBU: selectedProcess,
  };

  return (
    <div className="bg-[#f7fffb] h-full flex flex-col justify-start py-2 px-5">
      <div className="flex justify-between mt-1">
        <p className="text-2xl font-bold flex items-center justify-center ml-2">
          DAY WISE DATA
        </p>

        <div className="flex justify-end items-start">
          <div className="bg-white p-3 px-10 my-3 border shadow rounded-lg flex gap-10 justify-between items-center w-full">
            <div className="flex justify-center items-center">
              <SingleSelectDropdown
                label="Select State"
                options={states}
                selectedOption={selectedStates}
                setSelectedOption={(option) => setSelectedStates(option)}
              />
            </div>

            <div className="flex gap-2 justify-center items-center">
              <SingleSelectDropdown
                options={unitOptions}
                selectedOption={selectedUnit}
                setSelectedOption={handleUnitDropdownChange}
                label="Select Unit Type"
                disabled={selectedStates ? false : true}
              />
            </div>

            <div className="flex gap-2 justify-start items-center">
              <SingleSelectDropdown
                label="Select SBU"
                options={sbuOptions}
                selectedOption={selectedProcess}
                setSelectedOption={handleSBUDropdownChange}
                disabled={disableSBU}
              />
            </div>

            <div className="flex gap-2 justify-start items-center">
              <TextField
                id="date-picker"
                type="date"
                variant="outlined"
                value={selectedDate}
                onChange={handleDateChange}
                size="small"
                sx={{ width: 250 }}
                disabled={!selectedProcess}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Default Message when no selection */}
      {!selectedUnit || !selectedProcess ? (
        <div className="bg-white rounded-lg shadow-lg p-8 mt-3 text-center text-red-500 font-medium">
          Please select State, Unit Type, and SBU to view data
        </div>
      ) : loading ? (
        /* Loading State */
        <div className="bg-white rounded-lg shadow-lg p-8 mt-3 flex flex-col items-center justify-center gap-3">
          <Loader2
            size={45}
            className="animate-spin text-green-700"
            strokeWidth={2.5}
          />
          <p className="text-green-800 font-medium text-lg">Loading Data...</p>
        </div>
      ) : showTable ? (
        /* Table with InfoBar */
        <div className="bg-white py-3 px-8 mt-2 mb-2 border shadow rounded-lg flex flex-col justify-start items-center w-full overflow-hidden max-h-[80vh]">
          <div className="flex justify-between w-full ">
            <p className="text-lg font-bold">
              DAY WISE DATA FOR {selectedUnit}
            </p>

            {/* InfoBar Component */}
            <InfoBar
              updatedTime={showTime}
              nextUpdateTime={nextUpdateTime}
              onRefresh={handleRefresh}
              showDownload={true}
              onDownload={() =>
                handleDownloadExcel(flattenedData, "Day Wise Data")
              }
            />
          </div>

          <DayWiseTable
            headers={headers}
            data={tableData}
            headerColor="#1b5e20"
            headerTextColor="#fff"
            borderRadius="12px"
            hideScroll={true}
            zebra={false}
            firstColumnBold={true}
            hyperlinkpayload={hyperLinkPayload}
          />
        </div>
      ) : (
        /* No Data Available */
        <div className="bg-white rounded-lg shadow-lg p-8 mt-3 text-center text-gray-500">
          No data available for the selected criteria
        </div>
      )}
    </div>
  );
};

export default DayWiseData;
