import React, { useState } from "react";
import { useSelector } from "react-redux";
import * as svc from "../../api/traceabilityService";
import { Box, Button, TextField, Typography } from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import GetButtons from "../../../common/ModalButtons";
import { BELDetailsTable } from "./BELDetailsTable";
import { OEMDetailsTable } from "./OEMDetailsTable";
import { IGQAStatusTable } from "./IGQAStatusTable";
import { IG_QAQC_SCHEMA } from "../../../Schema/finalSchema";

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
    <Box sx={{ display: "flex", columnGap: 2, alignItems: "center" }}>
      <Typography>SMFIG REF NO: </Typography>
      <div className="w-[40vw] flex flex-col">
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
      </div>

      <div className="ml-2">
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
    </Box>
  );
};

const IgqaqcDetails = () => {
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
        const res = await svc.getSmfIgRefNoCompleteDetailsFn({
          modelId: ModelId,
          sbuId: sbuId,
          prodYear: prodYear,
          prodId: prodId,
          smfIgRefNo: searchText,
        });
        setMultiTableData(res?.data);
        console.log("resp ", res);
      } catch (error) {
        console.error(error);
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
        <div className="w-full p-4">
          {multiTableData?.materialDetails?.length > 0 ? (
            <BELDetailsTable rows={multiTableData?.materialDetails} />
          ) : null}
        </div>
        <div className="p-4">
          {multiTableData?.materialDetails?.length > 0 ? (
            <OEMDetailsTable rows={multiTableData?.materialDetails} />
          ) : null}
        </div>
        <div className="p-4">
          {multiTableData?.igqaDetails?.length > 0 ? (
            <IGQAStatusTable rows={multiTableData?.igqaDetails} />
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default IgqaqcDetails;
