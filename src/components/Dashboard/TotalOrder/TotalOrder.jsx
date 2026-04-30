import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import FormLayout from "../../MuiComponents/FormLayout";
import { useState } from "react";
import { useEffect } from "react";
import {
  get_model_details_url,
  get_prodYear_details_url,
  getTotalProductionCount,
} from "../../../utils/url";
import GetButtons from "../../common/ModalButtons";
import axios from "axios";
import SingleSelectDropdown from "../../ProductionStatistics/components/SingleSelectDropdown";
import { useSelector } from "react-redux";
import ChartLayout from "./components/ChartLayout";
import SummaryLayout from "./components/SummaryLayout";

const TotalOrderQty = () => {
  // REDUX DECLERATION
  const { sbuId, stateId } = useSelector((state) => state?.login?.login);

  // State Variables
  const [modelOptions, setModelOptions] = useState([]);
  const [yearOptions, setYearOptions] = useState([]);
  const [totalCountData, setTotalCountData] = useState();
  const [chartData, setChartData] = useState({
    "UNIT-CU": {
      outerRing: {
        label: [],
        percentage: [],
      },
      innerRing: {
        label: [],
        percentage: [],
      },
    },
    "UNIT-BU": {
      outerRing: {
        label: [],
        percentage: [],
      },
      innerRing: {
        label: [],
        percentage: [],
      },
    },
    "UNIT-VVPAT": {
      outerRing: {
        label: [],
        percentage: [],
      },
      innerRing: {
        label: [],
        percentage: [],
      },
    },
  });

  // UseForm
  const formMethods = useForm({
    resolver: yupResolver(),
    defaultValues: {
      model: "",
      year: "",
    },
    mode: "onChange",
  });

  const { setValue, watch, resetField } = formMethods;

  const { model, year } = watch();

  // ------- API CALLS ----

  // Fetch Model Data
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
        resetField("year");
      }
    };
    fetchModelData();
  }, []);

  useEffect(() => {
    if (!model) return;
    const fetchProdYears = async () => {
      const modelId = modelOptions.find((i) => i.ModelName == model)?.ModelId;

      try {
        const payload = {
          ModelId: modelId,
          StateId: stateId,
          sbuId,
        };

        const response = await axios.post(get_prodYear_details_url, payload);
        if (response.data.Status === "OK") {
          setYearOptions(response.data.data);
        }
      } catch (error) {
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      }
    };
    fetchProdYears();
  }, [model]);

  useEffect(() => {
    if (!year) return;
    const fetchTotalQtyData = async () => {
      const payload = {
        modelName: model,
        prodYear: String(year),
        stateId: stateId,
        header: "PRODUCTION TOTAL COUNT",
      };
      try {
        const { data } = await axios.post(getTotalProductionCount, payload);
        if (data.Status === "OK") {
          setTotalCountData(data.data);
        }
      } catch (error) {
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      }
    };
    fetchTotalQtyData();
  }, [year]);

  useEffect(() => {
    if (!totalCountData) return;

    const units = [
      ...new Set(totalCountData?.summary?.map((item) => item.unit)),
    ];

    const newChartData = {};

    units.forEach((unit) => {
      const outerLabel = totalCountData?.OrderQtyPercentage?.filter(
        (item) => item.unit === unit,
      )?.map((item) => item.sbu);

      const outerValue = totalCountData?.OrderQtyPercentage?.filter(
        (item) => item.unit === unit,
      )?.map((item) => item.orderQty);

      const outerPercentage = totalCountData?.OrderQtyPercentage?.filter(
        (item) => item.unit === unit,
      )?.map((item) => item.percentage);

      const innerLabel = totalCountData?.ExecutionQtyPercentage?.filter(
        (item) => item.unit === unit,
      )?.map((item) => item.sbu);

      const innerValue = totalCountData?.ExecutionQtyPercentage?.filter(
        (item) => item.unit === unit,
      )?.map((item) => item.executionQty);

      const innerPercentage = totalCountData?.ExecutionQtyPercentage?.filter(
        (item) => item.unit === unit,
      )?.map((item) => item.percentage);

      newChartData[unit] = {
        outerRing: {
          label: outerLabel || [],
          value: outerValue || [],
          percentage: outerPercentage || [],
        },
        innerRing: {
          label: innerLabel || [],
          value: innerValue || [],
          percentage: innerPercentage || [],
        },
      };
    });

    setChartData(newChartData);
  }, [totalCountData]);

  return (
    <div className="h-full flex-col p-6">
      {/* TITLE */}
      <span className="pt-2 text-2xl font-bold font-sans flex justify-center">
        PRODUCTION TOTAL COUNT
      </span>

      {/* DROP DOWN */}
      <div className="flex justify-end items-start">
        <div className="bg-white p-3 px-10 my-3 border shadow rounded-lg flex gap-10 justify-between items-center ">
          <form className="flex flex-col w-full">
            <FormLayout cols={2} rows={1} gap={3}>
              <FormProvider {...formMethods}>
                <SingleSelectDropdown
                  label="Select Model"
                  options={modelOptions.map((item) => item.ModelName)}
                  selectedOption={model}
                  setSelectedOption={(option) => setValue("model", option)}
                />

                <SingleSelectDropdown
                  label="Select Year"
                  options={yearOptions.map((item) => item.ProdYear)}
                  selectedOption={year}
                  setSelectedOption={(option) => setValue("year", option)}
                  disabled={!model}
                />
              </FormProvider>
            </FormLayout>
          </form>
        </div>
      </div>

      {/* SUMMARY & CHARTS */}
      <div className="bg-white border border-gray-100 shadow-lg rounded-xl p-5">
        {totalCountData ? (
          <>
            {/* SUMMARY */}
            <SummaryLayout summaryData={totalCountData?.summary} />

            {/* CHART */}

            <ChartLayout chartData={chartData} />
          </>
        ) : (
          <div className="flex justify-center items-center text-red-600 font-semibold">
            Please Select all Options to see Data..!
          </div>
        )}
      </div>
    </div>
  );
};

export default TotalOrderQty;
