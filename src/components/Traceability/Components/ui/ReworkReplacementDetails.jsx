import React, { useCallback, useEffect, useState } from "react";
import { useForm, Controller, FormProvider } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Button, Typography, Box } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import ReworkReplacementTable from "./ReworkReplacementTable";
import FormLayout from "../../../MuiComponents/FormLayout";
import FormSelect from "../../../MuiComponents/FormSelect";
import { Eye } from "lucide-react";
import axios from "axios";
import {
  get_model_details_url,
  get_pcb_names,
  get_sbu_details_url,
  get_unit_names,
  getProcessDetailsByUnitId,
  getReworkProcessDetails,
} from "../../../../utils/url";
import { getReworkReplacementData } from "../../../../utils/traceabilityUrls";
import { useSelector } from "react-redux";
import GetButtons from "../../../common/ModalButtons";

// Yup validation schema
const schema = yup
  .object({
    model: yup.string().required("EM is required"),
    sbu: yup.string().required("EM is required"),
    unitType: yup.string().required("Unit Type is required"),
    pcbType: yup.string().required("Pcb Type is required"),
    process: yup.string().required("Unit Type is required"),
    fromDate: yup.date().required("From Date is required"),
    toDate: yup
      .date()
      .required("To Date is required")
      .min(yup.ref("fromDate"), "To Date must be after From Date"),
  })
  .required();

const ReworkReplacementDetails = () => {
  const [unitOptions, setUnitOptions] = useState([]);
  const [modalOptions, setModalOptions] = useState([]);
  const [sbuOptions, setsbuOptions] = useState([]);
  const [processOptions, setProcessOptions] = useState([]);

  const [pcbOptions, setPcbOptions] = useState([]);
  const [selectionDetails, setSelectionDetails] = useState(null);
  const [tableData, setTableData] = useState([]);
  const prodYear = useSelector((state) => state.login?.login?.prodYear);

  const formMethods = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      model: "",
      sbu: "",
      unitType: "",
      productLocation: "",
      process: "",
      pcbType: "",
      fromDate: "",
      toDate: "",
    },
  });
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    clearErrors,
    resetField,
    reset,
  } = formMethods;
  const { unitType, model, sbu, process, pcbType, fromDate, toDate } = watch();

  const getFormattedDate = useCallback((isoString) => {
    const date = new Date(isoString); // Create a Date object from the ISO string

    if (isNaN(date.getTime())) {
      //Check date is valid
      return null;
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }, []);

  // function groupObjectsById(arr) {
  //   /**
  //    * Groups objects in an array by their 'id' property.  If multiple objects have the same ID,
  //    * their properties are merged into a single object.
  //    *
  //    * @param {Array<object>} arr - The array of objects to group.
  //    * @returns {Array<object>} - An array of objects, where each object represents a
  //    *                            unique ID and contains the merged properties of all
  //    *                            objects with that ID.  Returns an empty array if input
  //    *                            is not an array or is empty.
  //    */

  //   if (!Array.isArray(arr)) {
  //     return []; // Or throw an error: throw new Error("Input must be an array");
  //   }

  //   if (arr.length === 0) {
  //     return []; // Handle empty array case
  //   }

  //   const groupedObjects = {}; // Use an object to efficiently store and merge by ID

  //   for (const obj of arr) {
  //     if (
  //       typeof obj === "object" &&
  //       obj !== null &&
  //       "id" in obj &&
  //       "pcbNo" in obj
  //     ) {
  //       //Validates if the object contains an id
  //       const id = `${obj.id}-${obj.pcbNo}`;

  //       if (!groupedObjects[id]) {
  //         groupedObjects[id] = { ...obj }; // Create a new object for the ID in the map
  //       } else {
  //         // Merge the properties of the current object into the existing object

  //         if (obj.igRefNo?.length) {
  //           const qty = obj.igRefNo.reduce((acc, ele) => {
  //             const limiter = acc === "" ? "" : ",";
  //             acc = acc + limiter + ele.qty;
  //             return acc;
  //           }, "");
  //           const smf = obj.igRefNo.reduce((acc, ele) => {
  //             const limiter = acc === "" ? "" : `\n`;
  //             acc = acc + limiter + ele.smf;
  //             return acc;
  //           }, "");
  //           console.log("qqttty -->", smf);
  //           groupedObjects[id] = {
  //             ...groupedObjects[id],
  //             ...obj,
  //             qty,
  //             smf,
  //           };
  //         } else {
  //           groupedObjects[id] = { ...groupedObjects[id], ...obj };
  //         }
  //       }
  //     }
  //   }

  //   // Convert the object of grouped objects back into an array
  //   return Object.values(groupedObjects);
  // }

  const onSubmit = (formData) => {
    async function postData() {
      const payload = {
        pcbType: pcbType,
        processCode: process,
        sbuName: sbu,
        modelName: model,
        prodYear: prodYear,
        startDate: getFormattedDate(fromDate),
        endDate: getFormattedDate(toDate),
        unitId: unitType,
      };
      try {
        const response = await axios.post(getReworkReplacementData, payload);
        if (response.data.Status == "OK") {
          // const formattedData = groupObjectsById(response.data.data);
          setTableData(response.data.data);
          setSelectionDetails({
            sbu: formData.sbu,
            pcbType: formData.pcbType,
            process: fromDate.process,
            fromDate: formData.fromDate.toLocaleDateString("en-GB"),
            toDate: formData.toDate.toLocaleDateString("en-GB"),
          });
        }
      } catch (error) {
        setTableData([]);
        const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={msgType} />,
        });
        return;
      }
    }
    postData();
  };
  useEffect(() => {
    async function getPcbUnits() {
      try {
        const resp = await axios.get(get_unit_names);
        const formattedOptions = resp.data.data?.map((obj) => ({
          label: obj.UnitName,
          value: obj.UnitId,
        }));
        setUnitOptions(formattedOptions);
      } catch (error) {
        console.log(error);
      }
    }

    getPcbUnits();
  }, []);
  useEffect(() => {
    reset({
      model: watch("model"),
      sbu: "",
      unitType: "",
      process: "",
      pcbType: "",
      fromDate: "",
      toDate: "",
    });
  }, [model]);
  useEffect(() => {
    reset({
      model: watch("model"),
      sbu: watch("sbu"),
      unitType: "",
      process: "",
      pcbType: "",
      fromDate: "",
      toDate: "",
    });
  }, [sbu]);

  useEffect(() => {
    if (!unitType) {
      setPcbOptions([]);

      reset({
        model: watch("model"),
        sbu: watch("sbu"),

        process: "",
        pcbType: "",
        fromDate: "",
        toDate: "",
      });

      return;
    }
    clearErrors("pcbType");
    reset({
      model: watch("model"),
      sbu: watch("sbu"),
      unitType: watch("unitType"),
      process: "",
      pcbType: "",
      fromDate: "",
      toDate: "",
    });

    async function getpcbData() {
      try {
        const resp = await axios.post(get_pcb_names, {
          unitId: unitType,
          // unitName: unitSelection.UnitName,
        });
        const formattedOptions = resp.data.data?.map((obj) => ({
          label: obj.UnitName,
          value: obj.UnitName,
        }));
        setPcbOptions(formattedOptions);
      } catch (error) {
        console.log(error);
      }
    }
    getpcbData();
  }, [unitType]);
  useEffect(() => {
    reset({
      model: watch("model"),
      sbu: watch("sbu"),
      unitType: watch("unitType"),
      process: "",
      pcbType: watch("pcbType"),
      fromDate: "",
      toDate: "",
    });
  }, [pcbType]);

  useEffect(() => {
    resetField("toDate");
    resetField("process");
  }, [fromDate]);
  useEffect(() => {
    resetField("process");
  }, [toDate]);

  useEffect(() => {
    const fetchModelData = async () => {
      try {
        const response = await axios.get(get_model_details_url);
        if (response.data.Status === "OK") {
          const formatOptions = response?.data?.data.map((obj) => ({
            label: obj.ModelName,
            // value: obj.ModelId,
            value: obj.ModelName,
          }));
          setModalOptions(formatOptions);
        }
      } catch (error) {
        setModalOptions([]);
        console.log(error);
      }
    };

    fetchModelData();
  }, []);

  useEffect(() => {
    const fetchSbuData = async () => {
      try {
        const response = await axios.get(get_sbu_details_url);
        if (response.data.Status === "OK") {
          const formattedOptions = response?.data?.data?.map((obj) => ({
            label: obj.SbuName,
            value: obj.SbuName,
            // value: obj.SbuId,
          }));
          setsbuOptions(formattedOptions);
        }
      } catch (error) {
        setsbuOptions([]);
        console.log(error);
      }
    };
    fetchSbuData();
  }, []);

  useEffect(() => {
    async function getProcess() {
      const payload = {
        unitName: pcbType,
      };

      try {
        const { data } = await axios.post(getProcessDetailsByUnitId, payload);

        const processNames = data.data.map((item) => ({
          label: item.ProcessName,
          value: item.ProcessCode,
        }));
        setProcessOptions(processNames);
      } catch (error) {
        console.log(error);
      }
    }
    getProcess();
  }, [pcbType]);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <div className="min-h-screen bg-gray-100">
        {/* Main Content */}
        <div className="pt-4">
          <Typography variant="h5" className="mb-4 text-center">
            REWORK/REPLACEMENT DATA
          </Typography>

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col align-super items-center flex-wrap  gap-1 mb-1 mt-4 p-2 pb-0"
          >
            <FormLayout cols={3} rows={3} columnGap={4} rowGap={1} gap={1}>
              <FormProvider {...formMethods}>
                <FormSelect
                  name="model"
                  label="Select Model"
                  options={modalOptions}
                  height="40px"
                />
                <FormSelect
                  name="sbu"
                  label="Select Sbu"
                  options={sbuOptions}
                  height="40px"
                />
                <FormSelect
                  name="unitType"
                  label="Unit Type"
                  options={unitOptions}
                  height="40px"
                />
                <FormSelect
                  name="pcbType"
                  label="Pcb Type"
                  options={pcbOptions}
                  height="40px"
                />

                <Box sx={{ width: "100%" }}>
                  <Controller
                    name="fromDate"
                    control={control}
                    render={({ field }) => (
                      <DatePicker
                        label="From Date"
                        format="yyyy-MM-dd"
                        {...field}
                        value={field.value}
                        onChange={field.onChange}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            size: "small",
                            error: !!errors.fromDate,
                          },
                        }}
                      />
                    )}
                  />
                  {errors.fromDate && (
                    <p className="text-red-500 text-xs">
                      {errors.fromDate.message}
                    </p>
                  )}
                </Box>

                <Box>
                  <Controller
                    name="toDate"
                    control={control}
                    render={({ field }) => (
                      <DatePicker
                        label="To Date"
                        format="yyyy-MM-dd"
                        value={field.value}
                        onChange={field.onChange}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            size: "small",
                            error: !!errors.toDate,
                            sx: {
                              "& .MuiInputBase-root": {
                                height: "40px",
                              },
                              "& input": {
                                padding: "8.5px 14px", // aligns with Select
                              },
                            },
                          },
                        }}
                      />
                    )}
                  />
                  {errors.toDate && (
                    <p className="text-red-500 text-xs">
                      {errors.toDate.message}
                    </p>
                  )}
                </Box>
                <FormSelect
                  name="process"
                  label="Process"
                  options={processOptions}
                  height="40px"
                  itemProps={{ gridColumn: "2 / 3", gridRow: "3 / 4" }}
                />
              </FormProvider>
            </FormLayout>

            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={!isValid}
            >
              <Eye className="mr-2" size={18} />
              VIEW
            </Button>
          </form>

          {/* Table Section */}
          {selectionDetails && tableData?.length > 0 && (
            <div>
              <Box>
                <ReworkReplacementTable
                  data={tableData}
                  selectionDetails={selectionDetails}
                />
              </Box>
            </div>
          )}
        </div>
      </div>
    </LocalizationProvider>
  );
};

export default ReworkReplacementDetails;
