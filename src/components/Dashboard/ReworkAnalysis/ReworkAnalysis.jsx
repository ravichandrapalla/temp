import { yupResolver } from "@hookform/resolvers/yup";
import axios from "axios";
import { useState, useEffect, useMemo } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import {
  get_model_details_url,
  get_pcb_names,
  get_unit_names,
  getProcessDetailsByUnitId,
  getReworkAnalysis,
} from "../../../utils/url";
import FormLayout from "../../MuiComponents/FormLayout";
import SingleSelectDropdown from "../../ProductionStatistics/components/SingleSelectDropdown";
import GetButtons from "../../common/ModalButtons";
import { Button } from "@mui/material";
import { REWORK_ANALYSIS_SCHEMA } from "../../Schema/finalSchema";
import ChartLayout from "./components/ChartLayout";

const ReworkAnalysis = () => {
  // REDUX DECLERATION
  const { sbuName, stateId } = useSelector((state) => state?.login?.login);

  // State Variables
  const [modelOptions, setModelOptions] = useState([]);
  const [unitOptions, setUnitoptions] = useState();
  const [pcbOptions, setPcbOptions] = useState();
  const [processOptions, setProcessOptions] = useState();
  const [showChart, setShowChart] = useState(false);
  const [rawData, setRawData] = useState();

  // UseForm
  const formMethods = useForm({
    resolver: yupResolver(REWORK_ANALYSIS_SCHEMA),
    defaultValues: {
      model: "",
      unitType: "",
      pcbType: "",
      processType: "",
      category: "",
    },
    mode: "onChange",
  });

  const { setValue, watch } = formMethods;

  const { model, unitType, pcbType, processType, category } = watch();

  const categoryOptions = useMemo(() => ["REWORK", "REPLACEMENT"], []);

  // ------- API CALLS ----

  // API TO GET MODEL DATA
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
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      } finally {
        // setValue("unitType", "");
      }
    };
    fetchModelData();
  }, []);

  // API TO GET UNIT NAMES
  useEffect(() => {
    if (!model) {
      setValue("unitType", "");
      return;
    }

    async function getUnitType() {
      try {
        const { data } = await axios.get(get_unit_names);
        if (data.data) {
          const result = data.data.filter(
            (val) =>
              val.UnitName && val.UnitName.toLowerCase().includes("unit"),
          );
          setUnitoptions(result);
        }
      } catch (error) {
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      } finally {
        setValue("unitType", "");
      }
    }

    getUnitType();
  }, [model]);

  // API TO GET PCB NAMES
  useEffect(() => {
    if (!unitType) {
      setValue("pcbType", "");
      return;
    }
    const fetchPcbNames = async () => {
      const unitId = unitOptions.find((unit) =>
        unit.UnitName.includes(unitType),
      )?.UnitId;

      const payload = {
        unitId: unitId,
        unitName: unitType,
      };

      try {
        const { data } = await axios.post(get_pcb_names, payload);
        if (data.Status === "OK") {
          setPcbOptions(data.data);
        }
      } catch (error) {
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      } finally {
        setValue("pcbType", "");
      }
    };
    fetchPcbNames();
  }, [unitType]);

  // API TO GET PROCESS NAMES
  useEffect(() => {
    if (!pcbType) {
      setValue("processType", "");
      return;
    }
    const fetchProcessNames = async () => {
      const payload = {
        unitName: pcbType,
      };

      try {
        const { data } = await axios.post(getProcessDetailsByUnitId, payload);
        if (data.Status === "OK") {
          setProcessOptions(data.data);
        }
      } catch (error) {
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      } finally {
        setValue("processType", "");
      }
    };
    fetchProcessNames();
  }, [pcbType]);

  // RESET WHEN PROCESSTYPE CHANGE
  useEffect(() => {
    setValue("category", "");
  }, [processType]);

  // HIDE WHEN CATERGRY IS NOT SELECTED
  useEffect(() => {
    setShowChart(false);
  }, [category]);

  // API TO SUBMIT FORM
  const onSubmit = async () => {
    const payload = {
      stateId,
      modelName: model,
      unitType,
      pcbType,
      processCode: processType,
      category,
      sbuName: sbuName,
      header: "REWORK ANALYSIS",
    };
    try {
      const { data } = await axios.post(getReworkAnalysis, payload);
      if (data.Status == "OK") {
        setRawData(data.data);
        setShowChart(true);
      } else {
        const { msgHeader, msg } = data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
        setShowChart(false);
        setValue("model", "");
      }
    } catch (error) {
      const { msgHeader, msg } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
      setShowChart(false);
      setValue("model", "");
    }
  };

  return (
    <div className="h-full flex-col p-6">
      {/* TITLE */}
      <span className="pt-2 text-2xl font-bold font-sans flex justify-center">
        PRODUCTION REWORK ANALYSIS
      </span>

      {/* DROP DOWN */}
      <div className="flex justify-end items-start">
        <div className="bg-white p-3 px-10 my-3 border shadow rounded-lg flex gap-10 justify-between items-center ">
          <form className="flex flex-col w-full">
            <FormLayout cols={6} rows={1} gap={3}>
              <FormProvider {...formMethods}>
                <SingleSelectDropdown
                  label="Select Model"
                  options={modelOptions.map((item) => item.ModelName)}
                  selectedOption={model}
                  setSelectedOption={(option) => setValue("model", option)}
                />
                <SingleSelectDropdown
                  label="Select Unit Type"
                  options={unitOptions?.map(
                    (item) => item.UnitName.split("-")[1],
                  )}
                  selectedOption={unitType}
                  setSelectedOption={(option) => setValue("unitType", option)}
                  disabled={!model}
                />
                <SingleSelectDropdown
                  label="Select Pcb Type"
                  options={pcbOptions?.map((item) => item.UnitName)}
                  selectedOption={pcbType}
                  setSelectedOption={(option) => setValue("pcbType", option)}
                  disabled={!unitType}
                />

                <SingleSelectDropdown
                  label="Select Process Type"
                  options={processOptions?.map((item) => item.ProcessCode)}
                  selectedOption={processType}
                  setSelectedOption={(option) =>
                    setValue("processType", option)
                  }
                  disabled={!pcbType}
                />
                <SingleSelectDropdown
                  label="Select Category"
                  options={categoryOptions}
                  selectedOption={category}
                  setSelectedOption={(option) => setValue("category", option)}
                  disabled={!processType}
                />

                <Button
                  variant="contained"
                  type="button"
                  onClick={() => onSubmit()}
                  disabled={!category}
                >
                  Submit
                </Button>
              </FormProvider>
            </FormLayout>
          </form>
        </div>
      </div>

      {/* SUMMARY & CHARTS */}

      {showChart ? (
        <div className="mt-5 pb-5">
          <ChartLayout rawData={rawData?.rework} category={category} />
        </div>
      ) : (
        <div className="bg-white border border-gray-100 shadow-lg rounded-xl p-5">
          <div className="flex justify-center items-center text-red-600 font-semibold">
            Please Select all Options to see Data..!
          </div>
        </div>
      )}
    </div>
  );
};

export default ReworkAnalysis;
