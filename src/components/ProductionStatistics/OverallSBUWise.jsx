import { useEffect, useState, useCallback, useMemo } from "react";
import SingleSelectDropdown from "./components/SingleSelectDropdown";
import { Loader2 } from "lucide-react";
import GetButtons from "../common/ModalButtons";
import { calculateNext15Minutes } from "./components/GetNextUpdateDateTime";
import InfoBar from "./components/InfoBar";
import CustomTanStackReactTable from "../common/TanStackTable";
import getDatabaseServerTime from "../common/GetServerTimeDataBaseFormate";
import { get_state_details_url, getByUnit } from "../../utils/url";
import axios from "axios";
import { useSelector } from "react-redux";

const OverallSBUWise = () => {
  // Constants
  const options = useMemo(() => ["CU", "BU", "VVPAT"], []);

  // State
  const [unitType, setUnitType] = useState("");
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updatedTime, setUpdatedTime] = useState(null);
  const [nextUpdateTime, setNextUpdateTime] = useState(null);
  const [states, setStates] = useState([]);
  const [selectedStates, setSelectedStates] = useState("");

  const prodYear = useSelector((state) => state?.login?.login?.prodYear);
  const sbuName = useSelector((state) => state?.login?.login?.sbuName);

  // State Api Call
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

  // Get Overall sbu Data
  const getOverallSbuData = useCallback(async () => {
    if (!selectedStates || !unitType) return;
    const time = await getDatabaseServerTime();
    const nextupdatingtime = calculateNext15Minutes(time);
    setUpdatedTime(time);
    setNextUpdateTime(nextupdatingtime);
    setLoading(true);

    const payload = {
      unitName: `UNIT-${unitType}`,
      prodYear: String(prodYear),
      stateCode: selectedStates,
      sbuName: sbuName,
    };

    try {
      const { data } = await axios.post(getByUnit, payload);

      if (data?.Status == "OK") {
        setTableData(data?.data);
        setLoading(false);
      }
    } catch (error) {
      modal.show({
        header: "Error While Fetching State Details",
        msg: error,
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
      setLoading(false);
    }
  }, [unitType, selectedStates]);

  // Fetch data when unitType or selectedStates change
  useEffect(() => {
    if (unitType && selectedStates) {
      getOverallSbuData();
    }
  }, [unitType, selectedStates, getOverallSbuData]);

  // Reset unitType when state changes
  useEffect(() => {
    if (selectedStates) {
      setUnitType("");
      setTableData([]);
      setUpdatedTime(null);
      setNextUpdateTime(null);
    }
  }, [selectedStates]);

  // Auto refresh every 15 minutes
  useEffect(() => {
    if (!unitType || !selectedStates) return;
    const intervalId = setInterval(getOverallSbuData, 15 * 60 * 1000);
    return () => clearInterval(intervalId);
  }, [unitType, selectedStates, getOverallSbuData]);

  // Handlers
  const handleUnitDropdown = useCallback((option) => setUnitType(option), []);
  const handleStateChange = useCallback((option) => {
    setSelectedStates(option);
    setUnitType("");
    setTableData([]);
    setUpdatedTime(null);
    setNextUpdateTime(null);
  }, []);

  // Define columns
  const getTableColumns = useCallback(() => {
    const createColumn = (accessorKey, headerText) => ({
      accessorKey,
      header: headerText,
      cell: (info) => (
        <div className="font-bold text-center py-2">{info.getValue()}</div>
      ),
    });

    const baseColumns = [
      createColumn("sbu_name", "SBU"),
      createColumn("top_count", "TOP GRID"),
      createColumn("bottom_count", "BOTTOM GRID"),
      createColumn("logic_count", "LOGIC"),
      createColumn("uadm_count", "UADM"),
      createColumn("interface_count", "INTERFACE"),
      createColumn("unit_count", "UNIT"),
      createColumn("dis_count", "DISPATCH"),
    ];

    if (unitType === "VVPAT") {
      return [
        ...baseColumns,
        createColumn("Daughtercard", "DAUGHTER CARD"),
        createColumn("dled_count", "DISPLAY LED"),
        createColumn("pled_count", "POWER ON LED"),
        createColumn("fs_count", "FALL SENSOR"),
        createColumn("cs_count", "CONTRAST SENSOR"),
        createColumn("dsls_count", "LENGTH/DEPLETE SENSOR"),
        createColumn("pm_count", "PRINTER MECHANISM"),
      ];
    }
    return baseColumns;
  }, [unitType]);

  const tableColumns = useMemo(() => getTableColumns(), [getTableColumns]);

  return (
    <div className="bg-[#f7fffb] h-full flex flex-col justify-start p-5">
      {/* Page Header with Selection */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-800">OVERALL SBU DATA</h1>
        <div className="flex gap-4">
          <div className="bg-white p-3 px-10 my-3 shadow rounded-lg flex gap-10 justify-between items-center">
            <SingleSelectDropdown
              label="Select State"
              options={states}
              selectedOption={selectedStates}
              setSelectedOption={handleStateChange}
            />
            <SingleSelectDropdown
              disabled={!selectedStates}
              options={options}
              selectedOption={unitType}
              setSelectedOption={handleUnitDropdown}
              label="Select Unit Type"
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden px-2 py-5">
        {!unitType ? (
          <div className="p-8 text-center text-red-500 font-medium">
            Please select State and Unit Type to view data
          </div>
        ) : loading ? (
          <div className="flex flex-col items-center justify-center p-8 gap-3">
            <Loader2 size={40} className="animate-spin text-green-600" />
            <p className="text-gray-600">Loading data...</p>
          </div>
        ) : (
          <>
            <InfoBar
              updatedTime={updatedTime}
              nextUpdateTime={nextUpdateTime}
              onRefresh={getOverallSbuData}
            />

            <CustomTanStackReactTable
              title={`SBU WISE COUNT FOR PRODUCTION UNIT-${unitType}`}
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
        )}
      </div>
    </div>
  );
};

export default OverallSBUWise;
