import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import FormLayout from "../../MuiComponents/FormLayout";
import { useState } from "react";
import { useEffect } from "react";
import {
  get_model_details_url,
  get_prodYear_details_url,
} from "../../../utils/url";
import GetButtons from "../../common/ModalButtons";
import axios from "axios";
import SingleSelectDropdown from "../../ProductionStatistics/components/SingleSelectDropdown";
import { useSelector } from "react-redux";
import DispatchSummaryLayout from "./components/DispatchSummaryLayout";

const summaryData = [
  {
    type: "CU",
    qty: 410501,
  },
  {
    type: "BU",
    qty: 410501,
  },
  {
    type: "VVPAT",
    qty: 410501,
  },
];

const DispatchDashboard = () => {
  // REDUX DECLERATION
  const { sbuId, stateId } = useSelector((state) => state?.login?.login);

  // State Variables
  const [modelOptions, setModelOptions] = useState([]);
  const [yearOptions, setYearOptions] = useState([]);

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

  return (
    <div className="h-full flex-col p-6">
      {/* TITLE */}
      <span className="pt-2 text-2xl font-bold font-sans flex justify-center">
        PRODUCTION DISPATCH
      </span>

      {/* DROP DOWN */}
      <div className="flex justify-end items-start">
        <div className="bg-white p-3 px-10 my-3 border shadow rounded-lg flex gap-10 justify-between items-center ">
          <form className="flex flex-col w-full">
            <FormLayout cols={2} rows={1} gap={3}>
              <FormProvider {...formMethods}>
                <SingleSelectDropdown
                  label="Select SBU"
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
        {year ? (
          <div>
            {/* SUMMARY */}
            <DispatchSummaryLayout summaryData={summaryData} />
          </div>
        ) : (
          <div className="flex justify-center items-center text-red-600 font-semibold">
            Please Select all Options to see Data..!
          </div>
        )}
      </div>
    </div>
  );
};

export default DispatchDashboard;
