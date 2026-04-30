import React, { useCallback, useState } from "react";
import {
  Box,
  Button,
  TextField,
  MenuItem,
  Grid,
  Typography,
} from "@mui/material";
import { useForm, Controller, FormProvider } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";

import dayjs from "dayjs";
import FormLayout from "../../../MuiComponents/FormLayout";
import FormSelect from "../../../MuiComponents/FormSelect";
import { Eye } from "lucide-react";
import axios from "axios";
import { getDaywiseUnitDetails } from "../../../../utils/traceabilityUrls";
import { useSelector } from "react-redux";
import { DateWiseTraceabilityTable } from "./DateWiseTraceabilityTable";
import GetButtons from "../../../common/ModalButtons";

// Define the Yup validation schema
const schema = yup.object().shape({
  unitType: yup.string().required("Unit type is required"),
  fromDate: yup.date().required("From date is required"),
  toDate: yup
    .date()
    .required("To date is required")
    .min(yup.ref("fromDate"), "To date cannot be before from date"),
});

const unitOptions = [
  { label: "CU", value: 1 },
  { label: "BU", value: 2 },
  { label: "VVPAT", value: 3 },
];

export const DateWiseTraceability = () => {
  // Initialize react-hook-form
  const [tableData, setTableData] = useState([]);
  const formMethods = useForm({
    resolver: yupResolver(schema),
  });
  const ModelId = useSelector(
    (state) => state.login?.login?.modelName?.ModelId
  );
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const prodYear = useSelector((state) => state.login?.login?.prodYear);
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = formMethods;
  const { fromDate, toDate, unitType } = watch();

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

  // Form submit handler
  const onSubmit = async (data) => {
    console.log(data);
    // startDate: getFormattedDate(fromDate),
    // endDate: getFormattedDate(toDate),
    // Handle the form data
    const payload = {
      unitId: unitType,
      modelId: ModelId,
      sbuId: sbuId,
      prodYear: prodYear,
      startDate: getFormattedDate(fromDate),
      endDate: getFormattedDate(toDate),
    };
    try {
      const response = await axios.post(getDaywiseUnitDetails, payload);
      if (response.data.Status == "OK") {
        setTableData(response?.data?.data);
        // const formattedData = groupObjectsById(response.data.data);
        // setTableData(response.data.data);
      }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
      return;
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <div className="min-h-screen bg-gray-100">
        {/* Main Content */}
        <div className="pt-4">
          <Typography variant="h5" className="mb-4 text-center">
            MODULE TRACEABILITY
          </Typography>

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col align-super items-center flex-wrap  gap-1 mb-1 mt-4 p-2 pb-0"
          >
            <FormLayout cols={3} rows={1} columnGap={4} rowGap={1} gap={1}>
              <FormProvider {...formMethods}>
                <FormSelect
                  name="unitType"
                  label="Select Unit Type"
                  options={unitOptions}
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
          {tableData && tableData?.length > 0 && (
            <div>
              <Box>
                {/* <ReworkReplacementTable
                  data={tableData}
                  selectionDetails={selectionDetails}
                /> */}
                <DateWiseTraceabilityTable rows={tableData} />
              </Box>
            </div>
          )}
        </div>
      </div>
    </LocalizationProvider>
  );
};
