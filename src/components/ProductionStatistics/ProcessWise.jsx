import { useEffect, useState, useCallback } from "react";
import { Loader2 } from "lucide-react";
import SingleSelectDropdown from "./components/SingleSelectDropdown";
import ProcessWiseTable from "./components/ProcessWiseTable";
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
  getByProcess,
} from "../../utils/url";

const ProcessWise = () => {
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [selectedSBU, setSelectedSBU] = useState(null);
  const [tableData, setTableData] = useState({});
  const [showTable, setShowTable] = useState(false);
  const [showTime, setShowTime] = useState(null);
  const [nextUpdateTime, setNextUpdateTime] = useState(null);
  const [states, setStates] = useState([]);
  const [sbuOptions, setSbuOptions] = useState([]);
  const [selectedStates, setSelectedStates] = useState("");
  const [loading, setLoading] = useState(false);

  const prodYear = useSelector((state) => state?.login?.login?.prodYear);

  const unitOptions = ["CU", "BU", "VVPAT"];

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

  // Api call after change state
  useEffect(() => {
    setSelectedSBU(null);
    setSelectedUnit(null);
    setShowTable(false);
    setTableData({});
    setShowTime(null);
    setNextUpdateTime(null);

    if (!selectedStates) return;

    const fetchSbuData = async () => {
      try {
        const response = await axios.get(get_sbu_details_url);

        if (response.data.Status === "OK") {
          setSbuOptions(response.data.data.map((item) => item.SbuName));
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
    fetchSbuData();
  }, [selectedStates]);

  // Get Process Wise data
  const getByProcessWise = useCallback(async () => {
    if (!selectedUnit || !selectedSBU) return;

    setLoading(true);

    const timee = await getDatabaseServerTime();
    const nextupdatingtime = calculateNext15Minutes(timee);
    setShowTime(timee);
    setNextUpdateTime(nextupdatingtime);

    const payload = {
      unitName: `UNIT-${selectedUnit}`,
      sbuName: selectedSBU,
      prodYear: String(prodYear),
      stateCode: selectedStates,
    };

    const { data } = await axios.post(getByProcess, payload);

    if (data.Status === "OK") {
      setTableData(reformatData(data?.data));
      setShowTable(true);
    } else {
      setShowTable(false);
      modal.show({
        header: "Error",
        msg: "Error While Fetching Process Wise Details",
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
    }

    setLoading(false);
  }, [selectedUnit, selectedSBU, selectedStates, prodYear]);

  // Api Call for get Process wise Data
  useEffect(() => {
    if (!selectedUnit || !selectedSBU) return;
    getByProcessWise();
  }, [selectedUnit, selectedSBU, getByProcessWise]);

  // AUTO CALL EACH 15 MIN
  useEffect(() => {
    if (!selectedUnit || !selectedSBU) return;

    const intervalId = setInterval(() => {
      if (selectedUnit && selectedSBU) {
        getByProcessWise();
      }
    }, 15 * 60 * 1000);

    // Cleanup function to clear the interval when the component unmounts or dependencies change
    return () => {
      clearInterval(intervalId);
    };
  }, [selectedUnit, selectedSBU, getByProcessWise]);

  const handleUnitDropdownChange = (selectedOption) => {
    setSelectedUnit(selectedOption);
    setShowTable(false);
    setTableData({});
  };

  const handleSBUDropdownChange = (selectedOption) => {
    setSelectedSBU(selectedOption);
    setSelectedUnit(null);
    setShowTable(false);
    setTableData({});
    setShowTime(null);
    setNextUpdateTime(null);
  };

  // Refresh handler
  const handleRefresh = useCallback(() => {
    if (selectedUnit && selectedSBU) {
      getByProcessWise();
    }
  }, [selectedUnit, selectedSBU, getByProcessWise]);

  // Excel Data
  const flattenedData = [];
  const excelData = Object.entries(tableData).map(([unit, values]) => {
    const rows = [];
    values?.map((obj) => {
      const row = {
        UNIT: unit,
        PROCESS: obj.process,
        "INWARD-TODAY": obj.Inward_Today,
        "INWARD-CUMULATIVE": obj.Inward_Cumulative,
        "OUTWARD-TODAY": obj.Outward_Today,
        "OUTWARD-CUMULATIVE": obj.Outward_Cumulative,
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

  return (
    <div className="bg-[#f7fffb] h-full justify-start p-5">
      <div className="flex justify-between">
        <p className="text-2xl font-bold mt-3 flex items-center justify-center ml-5">
          PROCESS WISE DATA
        </p>
        <div className="flex justify-end items-start">
          <div className="bg-white p-3 px-10 my-3 border shadow rounded-lg flex gap-10 justify-between items-center">
            <div className="flex justify-center items-center">
              <SingleSelectDropdown
                label="Select State"
                options={states}
                selectedOption={selectedStates}
                setSelectedOption={(option) => setSelectedStates(option)}
              />
            </div>
            <div className="flex gap-2 justify-start items-center w-[50%]">
              <SingleSelectDropdown
                label="Select SBU"
                options={sbuOptions}
                selectedOption={selectedSBU}
                setSelectedOption={handleSBUDropdownChange}
                disabled={selectedStates ? false : true}
              />
            </div>
            <div className="flex gap-2 justify-center items-center w-[50%]">
              <SingleSelectDropdown
                disabled={!selectedSBU}
                options={unitOptions}
                selectedOption={selectedUnit}
                setSelectedOption={handleUnitDropdownChange}
                label="Select Unit Type"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="w-full bg-white p-5 m-1 border shadow rounded-lg gap-5 justify-start items-center overflow-x-auto mt-5 overflow-hidden">
        {!selectedStates || !selectedSBU || !selectedUnit ? (
          <p className="text-center w-full font-medium mt-3 text-md text-red-500 ">
            Please select State, SBU, and Unit Type to view data
          </p>
        ) : loading ? (
          <div className="flex flex-col items-center justify-center p-8 gap-3">
            <Loader2
              size={45}
              className="animate-spin text-green-700"
              strokeWidth={2.5}
            />
            <p className="text-green-800 font-medium text-lg">
              Loading Data...
            </p>
          </div>
        ) : !showTable ? (
          <p className="text-center w-full font-medium mt-3 text-md text-gray-500">
            No data available for the selected criteria
          </p>
        ) : (
          <div>
            <div className="flex justify-between mb-2">
              <p className="text-lg font-semibold">{`PROCESS DATA FOR ${selectedUnit} UNIT`}</p>
              <InfoBar
                updatedTime={showTime}
                nextUpdateTime={nextUpdateTime}
                onRefresh={handleRefresh}
                showDownload={true}
                onDownload={() =>
                  handleDownloadExcel(flattenedData, "Process Wise Data")
                }
              />
            </div>

            {showTable && <ProcessWiseTable data={tableData} />}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProcessWise;
