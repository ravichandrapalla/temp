import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Grid,
  CircularProgress,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import axios from "axios";
import { getSerialwiseUnitDetails } from "../../../../utils/traceabilityUrls";
import { useSelector } from "react-redux";
import SerialTraceabilityTable from "./SerialTraceabilityTable";
import { pcbNoValidationSchema } from "../../../Schema/finalSchema";
import GetButtons from "../../../common/ModalButtons";

export const SerialTraceability = () => {
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    setValue,
    reset,
  } = useForm({
    resolver: yupResolver(pcbNoValidationSchema),
    defaultValues: {
      pcbNo: "",
    },
    mode: "onChange",
  });
  const { pcbNo } = watch();
  const stateId = useSelector((state) => state?.login?.login?.stateId);
  const ModelId = useSelector(
    (state) => state.login?.login?.modelName?.ModelId
  );
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const prodYear = useSelector((state) => state.login?.login?.prodYear);

  const [tableData, setTableData] = useState({});
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const payload = {
        pcbNo: pcbNo,
        stateId: stateId,
        modelId: ModelId,
        sbuId: sbuId,
        prodYear: prodYear,
      };
      const response = await axios.post(getSerialwiseUnitDetails, payload);
      const responseData = response.data?.data;
      setTableData(responseData);
      // // Assuming the response data structure contains columns and rows
      // setColumns(responseData.columns); // Dynamically set columns
      // setTableData(responseData.rows); // Dynamically set data
    } catch (error) {
      const { msgHeader, msg, msgType } =
        error.response?.data?.ShowMessage || {};
      // setPopupMsg({
      //   message: {
      //     header: msgHeader || "Error",
      //     body: msg || "Validation failed",
      //     buttonCode: msgType || "E",
      //   },
      // });
      modal.show({
        header: msgHeader || "Error",
        msg: msg || "Validation failed",
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
      // Handle error here (e.g., show an alert or error message)
    }
    setLoading(false);
  };

  return (
    <Box
      sx={{
        // padding: 4,
        width: "80vw",
        display: "flex",
        flexDirection: "column",
        // justifyContent: "center",
        // alignItems: "center",
      }}
    >
      <Typography
        variant="h5"
        gutterBottom
        className="text-center tracking-wider"
      >
        Serial Number
      </Typography>

      {/* Form for part number */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full flex gap-4 items-center"
      >
        <div className="w-[40%]">
          <Controller
            name="pcbNo"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Enter Serial No."
                fullWidth
                variant="outlined"
                size="small"
                onChange={(e) => {
                  field.onChange(e.target.value);
                  if (errors.pcbNo && Object.keys(tableData).length)
                    setTableData({});
                }}
                error={!!errors.pcbNo}
                helperText={errors.pcbNo?.message}
              />
            )}
          />
        </div>
        <div>
          <Button variant="contained" color="primary" type="submit" fullWidth>
            {loading ? <CircularProgress size={24} /> : "Submit"}
          </Button>
        </div>
        <div>
          <Button
            variant="contained"
            color="error"
            type="button"
            fullWidth
            disabled={!pcbNo}
            onClick={() => {
              reset();
              setTableData({});
            }}
          >
            Clear
          </Button>
        </div>
      </form>
      {Object.keys(tableData)?.length > 0 && isValid && (
        <SerialTraceabilityTable dynamicHeaderObj={tableData} pcbNo={pcbNo} />
      )}
    </Box>
  );
};

// {
//   "columns": [
//     { "name": "UnitNo", "key": "UnitNo" },
//     { "name": "UADM", "key": "UADM" },
//     { "name": "TG", "key": "TG" },
//     { "name": "BG", "key": "BG" },
//     { "name": "INTERFACE", "key": "INTERFACE" },
//     { "name": "PM", "key": "PM" },
//     { "name": "DC", "key": "DC" },
//     { "name": "FS", "key": "FS" },
//     { "name": "DS", "key": "DS" },
//     { "name": "CS", "key": "CS" },
//     { "name": "LS", "key": "LS" }
//   ],
//   "rows": [
//     {
//       "UnitNo": "BCUEJ01130",
//       "UADM": "BCULA00875",
//       "TG": "BCUTA00720",
//       "BG": "BCUBA00245",
//       "INTERFACE": "BCUIA01467",
//       "PM": "BCUIA01467",
//       "DC": "BCUEJ01130",
//       "FS": "BCUIA01467",
//       "DS": "BCUEJ01130",
//       "CS": "BCUBA00245",
//       "LS": "BCUIA01467"
//     }
//   ]
// }
