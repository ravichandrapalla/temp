import {
  Container,
  FormControl,
  FormControlLabel,
  Modal,
  Radio,
  RadioGroup,
  Stack,
} from "@mui/material";
import React, { useState } from "react";
import { Box, TextField, Button } from "@mui/material";
import { useEffect } from "react";
import { getSearchOperatorDetails } from "../../../utils/traceabilityUrls";
import axios from "axios";
import TraceabilityBaseTable from "../Components/ui/TraceabilityBaseTable";
import { createColumnHelper } from "@tanstack/react-table";
import GetButtons from "../../common/ModalButtons";
import useDebounce from "../hooks/useDebounce";
import TrailLoading from "../../../animations/Loading animation blue.json";
import Lottie from "lottie-react";

const columnHelper = createColumnHelper();
const style = {
  width: "100%",
  height: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};
export const SearchOperator = ({
  onSearch,
  toggle,
  getDataCallBack,
  clearTableData,
}) => {
  const [searchText, setSearchText] = useState("");
  const debouncedValue = useDebounce(searchText, 500);

  const [error, setError] = useState("");

  const handleSearch = () => {
    getDataCallBack({ searchText });
  };
  useEffect(() => {
    if (!debouncedValue || error) {
      clearTableData();
      return;
    }
    getDataCallBack({ searchText });
  }, [debouncedValue]);
  useEffect(() => {
    setSearchText("");
    setError("");
  }, [toggle]);

  return (
    <Box sx={{ display: "flex", columnGap: 2 }}>
      <div className="w-[40vw] flex flex-col">
        <TextField
          //   {...register("serial")}
          label={`${
            toggle === "Number"
              ? "Enter Operator Number"
              : "Enter Operator Name"
          }`}
          value={searchText}
          fullWidth
          type={toggle === "Number" ? "number" : "text"}
          size="small"
          //   error={!!errors?.serial}
          //   helperText={errors?.serial?.message}
          onChange={(e) => {
            setSearchText(e.target.value);
            if (e.target.value.length < 6 && toggle === "Number") {
              setError("Operator Id should be atleast 6 char");
            } else if (toggle === "Name" && e.target.value.length < 2) {
              setError("Operator name should be atleast 2 chars");
            } else {
              setError("");
            }
          }}
          // onSelect={(e) => {
          //   e.target.select();
          // }}
        />
        {error && <p className="text-red-800 text-sm font-medium">{error}</p>}
      </div>

      <div className="ml-2">
        <Button
          variant="contained"
          onClick={handleSearch}
          sx={{ marginRight: "1rem" }}
          disabled={!!error}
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
        >
          Clear
        </Button>
      </div>
    </Box>
  );
};

const OperatorDetails = () => {
  const [toggle, setToggle] = useState("Number");
  const [tableData, setTableData] = useState(null);
  const [apiLoading, setApiLoading] = useState(false);
  const handleChange = (event) => {
    setToggle(event.target.value);
  };

  const getDataCallBack = async ({ searchText }) => {
    //api call
    const payload = {};
    if (toggle === "Number") {
      payload.operatorId = searchText;
    } else if (toggle === "Name") {
      payload.operatorName = searchText;
    }
    setApiLoading(true);
    try {
      const response = await axios.post(getSearchOperatorDetails, payload);
      setTableData(response?.data?.data);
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
      setTableData(null);
    } finally {
      setApiLoading(false);
    }
  };

  const columns = [
    columnHelper.accessor("staffNo", {
      header: "STAFF NO",
    }),
    columnHelper.accessor("operatorName", {
      header: "OPERATOR NAME",
    }),
    columnHelper.accessor("roleName", {
      header: "ROLE DESCRIPTION",
    }),
  ];
  useEffect(() => {
    setTableData(null);
  }, [toggle]);
  const clearTableData = () => {
    setTableData(null);
  };

  return (
    <Container maxWidth="xl">
      <FormControl sx={{ paddingBottom: "1rem" }}>
        <RadioGroup
          onChange={handleChange}
          value={toggle}
          aria-label="options"
          name="options"
          row
          sx={{ gap: 30 }}
        >
          <FormControlLabel
            label="Operator Staff Number"
            value="Number"
            control={<Radio />}
          />
          <FormControlLabel
            label="Operator Name"
            value="Name"
            control={<Radio />}
          />
        </RadioGroup>
      </FormControl>
      <SearchOperator
        toggle={toggle}
        getDataCallBack={getDataCallBack}
        clearTableData={clearTableData}
      />
      {tableData?.length && (
        <TraceabilityBaseTable
          title={`Operator Details`}
          columns={columns}
          data={tableData}
        />
      )}
      <Modal
        open={apiLoading}
        onClose={() => setApiLoading(false)}
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
      >
        <Box sx={style}>
          <Box sx={{ width: "10%" }}>
            <Lottie animationData={TrailLoading} size={2} loop={true} />
          </Box>
        </Box>
      </Modal>
    </Container>
  );
};

export default OperatorDetails;
