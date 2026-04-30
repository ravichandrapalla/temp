import React, { useState } from "react";
import { useSelector } from "react-redux";
import * as svc from "../../api/traceabilityService";
import { Box, Button, TextField, Typography } from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import GetButtons from "../../../common/ModalButtons";

import { IG_QAQC_SCHEMA } from "../../../Schema/finalSchema";
import axios from "axios";
import { getUnitDetailsBySmfIgRefNo } from "../../../../utils/traceabilityUrls";
import TraceabilityDetailsTable from "./TraceabilityDetailsTable";

export const SearchSmfigRef = ({ getDataCallBack, clearTableData }) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm({
    resolver: yupResolver(IG_QAQC_SCHEMA),
    defaultValues: {
      searchText: "",
    },
    mode: "onChange",
  });

  const [error, setError] = useState("");

  const handleSearch = (data) => {
    getDataCallBack({ searchText: data.searchText });
  };

  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        columnGap: 4,
        rowGap: 2,
        // justifyContent: "center",
        alignItems: "center",
      }}
    >
      <h1 className="text-lg font-bold">BOTTOM UP TRACEABILITY</h1>
      <div className="w-[50vw] flex">
        <Controller
          name="searchText"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label={"Enter SMFIGREF Number"}
              fullWidth
              type="text"
              value={field.value ?? ""}
              size="small"
              error={!!errors.searchText}
              helperText={errors?.searchText?.message}
              // onChange={(e) => setValue("searchText", e.target.value)}
            />
          )}
        />
        <div className="ml-2 flex">
          <Button
            variant="contained"
            onClick={handleSubmit(handleSearch)}
            sx={{ marginRight: "1rem" }}
            disabled={!!error || !!errors.searchText}
          >
            Search
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => {
              setValue("searchText", ""); // Reset form value
              clearTableData();
              setError("");
            }}
          >
            Clear
          </Button>
        </div>
      </div>
    </Box>
  );
};

const BottomUpTraceability = () => {
  const [multiTableData, setMultiTableData] = useState({});
  const ModelId = useSelector(
    (state) => state.login?.login?.modelName?.ModelId
  );
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const prodYear = useSelector((state) => state.login?.login?.prodYear);
  const prodId = useSelector(
    (state) => state.productionDetails.productionDetails.activeProcessDetails
  );

  const handleGetData = ({ searchText }) => {
    async function getSmfigFulldData() {
      try {
        const res = await axios.post(getUnitDetailsBySmfIgRefNo, {
          smfIgRefNo: searchText,
        });
        setMultiTableData(res?.data);
      } catch (error) {
        setMultiTableData({});
        const { msgHeader, msg, msgType } =
          error.response?.data?.ShowMessage || {};
        modal.show({
          header: msgHeader || "Error",
          msg: msg || "Validation failed",
          status: "error",
          footer: <GetButtons btnCode={msgType} />,
        });
      }
    }
    getSmfigFulldData();
  };

  return (
    <div className="flex flex-col">
      <div className="h-[8vh] flex items-start justify-start">
        <SearchSmfigRef
          getDataCallBack={handleGetData}
          clearTableData={() => setMultiTableData({})}
        />
      </div>

      <div className="w-full flex flex-col gap-4 align-super">
        <TraceabilityDetailsTable tableHeader="" rows={[]} />
      </div>
    </div>
  );
};
export default BottomUpTraceability;
