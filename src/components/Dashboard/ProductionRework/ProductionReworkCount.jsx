import { useEffect, useState, useCallback, useRef } from "react";
import { FormProvider, useForm } from "react-hook-form";
import FormLayout from "../../MuiComponents/FormLayout";
import SingleSelectDropdown from "../../ProductionStatistics/components/SingleSelectDropdown";
import axios from "axios";
import GetButtons from "../../common/ModalButtons";
import ReworkSummary from "./Components/ReworkSummary";
import ReworkTabs from "./Components/ReworkTabs";
import {
  get_model_details_url,
  get_prodYear_details_url,
  getAllReworkProcessCods,
  getProcessWiseReworkData,
  getReworkSummaryDataDashboard,
} from "../../../utils/url";
import { useSelector } from "react-redux";
import ExecutionReworkLayout from "./Components/ExecutionReworkLayout";

const ProductionReworkCount = () => {
  const { sbuId, stateId } = useSelector((state) => state?.login?.login);

  // STATE VARIABLES
  const [modelOptions, setModelOptions] = useState([]);
  const [yearOptions, setYearOptions] = useState([]);
  const [processOptions, setProcesssOptions] = useState([]);
  const [summaryData, setSummaryData] = useState();
  const [rawData, setRawData] = useState();

  // Store data per unit type and tab combination
  const [unitDataMap, setUnitDataMap] = useState({});
  const [tabNames, setTabNames] = useState({});
  const [isLoading, setIsLoading] = useState({});

  // Track active tabs per unit type
  const [activeTabs, setActiveTabs] = useState({
    CU: "ALL SBU",
    BU: "ALL SBU",
    VVPAT: "ALL SBU",
  });

  // Ref to track if initial fetch has been done
  const initialFetchDone = useRef(false);
  // Ref to track pending requests for cancellation
  const pendingRequests = useRef({});
  // Ref to track if we're currently fetching to prevent duplicate calls
  const fetchingInProgress = useRef({});

  // USE FORM
  const formMethods = useForm({
    defaultValues: {
      model: "",
      year: "",
      process: "",
    },
    mode: "onChange",
  });

  const { setValue, watch, resetField } = formMethods;
  const { model, year, process } = watch();

  // ---------------- API CALLS ----------------

  // API TO GET MODEL DETAILS
  useEffect(() => {
    const fetchModelData = async () => {
      try {
        const response = await axios.get(get_model_details_url);
        if (response.data.Status === "OK") {
          setModelOptions(response.data.data);
        }
      } catch (error) {
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      } finally {
        resetField("year");
      }
    };
    fetchModelData();
  }, [resetField]);

  // API TO GET PROD YEARS
  useEffect(() => {
    if (!model) {
      resetField("process");
      return;
    }

    const fetchProdYears = async () => {
      const modelId = modelOptions.find((i) => i.ModelName === model)?.ModelId;

      try {
        const payload = { ModelId: modelId, StateId: stateId, sbuId };
        const response = await axios.post(get_prodYear_details_url, payload);
        if (response.data.Status === "OK") {
          setYearOptions(response.data.data);
        }
      } catch (error) {
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      } finally {
        resetField("process");
      }
    };

    fetchProdYears();
  }, [model, modelOptions, stateId, sbuId, resetField]);

  // API TO GET PROCESS NAMES
  useEffect(() => {
    if (!year) return;

    const fetchProcess = async () => {
      try {
        const response = await axios.get(getAllReworkProcessCods);
        if (response.data.Status === "OK") {
          setProcesssOptions(response.data.data);
        }
      } catch (error) {
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      }
    };

    fetchProcess();
  }, [year]);

  // API TO GET SUMMARY DATA
  useEffect(() => {
    if (!process) return;

    const fetchReworkSummaryData = async () => {
      const payload = {
        modelName: model,
        prodYear: String(year),
        stateId,
        processCode: process,
        header: "PRODUCTION REWORK COUNT",
      };

      try {
        const { data } = await axios.post(
          getReworkSummaryDataDashboard,
          payload,
        );
        if (data.Status === "OK") {
          setSummaryData(data.data?.summary);
        }
      } catch (error) {
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      }
    };

    fetchReworkSummaryData();
  }, [process, model, year, stateId]);

  // Reset unit data when filters change (model, year, or process)
  useEffect(() => {
    if (model && year && process) {
      // Clear all cached data
      setUnitDataMap({});
      setTabNames({});
      initialFetchDone.current = false;

      // Clear fetching progress tracking
      fetchingInProgress.current = {};

      // Reset active tabs to ALL SBU for all unit types
      setActiveTabs({
        CU: "ALL SBU",
        BU: "ALL SBU",
        VVPAT: "ALL SBU",
      });
    }
  }, [model, year, process]);

  // Fetch initial data for all unit types when process is selected
  useEffect(() => {
    if (process && model && year && !initialFetchDone.current) {
      initialFetchDone.current = true;

      // Fetch data for all unit types with "ALL SBU" tab
      const unitTypes = ["CU", "BU", "VVPAT"];

      // Use Promise.all to fetch all in parallel but only once per unit type
      Promise.all(
        unitTypes.map((unitType) =>
          fetchDataForUnitAndTab(unitType, "ALL SBU"),
        ),
      );
    }
  }, [process, model, year]); // Remove fetchDataForUnitAndTab from dependencies

  // Fetch data for a specific unit type and tab
  const fetchDataForUnitAndTab = useCallback(
    async (unitType, tabName) => {
      if (!process || !model || !year) return null;

      const cacheKey = `${unitType}-${tabName}-${process}`;

      // Check if we already have data for this combination
      if (unitDataMap[cacheKey]) {
        return unitDataMap[cacheKey];
      }

      // Check if fetch is already in progress
      if (fetchingInProgress.current[cacheKey]) {
        return null;
      }

      // Mark as in progress
      fetchingInProgress.current[cacheKey] = true;

      // Set loading state
      setIsLoading((prev) => ({ ...prev, [cacheKey]: true }));

      // Cancel any pending request for this cache key
      if (pendingRequests.current[cacheKey]) {
        pendingRequests.current[cacheKey].cancel();
      }

      // Create cancel token
      const CancelToken = axios.CancelToken;
      const source = CancelToken.source();
      pendingRequests.current[cacheKey] = source;

      const payload = {
        modelName: model,
        prodYear: String(year),
        stateId,
        processCode: process,
        header: "PRODUCTION REWORK COUNT",
        sbuName: tabName === "ALL SBU" ? "allSbu" : tabName,
      };

      try {
        const response = await axios.post(getProcessWiseReworkData, payload);

        if (response.data.Status === "OK") {
          const newData = response.data.data;
          setRawData(newData);
          setUnitDataMap((prev) => ({
            ...prev,
            [cacheKey]: newData,
          }));

          // Extract tab names from the data if it's "ALL SBU"
          if (tabName === "ALL SBU") {
            extractTabNamesFromData(newData, unitType);
          }

          return newData;
        }
      } catch (error) {
        if (axios.isCancel(error)) {
          return null;
        }

        // Store empty data structure to prevent infinite loops
        setUnitDataMap((prev) => ({
          ...prev,
          [cacheKey]: { execution: [], rework: [] },
        }));

        const { msgHeader, msg } = error.response?.data?.ShowMessage || {
          msgHeader: "Error",
          msg: "Failed to fetch data",
        };

        // Only show modal if not already showing one
        if (!modal.isOpen) {
          modal.show({
            header: msgHeader,
            msg,
            status: "error",
            footer: <GetButtons btnCode={0} />,
          });
        }
      } finally {
        setIsLoading((prev) => ({ ...prev, [cacheKey]: false }));
        delete fetchingInProgress.current[cacheKey];
        delete pendingRequests.current[cacheKey];
      }

      return null;
    },
    [process, model, year, stateId, unitDataMap], // Remove unitDataMap if it causes re-renders
  );

  // Extract tab names from data for a specific unit type
  const extractTabNamesFromData = useCallback((data, unitType) => {
    if (!data || !data.execution || !data.rework) return;

    const allItems = [...data.execution, ...data.rework];
    const sbusForUnit = new Set();

    allItems.forEach((item) => {
      if (item.unit?.includes(unitType)) {
        sbusForUnit.add(item.sbu);
      }
    });

    setTabNames((prev) => {
      // Only update if different to prevent re-renders
      const newTabs = Array.from(sbusForUnit);
      if (JSON.stringify(prev[unitType]) === JSON.stringify(newTabs)) {
        return prev;
      }
      return {
        ...prev,
        [unitType]: newTabs,
      };
    });
  }, []);

  // Handle tab change
  const handleTabChange = useCallback(
    (unitType, tabName) => {
      setActiveTabs((prev) => {
        // Only update if different
        if (prev[unitType] === tabName) {
          return prev;
        }
        return {
          ...prev,
          [unitType]: tabName,
        };
      });

      // Fetch data for this unit and tab combination
      fetchDataForUnitAndTab(unitType, tabName);
    },
    [fetchDataForUnitAndTab],
  );

  const unitTypes = ["CU", "BU", "VVPAT"];

  // Get current cache key for a unit type
  const getCacheKey = useCallback(
    (unitType) => {
      return `${unitType}-${activeTabs[unitType]}-${process}`;
    },
    [activeTabs, process],
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Cancel all pending requests
      Object.values(pendingRequests.current).forEach((source) => {
        if (source && typeof source.cancel === "function") {
          source.cancel("Component unmounted");
        }
      });
    };
  }, []);

  return (
    <div className="h-full flex-col p-6">
      <span className="text-2xl font-bold flex justify-center">
        TOTAL PRODUCTION REWORK COUNT
      </span>

      {/* FILTERS */}
      <div className="flex justify-end my-4">
        <div className="bg-white p-4 shadow rounded-lg">
          <FormProvider {...formMethods}>
            <FormLayout cols={3} rows={1}>
              <SingleSelectDropdown
                label="Select Model"
                options={modelOptions.map((i) => i.ModelName)}
                selectedOption={model}
                setSelectedOption={(v) => setValue("model", v)}
              />

              <SingleSelectDropdown
                label="Select Year"
                options={yearOptions.map((i) => i.ProdYear)}
                selectedOption={year}
                setSelectedOption={(v) => setValue("year", v)}
                disabled={!model}
              />

              <SingleSelectDropdown
                label="Select Process"
                options={["OVERALL", ...processOptions]}
                selectedOption={process}
                setSelectedOption={(v) => setValue("process", v)}
                disabled={!year}
              />
            </FormLayout>
          </FormProvider>
        </div>
      </div>

      {/* CONTENT */}
      {process ? (
        <>
          <div className="bg-white p-5 rounded-xl shadow">
            {/* SUMMARY LAYOUT */}
            {summaryData && (
              <ReworkSummary summaryData={summaryData} process={process} />
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
              {unitTypes.map((unitType) => {
                const cacheKey = getCacheKey(unitType);
                return (
                  <div key={unitType}>
                    <ReworkTabs
                      tabs={tabNames[unitType] || []}
                      activeTab={activeTabs[unitType]}
                      onTabChange={(tabName) =>
                        handleTabChange(unitType, tabName)
                      }
                      unitType={unitType}
                      rawData={unitDataMap[cacheKey]}
                      selectedProcess={process}
                      isLoading={isLoading[cacheKey]}
                      // Remove fetchData prop - it's not needed since onTabChange handles it
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {rawData && (
            <div className="mt-10 pb-5">
              <ExecutionReworkLayout rawData={rawData} />
            </div>
          )}
        </>
      ) : (
        <div className="text-center text-red-500 font-semibold bg-white p-5 rounded-xl shadow">
          Please select all options to see data
        </div>
      )}
    </div>
  );
};

export default ProductionReworkCount;
