import React, { useState, useEffect, useRef } from "react";
import "./IGStores.css";
import axios from "axios";
import { useSelector } from "react-redux";
import Table from "@mui/material/Table";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import TableBody from "@mui/material/TableBody";
import { Box, TextField, Button, useTheme, useMediaQuery } from "@mui/material";
import { IgStoresTable } from "./components/Table";
import AppModal from "../common/AppModal";
import {} from "@mui/material";
import { cyan } from "@mui/material/colors";
import {
  get_SMFIGRefNoDetails_details_url,
  getOldSMFIGRefNoDetails,
  transferSmfReference,
} from "../../utils/url";
import GetButtons from "../common/ModalButtons";

const TransferSmf = () => {
  const theme = useTheme();
  const isHd = useMediaQuery("(max-width:1337px)");
  const isFhd = useMediaQuery("(max-width:1920px)");
  const barcodeInputRef = useRef();
  const [modalOpen, setModalOpen] = useState(false);
  const [validSmfrigNo, setValidSmfrigNo] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [SMFIGRefNo, setSMFIGRefNo] = useState("");
  const [details, setDetails] = useState([]);
  // const [sbuId, setSbuId] = useState(''); // State for sbuId
  const [referenceNo, setReferenceNo] = useState(""); // State for referenceNo
  const [errorIGStores, setErrorIGStores] = useState(null);
  const [loadingIGStores, setloadingIGStores] = useState(false);
  const staffNo = useSelector((state) => state?.login?.StaffNo);

  const isLoggedIn = useSelector((state) => state.login.isLoggedIn); // Accessing isLoggedIn
  const sbuId = useSelector((state) => state.login.sbuId);

  const handleBarcodeScan = () => {
    fetchDetails(SMFIGRefNo);
  };
  const valiateLogic = (str) => {
    // return /^(?=[A-Za-z0-9_]+_([0-9]+)$)(?=[^_]*[A-Za-z])(?=[^_]*[0-9])[A-Za-z0-9_]+_[0-9]+$/.test(
    //   str
    // );
    return /^(.+_.+_.+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]{24}_[0-9]{1,5})|(.+_.+_[0-9]{1,9})$|(\d+-\d+_[0-9]+_[0-9]+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]+_[0-9]+_[0-9]{1,9})|(\d+_[0-9]+_[0-9]+_[0-9]{1,9})$/.test(
      str
    );
  };
  const handleInputChange = (e) => {
    const validation = valiateLogic(e.target.value);
    setValidSmfrigNo(validation);

    setSMFIGRefNo(e.target.value);
  };
  const handleClear = () => {
    setSMFIGRefNo("");
    setDetails(null);
    setErrorIGStores("");
  };

  const fetchDetails = async (SMFIGRefNo) => {
    // Replace with your actual API endpoint
    const obj = {
      SMFIGRefNo: SMFIGRefNo,
      SbuId: sbuId,
    };
    try {
      setloadingIGStores(false);
      const response = await axios.post(getOldSMFIGRefNoDetails, obj);
      //const response = await fetch(apiUrl);
      if (response.data.Status === "OK") {
        // const newState = {
        //   message: {
        //     header: "Success",
        //     body: "Submission successfull",
        //     buttonCode: null,
        //   },
        // };
        // setPopupMsg(newState);
        // setModalOpen(true);

        setDetails(response.data.data);
      } else {
        setErrorIGStores("Error fetching prod years: " + response.data.Message);
        setDetails(null);
      }
    } catch (error) {
      //   const { msgHeader, msg, msgType } = error.response.data.ShowMessage;

      //   const newState = {
      //     message: {
      //       header: msgHeader,
      //       body: msg,
      //       buttonCode: msgType,
      //     },
      //   };
      const { msgHeader, msg, msgType } =
        error.response?.data?.ShowMessage || {};

      modal.show({
        header: msgHeader || "Error",
        msg: msg || "Validation failed",
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
      //   setPopupMsg(newState);
      //   setModalOpen(true);
      setSMFIGRefNo("");

      // setErrorIGStores(error.message);
      setDetails(null);
    } finally {
      setloadingIGStores(false);
    }
  };

  useEffect(() => {
    if (barcodeInputRef.current) {
      barcodeInputRef.current.focus();
    }
    // return ()=> {

    // }
  }, []);
  const handleTransfer = async () => {
    const payload = {};

    details.forEach((e, i) => {
      const [key, value] = e;
      payload[key.replace(/\s/g, "").toLowerCase()] = value;
    });

    const finalPayload = {
      smfIgRefNo: SMFIGRefNo,
      belPartNo: payload.belpartnumber,
      partDesc: payload.partdescription,
      batchNo: payload.batchnumber,
      dateCode: payload.datecode,
      crtdUser: staffNo,
      sbuId: sbuId,
    };
    try {
      const resp = await axios.post(transferSmfReference, finalPayload);
      setDetails([]);
      setSMFIGRefNo("");
      if (resp.data.Status == "OK") {
        modal.show({
          header: "Success",
          msg: "Successfully Transferred",
          status: "success",
          footer: <GetButtons btnCode={0} />,
        });
      }
    } catch (error) {
      console.log("eer", error);
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
    }
  };

  return (
    <div className="h-full w-full">
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          height: "100%",
          overflow: "hidden",
        }}
      >
        {" "}
        <h2 className="tracking-wider text-2xl font-bold mt-2">
          TRANSFER SMFIGREFNO
        </h2>
        <div className="flex flex-col w-[90%] h-full  justify-start mt-4  ">
          <div className="w-full max-h-[10%] flex space-x-4 justify-center items-center p-8 ">
            <div className="flex w-[70%]  items-center space-x-4 justify-start ">
              <p className="text-2xl">SMFIGREF NO : </p>
              <TextField
                ref={barcodeInputRef}
                label="Enter SMF IG REF No."
                type="text"
                value={SMFIGRefNo}
                onChange={handleInputChange}
                placeholder="Enter SMF IG Reference No"
                variant="outlined"
                sx={{
                  width: "50%",
                  "& .MuiInputBase-root": {
                    height: isHd ? 40 : 50,
                  },
                  "& .MuiFormLabel-root": {
                    top: isHd ? "-6px" : "",
                  },
                }}
              />
            </div>

            <div className="flex items-center justify-center">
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
                onClick={handleClear}
                sx={{
                  "&:hover": {
                    color: "white",
                  },
                }}
                disabled={!SMFIGRefNo}
              >
                Clear
              </Button>
            </div>
            <Box>
              <Button
                variant="contained"
                onClick={handleTransfer}
                type="button"
                sx={{
                  backgroundColor: "orange",
                  "&:hover": {
                    backgroundColor: "orange",
                    color: "white",
                    boxShadow: "0px 0px 1px 1px orange",
                  },
                }}
                disabled={!details?.length}
              >
                Transfer
              </Button>
            </Box>
          </div>
          {details && details.length > 0 && (
            <div className="w-full flex-1 flex overflow-hidden justify-center max-h-[90%]">
              <IgStoresTable apiData={details} loading={loadingIGStores} />
            </div>
          )}
        </div>
      </Box>
      <AppModal
        message={popupMsg}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};

export default TransferSmf;
