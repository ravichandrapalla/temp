import React, { useState, useEffect } from "react";
import { Box, Button, TextField, Typography } from "@mui/material";
import axios from "axios";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { getUnitHistoryDetails } from "../../../../utils/traceabilityUrls";
import GetButtons from "../../../common/ModalButtons";
import { ProductionDetailsTable } from "./ProductionDetailsTable";
import { useSelector } from "react-redux";
import ProductionReworkReplacement from "./ProductionReworkReplacement";
import UnitAssociations from "./UnitAssociations/UnitAssociations";

import { traceabilityPcbNoVal } from "../../../Schema/finalSchema";

export const SearchPcb = ({
  onSearch,
  toggle,
  getDataCallBack,
  clearTableData,
}) => {
  const {
    control,
    handleSubmit,
    register,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm({
    resolver: yupResolver(traceabilityPcbNoVal),
    defaultValues: {
      pcbNo: "",
    },
    mode: "onChange",
  });

  const [searchText, setSearchText] = useState("");
  const [error, setError] = useState("");

  const handleSearch = (data) => {
    getDataCallBack({ searchText: watch("pcbNo") });
  };

  return (
    <Box sx={{ display: "flex", columnGap: 2, alignItems: "center" }}>
      <Typography>Unit History: </Typography>
      <div className="w-[40vw] flex flex-col">
        <Controller
          name="pcbNo"
          control={control}
          render={({ field }) => (
            <TextField
              // {...register("pcbNo")}
              {...field}
              label={"Enter Unit Number"}
              fullWidth
              type="text"
              size="small"
              value={field.value ?? ""}
              error={!!errors.pcbNo}
              helperText={errors?.pcbNo?.message}
              onChange={(e) => {
                // if (!needCapital && type !== "number") {
                //   field.onChange(e.target.value.trim());
                //   return;
                // }

                field.onChange(e.target.value.toUpperCase().trim());
              }}
            />
          )}
        />
      </div>

      <div className="ml-2">
        <Button
          variant="contained"
          onClick={handleSubmit(handleSearch)} // Trigger validation on submit
          sx={{ marginRight: "1rem" }}
          disabled={!!error || !!errors.searchText}
        >
          Search
        </Button>
        <Button
          color="error"
          variant="contained"
          onClick={() => {
            setSearchText("");
            setValue("searchText", ""); // Reset form value
            clearTableData();
            reset();
            setError("");
          }}
        >
          Clear
        </Button>
      </div>
    </Box>
  );
};

const UnitHistory = () => {
  const [unitHistoryData, setUnitHistoryData] = useState({});
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const ModelId = useSelector(
    (state) => state.login?.login?.modelName?.ModelId
  );
  const prodYear = useSelector((state) => state.login?.login?.prodYear);

  const clearTableData = () => {
    setUnitHistoryData({});
  };

  const getData = async (props) => {
    const { searchText } = props;
    const payload = {
      pcbNo: searchText,
      sbuId: sbuId,
      modelId: ModelId,
      prodYear: prodYear,
    };
    try {
      const response = await axios.post(getUnitHistoryDetails, payload);
      if (response.data.Status === "OK") {
        setUnitHistoryData(response?.data?.data);
      }
    } catch (error) {
      const { msgHeader, msg, msgType } =
        error.response?.data?.ShowMessage || {};

      modal.show({
        header: msgHeader || "Error",
        msg: msg || "UnKnown Error",
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
    }
  };

  return (
    <Box>
      <SearchPcb getDataCallBack={getData} clearTableData={clearTableData} />
      <div className="flex flex-col space-y-16">
        <ProductionDetailsTable
          rows={unitHistoryData?.productionDetails}
          clearTableData={clearTableData}
        />
        <UnitAssociations
          rows={unitHistoryData?.unitAssociations}
          clearTableData={clearTableData}
        />
        <ProductionReworkReplacement
          rows={unitHistoryData?.reworkDetails}
          clearTableData={clearTableData}
        />
      </div>
    </Box>
  );
};

export default UnitHistory;
