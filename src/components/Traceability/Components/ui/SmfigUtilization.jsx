import React, { useEffect, useState } from "react";
import useDebounce from "../../hooks/useDebounce";
import { Box, Button, TextField, Typography } from "@mui/material";
import axios from "axios";
import {
  getMaterialAndIgstoreMaindDetails,
  getSmfUtilizationDetails,
} from "../../../../utils/traceabilityUrls";
import { useSelector } from "react-redux";
import GetButtons from "../../../common/ModalButtons";
import { SmfUtilizationTable } from "./SmfUtilizationTable";

export const SearchPartNo = ({
  onSearch,
  toggle,
  getDataCallBack,
  clearTableData,
  selectedPartDesc,
  callTableDataApi,
}) => {
  const [searchText, setSearchText] = useState("");
  const debouncedValue = useDebounce(searchText, 500);

  const [error, setError] = useState("");

  const handleSearch = () => {
    // getDataCallBack({ searchText });
    callTableDataApi({ searchText });
  };
  useEffect(() => {
    if (!debouncedValue || error) {
      clearTableData();

      return;
    }
    getDataCallBack({ searchText });
  }, [debouncedValue]);

  return (
    <Box sx={{ display: "flex", columnGap: 2 }}>
      <div className="w-[20vw] flex flex-col">
        <TextField
          //   {...register("serial")}
          label={"Enter Part Number"}
          value={searchText}
          fullWidth
          type={toggle === "Number" ? "number" : "text"}
          size="small"
          //   error={!!errors?.serial}
          //   helperText={errors?.serial?.message}
          onChange={(e) => {
            setSearchText(e.target.value);
            if (
              e.target.value &&
              toggle === "Number" &&
              e.target.value.length != 12
            ) {
              setError("Part No should be 12 char");
            } else {
              setError("");
            }
          }}
          // onSelect={(e) => {
          //   e.target.select();
          // }}
        />
        {error && (
          <p className="text-red-800 text-sm font-medium mt-1 pl-2">{error}</p>
        )}
      </div>
      <div className="w-[50vw]">
        <TextField
          label="Part Description"
          size="small"
          fullWidth
          value={selectedPartDesc}
          disabled
        />
      </div>

      <div className="ml-2">
        <Button
          variant="contained"
          onClick={handleSearch}
          sx={{ marginRight: "1rem" }}
          disabled={!selectedPartDesc || !!error}
        >
          Search
        </Button>
        <Button
          color="error"
          variant="contained"
          onClick={() => {
            setSearchText("");
            clearTableData();
            setError("");
          }}
          disabled={!selectedPartDesc}
        >
          Clear
        </Button>
      </div>
    </Box>
  );
};

const SmfigUtilization = () => {
  const [partDescription, setPartDescription] = useState("");
  const [tableData, setTableData] = useState([]);
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const getData = async (props) => {
    const { searchText } = props;
    try {
      const payload = {
        belPartNo: searchText,
        sbuId: sbuId,
      };
      const response = await axios.post(
        getMaterialAndIgstoreMaindDetails,
        payload
      );
      if (response.data.Status == "OK") {
        setPartDescription(response.data.data[0].Description);
      }
    } catch (error) {
      setPartDescription("");
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
      console.log(error);
    } finally {
      setTableData([]);
    }
  };
  const getTableData = async (props) => {
    const { searchText } = props;
    try {
      const payload = {
        belPartNo: searchText,
        sbuId: sbuId,
      };
      const resp = await axios.post(getSmfUtilizationDetails, payload);
      setTableData(resp.data.data);
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
    }
  };
  const handleClearData = () => {
    setPartDescription("");
    setTableData([]);
  };
  return (
    <div className="flex flex-col">
      <Typography variant="h5" className="text-center">
        SMFIGREFNO UTILIZATION
      </Typography>
      <div className="flex items-center mt-1">
        <SearchPartNo
          getDataCallBack={getData}
          toggle="Number"
          selectedPartDesc={partDescription}
          clearTableData={handleClearData}
          callTableDataApi={getTableData}
        />
      </div>
      <div className="mt-2">
        <SmfUtilizationTable rows={tableData} />
      </div>
    </div>
  );
};

export default SmfigUtilization;
