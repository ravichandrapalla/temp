import { useEffect, useState, useCallback, useMemo } from "react";
import { Loader2 } from "lucide-react";
import { useSelector } from "react-redux";
import SingleSelectDropdown from "./components/SingleSelectDropdown";
import { reformatData } from "./components/SortingFunction";
import GetButtons from "../common/ModalButtons";
import getDatabaseServerTime from "../common/GetServerTimeDataBaseFormate";

import InfoBar from "./components/InfoBar";
import CustomTanStackReactTable from "../common/TanStackTable";
import axios from "axios";
import {
  get_state_details_url,
  getAllProcessDetails,
  getByWeek,
} from "../../utils/url";

const WeeklyData = () => {
  // State
  const [stateOptions, setStateOptions] = useState([]);
  const [selectedStates, setSelectedStates] = useState("");
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [allProcessOptions, setAllProcessOptions] = useState([]);
  const [processNameOptions, setProcessNameOptions] = useState([]);
  const [selectedProcess, setSelectedProcess] = useState(null);
  const [disableProcessOption, setDisableProcessOption] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [updatedTime, setUpdatedTime] = useState(null);

  const sbuName = useSelector((state) => state.login?.login?.sbuName);
  const prodYear = useSelector((state) => state?.login?.login?.prodYear);

  const unitOptions = useMemo(() => ["CU", "BU", "VVPAT"], []);

  // Get State details
  useEffect(() => {
    const getStateDetails = async () => {
      try {
        const response = await axios.get(get_state_details_url);

        if (response.data.Status === "OK") {
          setStateOptions(response.data.data.map((item) => item.StateCode));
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

  // Get process details
  useEffect(() => {
    async function getProcess() {
      if (selectedUnit) {
        setDisableProcessOption(false);
      } else {
        setDisableProcessOption(true);
        setSelectedProcess(null);
        return;
      }
      try {
        const { data } = await axios.get(getAllProcessDetails);

        const processNames = data.data.map((item) => item.ProcessName);
        setProcessNameOptions(processNames);
        setAllProcessOptions(data.data);
      } catch (error) {
        modal.show({
          header: "Error While Fetching Process Details",
          msg: error,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      }
    }

    getProcess();
  }, [selectedUnit]);

  // Reset when state change
  useEffect(() => {
    if (!selectedStates) return;
    setSelectedUnit(null);
    setSelectedProcess(null);
    setShowTable(false);
    setTableData([]);
    setUpdatedTime(null);
  }, [selectedStates]);

  // Prepare data for CustomTable
  const prepareTableData = (reformattedData) => {
    if (!reformattedData || Object.keys(reformattedData).length === 0)
      return [];

    const flattenedData = [];
    Object.entries(reformattedData).forEach(([unit, unitDataArray]) => {
      unitDataArray.forEach((unitData) => {
        const row = {
          unit: unit,
          process: unitData.process,
          ...unitData,
        };
        flattenedData.push(row);
      });
    });
    return flattenedData;
  };

  const handleUnitDropdownChange = useCallback((selectedOption) => {
    setSelectedUnit(selectedOption);
    setSelectedProcess(null);
    setShowTable(false);
    setTableData([]);
    setUpdatedTime(null);
  }, []);

  const handleProcessDropdownChange = useCallback(
    (selectedOption) => {
      setLoading(true);
      setSelectedProcess(selectedOption);

      async function getByWeekWise() {
        const processCode = allProcessOptions.filter(
          (item) => item.ProcessName === selectedOption
        )[0]?.ProcessCode;

        const timee = await getDatabaseServerTime();

        setUpdatedTime(timee);

        const payload = {
          processCode: processCode,
          unitName: `UNIT-${selectedUnit}`,
          sbuName: sbuName,
          prodYear: String(prodYear),
          stateCode: selectedStates,
        };

        const { data } = await axios.post(getByWeek, payload);

        if (data.Status === "OK") {
          const reformattedData = reformatData(data?.data);
          const flattenedData = prepareTableData(reformattedData);
          setTableData(flattenedData);
          setShowTable(true);
          setLoading(false);
        } else {
          setShowTable(false);
          setLoading(false);
          modal.show({
            header: "Error",
            msg: "Error While Fetching Weekly Data",
            status: "error",
            footer: <GetButtons btnCode={0} />,
          });
        }
      }
      getByWeekWise();
    },
    [selectedUnit, allProcessOptions, sbuName, prodYear, selectedStates]
  );

  // Define columns for CustomTable
  const getTableColumns = useCallback(() => {
    if (!tableData || tableData.length === 0) return [];

    const createColumn = (accessorKey, headerText, width = 150) => ({
      accessorKey,
      header: headerText,
      width: width,
      cell: (info) => (
        <div
          className={
            accessorKey === "unit" || accessorKey === "process"
              ? "font-bold py-2"
              : "font-semibold py-2"
          }
        >
          {info.getValue()}
        </div>
      ),
    });

    const baseColumns = [
      createColumn("unit", "Unit", 200),
      createColumn("process", "Process", 150),
    ];

    // Get date columns from first row
    const sampleRow = tableData[0];
    const dateColumns = Object.keys(sampleRow)
      .filter(
        (key) =>
          key !== "unit" && key !== "process" && key !== "weekOutwardCount"
      )
      .map((date) => createColumn(date, date, 100));

    const weekOutwardColumn = createColumn(
      "weekOutwardCount",
      "Week Outward Count",
      150
    );

    return [...baseColumns, ...dateColumns, weekOutwardColumn];
  }, [tableData]);

  const tableColumns = useMemo(() => getTableColumns(), [getTableColumns]);

  // Refresh handler for InfoBar
  const handleRefresh = useCallback(() => {
    if (selectedUnit && selectedProcess && selectedStates) {
      handleProcessDropdownChange(selectedProcess);
    }
  }, [
    selectedUnit,
    selectedProcess,
    selectedStates,
    handleProcessDropdownChange,
  ]);

  return (
    <div className="bg-[#f7fffb] h-full flex flex-col justify-start p-5">
      {/* Page Header with Selection */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-800">WEEKLY DATA</h1>
        <div className="flex gap-4">
          <div className="bg-white p-3 px-10 my-3 shadow rounded-lg flex gap-10 justify-between items-center">
            <SingleSelectDropdown
              label="Select State"
              options={stateOptions}
              selectedOption={selectedStates}
              setSelectedOption={(option) => setSelectedStates(option)}
            />
            <SingleSelectDropdown
              disabled={!selectedStates}
              options={unitOptions}
              selectedOption={selectedUnit}
              setSelectedOption={handleUnitDropdownChange}
              label="Select Unit Type"
            />
            <SingleSelectDropdown
              disabled={disableProcessOption || !selectedUnit}
              options={processNameOptions}
              selectedOption={selectedProcess}
              setSelectedOption={handleProcessDropdownChange}
              label="Select Process"
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden px-2 py-3">
        {!selectedUnit || !selectedProcess ? (
          <div className="p-8 text-center text-red-500 font-medium">
            Please select State, Unit Type, and Process to view data
          </div>
        ) : loading ? (
          <div className="flex flex-col items-center justify-center p-8 gap-3">
            <Loader2 size={40} className="animate-spin text-green-600" />
            <p className="text-gray-600">Loading data...</p>
          </div>
        ) : showTable ? (
          <>
            <InfoBar updatedTime={updatedTime} onRefresh={handleRefresh} />

            <CustomTanStackReactTable
              title={`WEEK WISE DATA FOR ${selectedUnit}`}
              columns={tableColumns}
              rows={tableData}
              enableSearch={false}
              enableSorting={false}
              enableSearchFilter={false}
              enableExcelDownload={true}
              headerBgColor="#1b5e20"
              headerTextColor="#ffffff"
              tableHeight="60vh"
            />
          </>
        ) : (
          <div className="p-8 text-center text-gray-500">
            No data available for the selected criteria
          </div>
        )}
      </div>
    </div>
  );
};

export default WeeklyData;
