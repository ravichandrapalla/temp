// export default QAComponent;
import React, { useEffect, useState, useRef } from "react";
import "./QAComponent.css"; // Import the CSS for styling
import axios from "axios";
import { useSelector } from "react-redux";
import { approveIgqaStatus, getIgqaInfoUpdatedApi } from "../../utils/url";
import {
  Box,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  Typography,
  IconButton,
  Stack,
  Grid,
  FormControl,
  RadioGroup,
  Radio,
  Snackbar,
  useMediaQuery,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import { FormControlLabel } from "@mui/material";
import { Check, Cross, TicketCheck, X } from "lucide-react";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller } from "react-hook-form";
import AppModal from "../common/AppModal";
import MuiNotification from "../common/MuiNotification";
import MuiCustomSuccessModal from "../common/MuiCustomSuccessModal";
import clsx from "clsx";
import GetButtons from "../common/ModalButtons";

const schema = yup.object({
  "BEL PART NUMBER": yup.string().required(),
  "PART DESCRIPTION": yup.string(),
  "MPN NUMBER": yup.string(),
  "BATCH NUMBER": yup.string(),
  "DATE CODE": yup.string(),
  OEM: yup.string(),
  "SALEORDER NUMBER": yup.mixed().nullable(),
  "PURCHASEORDER NUMBER": yup.string(),
  QUANTITY: yup.string(),
  "GR NUMBER": yup.string(),
  "GR DATE": yup.string(),
  Manufacturer: yup.string(),
  "OPERATOR ID": yup.string(),
  "GENERATED DATE": yup.string(),
  "BASE REF NO": yup.string(),
  COC: yup.string(),
  Remarks: yup.string().required("This field is needed"),
  MPNNoStatus: yup.string(),
  BatchStatus: yup.string(),
  DateCodeStatus: yup.string(),
  OEMStatus: yup.string(),
  COCStatus: yup.string(),
  smrefStatus: yup.string(),
});

const dataToMap = [
  { label: "MPN NUMBER", value: "" },
  { label: "BATCH NUMBER", value: "" },
  { label: "DATE CODE", value: "" },
  { label: "OEM", value: "" },
  { label: "COC", value: " " },
  // Add other values here if needed beyond the first 5
];

function QAComponent() {
  const isHd = useMediaQuery("(max-width:1337px)");
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState({});
  const [SMFIGRefNo, setSMFIGRefNo] = useState("");
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [validSmfrigNo, setValidSmfrigNo] = useState(false);
  // const [sbuId, setSbuId] = useState('');

  const [checkBoxStateData, setCheckBoxStateData] = useState({
    MPNNoStatus: null,
    BatchStatus: null,
    DateCodeStatus: null,
    OEMStatus: null,
    COCStatus: null,
  });
  const [buttonsEnabled, setButtonsEnabled] = useState(false);
  // { label: "MPN NUMBER", key: "MPNNoStatus", value: null },
  // { label: "BATCH NUMBER", key: "BatchStatus", value: null },
  // { label: "DATE CODE", key: "DateCodeStatus", value: null },
  // { label: "OEM", key: "OEMStatus", value: null },
  // { label: "COC", key: "COCStatus", value: null },
  const [error, setError] = useState("");
  const [details, setDetails] = useState([]);
  const [checked, setChecked] = useState({}); // { rowIndex: 'approve' | 'reject' | null }
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [errorIGQA, setErrorIGQA] = useState(null);
  const [loadingIGQA, setloadingIGQA] = useState(true);
  const [results, setResults] = useState({}); // Use object for storing Y/N
  const [status, setStatus] = useState("N"); // Initial status is 'N'
  const [remarks, setRemarks] = useState("");
  const [acceptance, setAcceptance] = useState("N");
  const lastScannedRef = useRef(null);

  const {
    handleSubmit,
    register,
    formState: { errors },
    getValues,
    setValue,
    reset,
    watch,
    control,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      "BEL PART NUMBER": " ",
      "PART DESCRIPTION": " ",
      "MPN NUMBER": " ",
      "BATCH NUMBER": " ",
      "DATE CODE": " ",
      OEM: " ",
      "SALEORDER NUMBER": " ",
      "PURCHASEORDER NUMBER": " ",
      QUANTITY: " ",
      "GR NUMBER": " ",
      "GR DATE": " ",
      "OPERATOR ID": " ",
      "GENERATED DATE": " ",
      "BASE REF NO": " ",
      Manufacturer: " ",
      COC: "VERIFIED & UPLOAD",
      Remarks: " ",
      MPNNoStatus: null,
      BatchStatus: null,
      DateCodeStatus: null,
      OEMStatus: null,
      COCStatus: null,
      smrefStatus: " ",
    },
    mode: "onChange",
  });
  const MPNNoStatus = watch("MPNNoStatus");
  const BatchStatus = watch("BatchStatus");
  const DateCodeStatus = watch("DateCodeStatus");
  const OEMStatus = watch("OEMStatus");
  const COCStatus = watch("COCStatus");
  const baseRef = watch("BASE REF NO");
  const smRefStatus = watch("smrefStatus");
  const remarksToSend = watch("Remarks");

  const baseRefno =
    details.find((item) => item[0] === "MPN NUMBER")?.[1] || "N/A";
  const partNumber =
    details.find((item) => item[0] === "BEL PART NUMBER")?.[1] || "N/A";
  const partDescription =
    details.find((item) => item[0] === "PART DESCRIPTION")?.[1] || "N/A";
  const quantity = details.find((item) => item[0] === "QUANTITY")?.[1] || "N/A";
  const manufacturer = details.find((item) => item[0] === "OEM")?.[1] || "N/A";
  const poNumber =
    details.find((item) => item[0] === "PURCHASEORDER NUMBER")?.[1] || "N/A";
  const grNumber =
    details.find((item) => item[0] === "GR NUMBER")?.[1] || "N/A";
  const grDate = details.find((item) => item[0] === "GR DATE")?.[1] || "N/A";
  const batchCode =
    details.find((item) => item[0] === "BATCH NUMBER")?.[1] || "N/A";
  const dateCode =
    details.find((item) => item[0] === "DATE CODE")?.[1] || "N/A";

  // const allApproved =
  //   dataToMap.length > 0 &&
  //   dataToMap.every((obj, idx) => checked[obj.label] === "Y");
  // const anyRejected = dataToMap.some((_, idx) => checked[idx] === "N");

  const isLoggedIn = useSelector((state) => state.login.isLoggedIn); // Accessing isLoggedIn
  const sbuId = useSelector((state) => state.login.sbuId);
  const staffNo = useSelector((state) => state.login.StaffNo);

  // const handleSubmit = (e) => {
  //   e.preventDefault();

  //   // Simulate submitting the form data (replace with your actual submission logic)
  //   console.log('SMF/IG RefNo submitted:', SMFIGRefNo);
  //   console.log('Reject:', reject);
  //   setError(''); // Clear any previous errors on successful submission.
  //   SetSMFIGRefNo(''); // Clear the input after submission
  // };
  const handleBarcodeScan = () => {
    // In a real app, use a barcode scanner library
    // For now, we'll just use the input field's value
    fetchDetails(SMFIGRefNo);
  };
  const valiateLogic = (str) => {
    return /^(.+_.+_.+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]{24}_[0-9]{1,5})|(.+_.+_[0-9]{1,9})$|(\d+-\d+_[0-9]+_[0-9]+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]+_[0-9]+_[0-9]{1,9})|(\d+_[0-9]+_[0-9]+_[0-9]{1,9})$/.test(
      str
    );
  };
  const handleInputChange = (e) => {
    const validation = valiateLogic(e.target.value);
    setValidSmfrigNo(validation);

    setSMFIGRefNo(e.target.value);
  };
  const localButtonState = Object.values(checkBoxStateData).reduce((acc, e) => {
    if (e === "Y" || e === "N") return acc + 1;
    return acc;
  }, 0);

  const fetchDetails = async (SMFIGRefNo) => {
    setLoading(true);

    const obj = {
      SMFIGRefNo: SMFIGRefNo,
      SbuId: sbuId,
      curProcess: "QA",
    };
    //   {
    //     "Status": "OK",
    //     "PartNo": "400800828779",
    //     "Data": {
    //         "SBUId": "1",
    //         "Acceptance": null,
    //         "Batch": null,
    //         "Remarks": null,
    //         "DateCode": null,
    //         "OEM": null,
    //         "COC": null,
    //         "SMFMainRefNo": "005r339AdwJgwmk4byCuQyT7",
    //         "MPNNo": null
    //     },
    //     "SaleOrder": null,
    //     "GrNo": "5003251163",
    //     "MPNNo": "P2A-47R-J",
    //     "mfg": "KRISH ELECTRO TECHNOLOGIES PVT. LTD",
    //     "GRDate": "2022-01-08",
    //     "Batch": "214820",
    //     "DateCode": "2150",
    //     "OEM": "PRECISION ELECTRONIC",
    //     "UserID": null,
    //     "CoC": null,
    //     "Qty": "10000.0",
    //     "PartDescription": "RESISTOR WWG 47? ±5% 2.5W ±200PPM",
    //     "PurchaseOrderNo": "4000251587"
    // }
    try {
      //'http://172.193.8.251:8088/PreProduction/getSMFIGRefNoDetails'
      const response = await axios.post(getIgqaInfoUpdatedApi, obj);
      //const response = await fetch(apiUrl);

      if (response.data.Status === "OK") {
        const unEditableData = {
          "BASE REF NO": response.data.SMFMainRefNo,
          "BEL PART NUMBER": response.data.PartNo,
          "GR NUMBER": response.data.GrNo,
          "GR DATE": response.data.GRDate,
          "BATCH NUMBER": response.data.Batch,
          "DATE CODE": response.data.DateCode,
          OEM: response.data.OEM,
          CoC: response.data.CoC || "VERIFIED & UPLOAD",
          QUANTITY: response.data.Qty,
          "PART DESCRIPTION": response.data.PartDescription,
          "PURCHASEORDER NUMBER": response.data.PurchaseOrderNo,
          "MPN NUMBER": response.data.MPNNo,
          Manufacturer: response.data.mfg,
        };
        const editableData = {
          MPNNoStatus: response.data.data.MPNNo,
          BatchStatus: response.data.data.Batch,
          DateCodeStatus: response.data.data.DateCode,
          OEMStatus: response.data.data.OEM,
          COCStatus: response.data.data.COC,
          Remarks: response.data.data.Remarks,
          smrefStatus: response.data.data.Acceptance,
        };
        const ButtonState = [
          MPNNoStatus,
          BatchStatus,
          DateCodeStatus,
          OEMStatus,
          COCStatus,
        ].some((val) => val === "Y" || "N");

        setButtonsEnabled(ButtonState);

        Object.entries(unEditableData).forEach(([key, value]) => {
          setValue(key, value);
        });
        Object.entries(editableData).forEach(([key, value]) => {
          setValue(key, value);
        });
        const baseRef = watch("BASE REF NO");

        // setDetails(response.data.Data);

        // const [columns, ...data] = response.data.Data;
        // console.log("columns -->", data);
        // const formattedData = data.forEach((arr) => {
        //   const [key, value] = arr;
        //   setValue(key, value);
        //   console.log("setting values --> ", key, value);
        //   // return { [arr[0]]: arr[1] };
        // });
        // console.log("vallllues --->", { formattedData });

        // // Auto-check approve/reject for all parts
        // let newChecked = {};
        // console.log(details[0] + " " + details[0]);
        // res.dataToMap.forEach((part, idx) => {
        //   if (part[1]) {
        //     newChecked[idx] = "approve";
        //   } else {
        //     newChecked[idx] = "reject";
        //   }
        // });
        // setChecked(newChecked);
      } else {
        setErrorIGQA("Error fetching prod years: " + response.data.Message);
      }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      const newState = {
        message: {
          header: msgHeader,
          body: msg,
          buttonCode: msgType,
        },
      };
      reset();
      setCheckBoxStateData({});
      setPopupMsg(newState);
      setModalOpen(true);
      setSMFIGRefNo("");
      // setErrorIGQA(error.message);
    } finally {
      setloadingIGQA(false);
    }
  };

  const handleCheckbox = (rowIdx, type, row) => {
    setChecked((prev) => ({
      ...prev,
      [rowIdx]: prev[rowIdx] === type ? null : type,
    }));
  };

  const handleButtonSubmit = async (action) => {
    if (!getValues("OEM")?.trim()) {
      modal.show({
        header: "Error",
        msg: "OEM field is Empty",
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
      return;
    }
    const payload = {
      SMFIGRefNo: SMFIGRefNo,
      SbuId: sbuId,
      StaffNo: Number(staffNo),
      Active: action === "approve" ? "Y" : "N",
      Status: Object.values(checkBoxStateData).find((V) => V === "N")
        ? "N"
        : "Y",
      Acceptance: Object.values(checkBoxStateData).find((V) => V === "N")
        ? "N"
        : "Y",
      Batch: checkBoxStateData.BatchStatus,
      Remarks: getValues().Remarks,
      DateCode: checkBoxStateData.DateCodeStatus,
      OEM: checkBoxStateData.OEMStatus,
      COC: checkBoxStateData.COCStatus,
      MPNNo: checkBoxStateData.MPNNoStatus,
    };

    try {
      const resp = await axios.post(approveIgqaStatus, payload);
      if (resp.data.Status == "OK") {
        const { msgHeader, msg, msgType } = resp.data.ShowMessage;
        lastScannedRef.current = SMFIGRefNo;

        setSuccessMessage({ msgHeader, msg, msgType });

        setCheckBoxStateData({});
      }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;

      const newState = {
        message: {
          header: msgHeader,
          body: msg,
          buttonCode: msgType,
        },
      };

      setCheckBoxStateData({});
      setPopupMsg(newState);
      setModalOpen(true);
    } finally {
      setSMFIGRefNo("");
      reset();
    }
  };
  const handleReject = async () => {
    setSubmitLoading(true);
    try {
      await sendResultToBackend({ action: "reject", details, checked });
      handleClear();
    } finally {
      setSubmitLoading(false);
    }
  };
  const handleClear = () => {
    setSMFIGRefNo("");
    // setDetails([]);
    // setChecked({});
    // setRemarks("");
    setCheckBoxStateData({});
    reset();
  };
  const handleChange = (event) => {
    const newRemarks = event.target.value;
    setRemarks(newRemarks);

    // Update status based on whether there's text in the field
    setStatus(newRemarks.trim() !== "" ? "Y" : "N");
  };
  const getPartLabels = (parameter, value, idx) => {
    switch (idx) {
      case 0:
        parameter = "MPN";
        value = baseRefno;
        break;
      case 1:
        parameter = "Batch Code";
        value = batchCode;
        break;
      case 2:
        parameter = "Date Code";
        value = dateCode;
        break;
      case 3:
        parameter = "OEM Name ";
        value = manufacturer;
        break;
      case 4:
        parameter = "COC Details";
        value = "N/A";
        break;
    }
  };

  const editableDynamicKeys = [
    { label: "MPN NUMBER", key: "MPNNoStatus", value: null },
    { label: "BATCH NUMBER", key: "BatchStatus", value: null },
    { label: "DATE CODE", key: "DateCodeStatus", value: null },
    { label: "OEM", key: "OEMStatus", value: null },
    { label: "COC", key: "COCStatus", value: null },
  ];

  const getIsChecked = (key) => {
    switch (key) {
      case "MPNNoStatus": {
        return MPNNoStatus;
      }
      case "BatchStatus": {
        return BatchStatus;
      }
      case "DateCodeStatus": {
        return DateCodeStatus;
      }
      case "OEMStatus": {
        return OEMStatus;
      }
      case "COCStatus": {
        return COCStatus;
      }
    }
  };

  return (
    <div className="pt-2 h-[calc(100vh-100px)] overflow-hidden flex flex-col justify-start items-center w-full">
      <h2 className="tracking-wider text-2xl font-bold pt-2">
        INWARD GOODS QUALITY ASSURANCE
      </h2>
      <div className="flex w-[70%] items-center mt-3 ">
        <div className="w-full flex items-center space-x-4 ">
          <p className="text-2xl">SMFIGREF NO : </p>

          <TextField
            //  ref={barcodeInputRef}
            label="SMF IG REF No."
            type="text"
            value={SMFIGRefNo}
            onChange={handleInputChange}
            placeholder="Enter SMF IG REF No."
            variant="outlined" // Or "filled" or any other variant
            // fullWidth // Optional: Makes the TextField take up the full width of its container
            sx={{
              width: "70%",
              "& .MuiInputBase-root": {
                height: isHd ? 40 : 50,
              },
              "& .MuiFormLabel-root": {
                top: isHd ? "-6px" : "",
              },
            }}
          />
        </div>

        <div className="p-4 flex">
          <Button
            variant="contained"
            onClick={handleBarcodeScan}
            sx={{ mr: 1 }}
            disabled={!validSmfrigNo}
          >
            Scan
          </Button>
          <Button
            variant="outlined"
            className="text-white focus:text-blue-600 focus:bg-white focus:border-blue-700"
            onClick={handleClear}
            sx={{
              "&:hover": {
                color: "white",
              },
            }}
          >
            Clear
          </Button>
        </div>
      </div>

      <div className={clsx("w-[90%] flex justify-between", !isHd && "mt-1 ")}>
        {smRefStatus === null && (
          <div className="flex items-center">
            QA Status :{" "}
            <div className="bg-orange-400 px-2 py-1 rounded ml-4">
              <em className="P-4  text-white">PENDING</em>
            </div>
          </div>
        )}
        {smRefStatus?.trim() ? (
          <div className="flex items-center">
            QA Status :{" "}
            {getValues().smrefStatus === "Y" && (
              <div className="bg-green-600 px-2 py-1 ml-4 rounded">
                <em className="P-4  text-white">APPROVED</em>
              </div>
            )}
            {getValues().smrefStatus === "N" && (
              <div className="bg-red-600 px-2 py-1 ml-4 rounded">
                <em className="P-4  text-white">REJECTED</em>
              </div>
            )}
            {/* {getValues().smrefStatus === null && baseRef.trim() && (
              <div className="bg-gray-600 px-2 py-1 rounded ml-4">
                <em className="P-4  text-white">PENDING</em>
              </div>
            )} */}
          </div>
        ) : (
          <div></div>
        )}

        <p className="">
          Last Scanned : <em className="font-bold">{lastScannedRef.current}</em>
        </p>
      </div>
      {baseRef.trim() && (
        <>
          <Box
            sx={{
              marginTop: isHd ? "0.5rem" : "0.5rem",
              width: "90%",
              display: "flex",
              flexWrap: "wrap",
              position: "relative",
            }}
          >
            <Typography variant="subtitle1" gutterBottom></Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={6}>
                <TextField
                  label="Base Refno"
                  // value={baseRefno}
                  {...register("BASE REF NO")}
                  disabled
                  fullWidth
                  variant="outlined"
                  sx={{
                    // width: "40%",

                    "& .MuiInputBase-root": {
                      height: isHd ? 30 : 40,
                      fontSize: isHd ? "0.8rem" : "1rem",
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={6}>
                <TextField
                  label="Part Number"
                  // value={partNumber}
                  {...register("BEL PART NUMBER")}
                  disabled
                  fullWidth
                  variant="outlined"
                  sx={{
                    // width: "40%",
                    "& .MuiInputBase-root": {
                      height: isHd ? 30 : 40,
                      fontSize: isHd ? "0.8rem" : "1rem",
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={6}>
                <TextField
                  label="Part Description"
                  // value={partDescription}
                  {...register("PART DESCRIPTION")}
                  disabled
                  fullWidth
                  variant="outlined"
                  sx={{
                    // width: "80%",
                    "& .MuiInputBase-root": {
                      height: isHd ? 30 : 40,
                      fontSize: isHd ? "0.8rem" : "1rem",
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={6}>
                <TextField
                  label="Quantity"
                  // value={quantity}
                  {...register("QUANTITY")}
                  disabled
                  fullWidth
                  variant="outlined"
                  sx={{
                    // width: "40%",
                    "& .MuiInputBase-root": {
                      height: isHd ? 30 : 40,
                      fontSize: isHd ? "0.8rem" : "1rem",
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={6}>
                <TextField
                  label="Manufacturer"
                  // value={manufacturer}
                  {...register("Manufacturer")}
                  disabled
                  fullWidth
                  variant="outlined"
                  sx={{
                    // width: "40%",
                    "& .MuiInputBase-root": {
                      height: isHd ? 30 : 40,
                      fontSize: isHd ? "0.8rem" : "1rem",
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={6}>
                <TextField
                  label="PO Number"
                  // value={poNumber}
                  {...register("PURCHASEORDER NUMBER")}
                  disabled
                  fullWidth
                  variant="outlined"
                  sx={{
                    // width: "40%",
                    "& .MuiInputBase-root": {
                      height: isHd ? 30 : 40,
                      fontSize: isHd ? "0.8rem" : "1rem",
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={6}>
                <TextField
                  label="GR Number"
                  // value={grNumber}
                  {...register("GR NUMBER")}
                  disabled
                  fullWidth
                  variant="outlined"
                  sx={{
                    // width: "40%",
                    "& .MuiInputBase-root": {
                      height: isHd ? 30 : 40,
                      fontSize: isHd ? "0.8rem" : "1rem",
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={6}>
                <TextField
                  label="GR Date"
                  // value={grDate}
                  {...register("GR DATE")}
                  disabled
                  fullWidth
                  variant="outlined"
                  sx={{
                    width: "100%",
                    "& .MuiInputBase-root": {
                      height: isHd ? 30 : 40,
                      fontSize: isHd ? "0.8rem" : "1rem",
                    },
                  }}
                />
              </Grid>
            </Grid>
          </Box>
          {editableDynamicKeys.length > 0 && (
            <Box
              sx={{
                width: "90%",
                paddingTop: "0.5rem",
                marginTop: isHd ? "0.2rem" : "0.2rem",
              }}
            >
              <Typography variant="subtitle1" gutterBottom>
                Part Details
              </Typography>
              <TableContainer component={Paper} sx={{ border: "none" }}>
                <Table size="small">
                  <TableHead className="bg-[#367f5780] ">
                    <TableRow
                      sx={{
                        padding: isHd ? "0px" : "0.2rem",
                      }}
                    >
                      <TableCell
                        sx={{
                          padding: isHd ? "0px" : "0.2rem",
                          paddingLeft: "1rem",
                          fontSize: isHd ? "" : "1rem",
                          color: "white",
                        }}
                      >
                        Parameter
                      </TableCell>
                      {/* <TableCell>Value</TableCell> */}
                      <TableCell
                        sx={{
                          padding: isHd ? "0px" : "0.2rem",
                          paddingLeft: "0px",
                          fontSize: isHd ? "" : "1rem",
                          color: "white",
                        }}
                      >
                        Approve
                      </TableCell>
                      <TableCell
                        sx={{
                          padding: isHd ? "0px" : "0.2rem",
                          paddingLeft: "0px",
                          fontSize: isHd ? "" : "1rem",
                          color: "white",
                        }}
                      >
                        Reject
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody
                    sx={{
                      "& .MuiTableRow-root css-ydfmm6-MuiTableRow-root": {
                        padding: "0px",
                      },
                    }}
                  >
                    {editableDynamicKeys.map((obj, idx) => {
                      // let parameter, value;

                      return (
                        <TableRow
                          key={obj.label}
                          sx={{
                            "& .MuiTableRow-root css-ydfmm6-MuiTableRow-root": {
                              padding: isHd ? "0px" : "0.2rem",
                            },
                            "& .MuiTableCell-root MuiTableCell-body MuiTableCell-alignLeft MuiTableCell-sizeSmall css-he3sll-MuiTableCell-root":
                              {
                                paddingTop: isHd ? "0px" : "0.2rem",
                                paddingBottom: isHd ? "0px" : "0.2rem",
                              },
                          }}
                        >
                          {/* <TableCell>{parameter}</TableCell> */}
                          <TableCell variant="body">
                            <TextField
                              label={obj.label}
                              // value={row.value || ""} // Assuming 'row' object contains the value
                              // onChange={(e) =>
                              //   handleInputChange(row.label, e.target.value)
                              // }
                              {...register(obj.label)}
                              disabled
                              fullWidth
                              variant="outlined"
                              sx={{
                                padding: isHd ? "0.1rem" : "0.2rem",
                                width: "40%",
                                "& .MuiInputBase-root": {
                                  height: isHd ? 30 : 40,
                                  fontSize: isHd ? "0.8rem" : "1rem",
                                },
                              }}
                              // label={row.parameter}
                            />
                          </TableCell>

                          <TableCell
                            align="left"
                            sx={{
                              padding: "0",
                              "& .MuiTableCell-root MuiTableCell-body ": {
                                paddingTop: "0",
                                paddingBottom: "0",
                              },
                            }}
                          >
                            <Checkbox
                              sx={{
                                padding: "0",
                                "& .MuiTableCell-root MuiTableCell-body ": {
                                  paddingTop: "0",
                                  paddingBottom: "0",
                                },
                              }}
                              defaultChecked={getIsChecked(obj.key) === "Y"}
                              checked={
                                getIsChecked(obj.key) === "Y" ||
                                checkBoxStateData?.[obj.key] === "Y"
                              }
                              disabled={
                                checkBoxStateData?.[obj.key] === "N" ||
                                getIsChecked(obj.key) === "N"
                              }
                              color="success"
                              onChange={(event) => {
                                if (event.target.checked) {
                                  setCheckBoxStateData((prev) => {
                                    return { ...prev, [obj.key]: "Y" };
                                  });
                                } else {
                                  setCheckBoxStateData((prev) => {
                                    return { ...prev, [obj.key]: null };
                                  });
                                }
                              }}
                            />
                          </TableCell>
                          <TableCell
                            align="left"
                            sx={{
                              padding: "0",
                              "& .MuiTableCell-root MuiTableCell-body ": {
                                paddingTop: "0",
                                paddingBottom: "0",
                              },
                            }}
                          >
                            <Checkbox
                              sx={{
                                padding: "0",
                                "& .MuiTableCell-root MuiTableCell-body ": {
                                  paddingTop: "0",
                                  paddingBottom: "0",
                                },
                              }}
                              defaultChecked={getIsChecked(obj.key) === "N"}
                              checked={
                                checkBoxStateData?.[obj.key] === "N" ||
                                getIsChecked(obj.key) === "N"
                              }
                              disabled={
                                checkBoxStateData?.[obj.key] === "Y" ||
                                getIsChecked(obj.key) === "Y"
                              }
                              color="error"
                              onChange={(event) => {
                                if (event.target.checked) {
                                  setCheckBoxStateData((prev) => {
                                    return { ...prev, [obj.key]: "N" };
                                  });
                                } else {
                                  setCheckBoxStateData((prev) => {
                                    return { ...prev, [obj.key]: null };
                                  });
                                }
                              }}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box sx={{ paddingTop: "1rem" }}>
                <TextField
                  id="remarks"
                  label="Remarks"
                  multiline
                  rows={1} // Adjust the number of visible rows as needed
                  // value={remarks}
                  // onChange={handleChange}
                  disabled={smRefStatus === "Y" || smRefStatus === "N"}
                  {...register("Remarks")}
                  fullWidth // Make the textarea fill its container horizontally
                  variant="outlined" // Or 'filled'
                />
              </Box>
              <Box mt={1} display="flex" gap={2} justifyContent="flex-end">
                <Button
                  variant="contained"
                  color="success"
                  type="submit"
                  // disabled={!allApproved || submitLoading}
                  // handleButtonSubmit("approve")
                  onClick={() => handleButtonSubmit("approve")}
                  className="hover:bg-green-900"
                  disabled={
                    (buttonsEnabled &&
                      !(
                        localButtonState === 5 &&
                        Object.values(checkBoxStateData).every((V) => V === "Y")
                      )) ||
                    !remarksToSend?.trim()
                  }
                  // disabled={!remarksToSend.trim()}
                >
                  <Check className="mr-2" />
                  Approve
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  type="submit"
                  // disabled={!anyRejected || submitLoading}
                  // onClick={handleReject}
                  onClick={() => handleButtonSubmit("reject")}
                  className="hover:bg-red-800"
                  disabled={
                    (buttonsEnabled &&
                      !(
                        localButtonState === 5 &&
                        Object.values(checkBoxStateData).some((V) => V === "N")
                      )) ||
                    !remarksToSend
                  }
                >
                  <X className="mr-2" />
                  Reject
                </Button>
              </Box>
            </Box>
          )}
        </>
      )}

      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}

      <AppModal
        message={popupMsg}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}

export default QAComponent;
