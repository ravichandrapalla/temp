import {
  Container,
  FormControl,
  FormControlLabel,
  Link,
  Modal,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from "@mui/material";
import React, { useState } from "react";
import { Box, TextField, Button } from "@mui/material";
import { useEffect } from "react";
import {
  getSearchOperatorDetails,
  getSmfUtilizedAndNonUtilizedDetails,
} from "../../../utils/traceabilityUrls";
import axios from "axios";
import TraceabilityBaseTable from "../Components/ui/TraceabilityBaseTable";
import { createColumnHelper } from "@tanstack/react-table";
import GetButtons from "../../common/ModalButtons";
import useDebounce from "../hooks/useDebounce";
import TrailLoading from "../../../animations/Loading animation blue.json";
import Lottie from "lottie-react";
import { useSelector } from "react-redux";

const smfigRegex =
  /^(.+_.+_.+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]{24}_[0-9]{1,5})|(.+_.+_[0-9]{1,9})$|(\d+-\d+_[0-9]+_[0-9]+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]+_[0-9]+_[0-9]{1,9})|(\d+_[0-9]+_[0-9]+_[0-9]{1,9})$/;

const columnHelper = createColumnHelper();
const style = {
  width: "100%",
  height: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const LegendDetails = [
  { color: "orange", name: "IGQA Pending" },
  { color: "red", name: "IGQA Rejected" },
  { color: "cyan", name: "IGQA Approved" },
  { color: "yellow", name: "Not Consumed" },
  { color: "light-green", name: "Partially Consumed" },
  { color: "green", name: "Fully Consumed" },
];

// const getCorrespondingColor = (columnColor) => {

// }

const getBgColor = (parameter) => {
  switch (parameter) {
    case "yellow": {
      return "bg-yellow-500 rounded-full w-6 h-6";
    }
    case "green": {
      return "bg-green-500 rounded-full w-6 h-6";
    }
    case "light-green": {
      return "bg-green-300 rounded-full w-6 h-6";
    }
    case "orange": {
      return "bg-orange-500 rounded-full w-6 h-6";
    }
    case "cyan": {
      return "bg-cyan-500 rounded-full w-6 h-6";
    }
    case "red": {
      return "bg-red-500 rounded-full w-6 h-6";
    }
    default:
      "bg-gray-500 rounded-full w-6 h-6";
  }
};

export const SearchOperator = ({
  onSearch,
  toggle,
  getDataCallBack,
  clearTableData,
  partNo,
  partDescription,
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
      <div className="w-[70%] flex space-x-4">
        <div className="flex flex-col ">
          <TextField
            //   {...register("serial")}
            label={`${
              toggle === "PartNo" ? "Enter Bel part No" : "Enter SmfigRefNo"
            }`}
            value={searchText}
            fullWidth
            type={toggle === "Number" ? "number" : "text"}
            size="small"
            //   error={!!errors?.serial}
            //   helperText={errors?.serial?.message}
            onChange={(e) => {
              setSearchText(e.target.value);
              if (toggle === "PartNo" && e.target.value.length != 12) {
                setError("PartNo should be atleast 12 char");
              } else if (
                toggle === "Smfig" &&
                !smfigRegex.test(e.target.value)
              ) {
                setError("Invalid SmfigRefNo");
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
        {toggle === "Smfig" && (
          <div className="flex flex-col">
            <TextField
              //   {...register("serial")}
              label={"Part No"}
              value={partNo}
              fullWidth
              type={"text"}
              disabled
              size="small"
              //   error={!!errors?.serial}
              //   helperText={errors?.serial?.message}
              // onChange={(e) => {
              //   setSearchText(e.target.value);
              //   if (toggle === "PartNo" && e.target.value.length != 12) {
              //     setError("PartNo should be atleast 12 char");
              //   } else if (
              //     toggle === "Smfig" &&
              //     !smfigRegex.test(e.target.value)
              //   ) {
              //     setError("Invalid SmfigRefNo");
              //   } else {
              //     setError("");
              //   }
              // }}
              // onSelect={(e) => {
              //   e.target.select();
              // }}
            />
            {/* {error && (
              <p className="text-red-800 text-sm font-medium">{error}</p>
            )} */}
          </div>
        )}

        <div className="flex flex-col flex-1">
          <TextField
            //   {...register("serial")}
            label={"Part Description"}
            value={partDescription}
            fullWidth
            type={"text"}
            disabled
            size="small"
            //   error={!!errors?.serial}
            //   helperText={errors?.serial?.message}
            // onChange={(e) => {
            //   setSearchText(e.target.value);
            //   if (toggle === "PartNo" && e.target.value.length != 12) {
            //     setError("PartNo should be atleast 12 char");
            //   } else if (
            //     toggle === "Smfig" &&
            //     !smfigRegex.test(e.target.value)
            //   ) {
            //     setError("Invalid SmfigRefNo");
            //   } else {
            //     setError("");
            //   }
            // }}
            // onSelect={(e) => {
            //   e.target.select();
            // }}
          />
          {/* {error && <p className="text-red-800 text-sm font-medium">{error}</p>} */}
        </div>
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

const getRowColor = (row) => {
  if (row.consumptionStatus === "Consumed") return "#ffebee"; // red
  if (row.consumptionStatus === "Available") return "#e8f5e9"; // green
  return "#fff";
};

const SmfigrefNoDetails = () => {
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const [toggle, setToggle] = useState("PartNo");
  const [tableData, setTableData] = useState(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [selectedPartNo, setSelectedPartNo] = useState("");
  const [selectedPartDescription, setSelectedPartDescription] = useState("");
  const handleChange = (event) => {
    setToggle(event.target.value);
  };

  const getDataCallBack = async ({ searchText }) => {
    //api call
    const payload = {
      sbuId: sbuId,
    };
    if (toggle === "Smfig") {
      payload.smfIgRefNo = searchText;
    } else if (toggle === "PartNo") {
      payload.belPartNo = searchText;
    }
    setApiLoading(true);
    try {
      const response = await axios.post(
        getSmfUtilizedAndNonUtilizedDetails,
        payload
      );
      //   setTableData(response?.data?.data);
      if (toggle === "PartNo") {
        setSelectedPartNo(response?.data?.data[0].belPartNo || "No Data");
        setSelectedPartDescription(
          response?.data?.data[0].partDescription || "No Data"
        );
      } else if (toggle === "Smfig") {
        console.log("got partdes", response?.data?.data[0].partDescription);
        setSelectedPartNo(response?.data?.data[0].belPartNo || "No Data");
        setSelectedPartDescription(
          response?.data?.data[0].partDescription || "No Data"
        );
      }
      setTableData(
        response?.data?.data?.map((item) => ({
          ...item,
          rowColor: getRowColor(item),
        }))
      );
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
    columnHelper.accessor("smf", {
      header: "SMFIGREFNO",
      //   cell: ({ row, getValue }) => (
      //     <Box
      //       sx={{
      //         padding: 0,
      //         margin: 0,
      //         backgroundColor:
      //           row.original.consumptionStatus === "NOT_CONSUMED"
      //             ? "red"
      //             : "green",
      //       }}
      //     >
      //       {row.original.smf}
      //     </Box>
      //   ),
    }),
    columnHelper.accessor("igqaStatus", {
      header: "IGQA STATUS",
      // cell: ({ row, getValue }) => (
      //   <Box
      //     sx={{
      //       backgroundColor:
      //         row.original.igqaStatus === "P" ? "orange" : "green",
      //     }}
      //   >
      //     {row.original.igqaStatus}
      //   </Box>
      // ),
    }),
    columnHelper.accessor("originalQty", {
      header: "PACKAGE QTY",
      //   cell: ({ row, getValue }) => (
      //     <Box
      //       sx={{
      //         backgroundColor:
      //           row.original.consumptionStatus === "NOT_CONSUMED"
      //             ? "red"
      //             : "green",
      //       }}
      //     >
      //       {row.original.originalQty}
      //     </Box>
      //   ),
    }),
    columnHelper.accessor("sbuName", {
      header: "SBU",
      //   cell: ({ row, getValue }) => (
      //     <Box
      //       sx={{
      //         backgroundColor:
      //           row.original.consumptionStatus === "NOT_CONSUMED"
      //             ? "red"
      //             : "green",
      //       }}
      //     >
      //       {row.original.sbuName}
      //     </Box>
      //   ),
    }),
    columnHelper.accessor("totalConsumedQty", {
      header: "USED QTY",
      //   cell: ({ row, getValue }) => (
      //     <Box
      //       sx={{
      //         backgroundColor:
      //           row.original.consumptionStatus === "NOT_CONSUMED"
      //             ? "red"
      //             : "green",
      //       }}
      //     >
      //       {row.original.totalConsumedQty}
      //     </Box>
      //   ),
    }),
    columnHelper.accessor("consumptionStatus", {
      header: "CONSUMPTION STATUS",
      //   cell: ({ row, getValue }) => (
      //     <Box
      //       sx={{
      //         backgroundColor:
      //           row.original.consumptionStatus === "NOT_CONSUMED"
      //             ? "red"
      //             : "green",
      //       }}
      //     >
      //       {row.original.consumptionStatus}
      //     </Box>
      //   ),
    }),
  ];
  useEffect(() => {
    setTableData(null);
    setSelectedPartDescription("");
    setSelectedPartNo("");
  }, [toggle]);
  const clearTableData = () => {
    setTableData(null);
    setSelectedPartDescription("");
    setSelectedPartNo("");
  };

  return (
    <Container maxWidth="xl">
      <Typography variant="h4" className="text-center">
        SMFREFNO DETAILS
      </Typography>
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
            label="Bel Part No"
            value="PartNo"
            control={<Radio />}
          />
          <FormControlLabel
            label="Smfig Ref No"
            value="Smfig"
            control={<Radio />}
          />
        </RadioGroup>
      </FormControl>
      <SearchOperator
        toggle={toggle}
        getDataCallBack={getDataCallBack}
        clearTableData={clearTableData}
        partNo={selectedPartNo}
        partDescription={selectedPartDescription}
      />

      {tableData?.length && (
        <Box
          sx={{
            display: "flex",
            width: "100%",
            justifyContent: "flex-end",
            marginTop: "1rem",
            gap: 4,
          }}
        >
          {LegendDetails?.map((item) => (
            <div
              key={item.color}
              className="flex flex-col space-y-1 justify-center items-center rounded w-[160px]"
            >
              <div className={getBgColor(item?.color)}></div>
              <p className="tracking-wide font-semibold text-sm">
                {item?.name}
              </p>
            </div>
          ))}
        </Box>
      )}
      {tableData?.length && (
        <TraceabilityBaseTable
          title={`Operator Details`}
          columns={columns}
          data={tableData}
          customBg={true}
          defaultPageSize={10}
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

export default SmfigrefNoDetails;
