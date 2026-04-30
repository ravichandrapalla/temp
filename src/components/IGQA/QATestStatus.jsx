import React, { useEffect, useState } from "react";
import "./QAComponent.css"; // Import the CSS for styling
import axios from "axios";
import { useSelector } from "react-redux";
import { getIgqaInfo } from "../../utils/url";
import { Button, TextField, useMediaQuery } from "@mui/material";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import Verified from "../../assets/Verified.jpg";
import Rejected from "../../assets/Rejected.jpg";
import { CheckCircle2, Send, X, XCircle } from "lucide-react";
import AppModal from "../common/AppModal";

const schema = yup.object({
  "BEL PART NUMBER": yup.string().required(),
  "PART DESCRIPTION": yup.string(),
  "COMPONENT TYPE": yup.string(),
  "MPN NUMBER": yup.string(),
  "BATCH NUMBER": yup.string(),
  "DATE CODE": yup.string(),
  OEM: yup.string(),
  "SALEORDER NUMBER": yup.mixed().nullable(),
  "PURCHASEORDER NUMBER": yup.string(),
  QUANTITY: yup.string(),
  "GR NUMBER": yup.string(),
  "GR DATE": yup.string(),
  "OPERATOR ID": yup.string(),
  "GENERATED DATE": yup.string(),
  "BASE REF NO": yup.string(),
  COC: yup.string(),
  Remarks: yup.string(),
  MPNNoStatus: yup.string(),
  BatchStatus: yup.string(),
  DateCodeStatus: yup.string(),
  OEMStatus: yup.string(),
  COCStatus: yup.string(),
  smrefStatus: yup.string(),
});

const QATestStatus = () => {
  const isHd = useMediaQuery("(max-width:1337px)");
  const [SMFIGRefNo, setSMFIGRefNo] = useState("");
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [modalOpen, setModalOpen] = useState(false);
  const [validSmfrigNo, setValidSmfrigNo] = useState(false);

  const [checkBoxStateData, setCheckBoxStateData] = useState({
    MPNNoStatus: null,
    BatchStatus: null,
    DateCodeStatus: null,
    OEMStatus: null,
    COCStatus: null,
  });

  const { register, getValues, setValue, reset, watch } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      "BEL PART NUMBER": " ",
      "PART DESCRIPTION": " ",
      "COMPONENT TYPE": " ",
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
      COC: "VERIFIED & UPLOAD",
      Remarks: null,
      MPNNoStatus: null,
      BatchStatus: null,
      DateCodeStatus: null,
      OEMStatus: null,
      COCStatus: null,
      smrefStatus: null,
    },
    mode: "onChange",
  });

  const sbuId = useSelector((state) => state.login.sbuId);

  const handleBarcodeScan = () => {
    // In a real app, use a barcode scanner library
    // For now, we'll just use the input field's value
    fetchDetails(SMFIGRefNo);
  };
  const valiateLogic = (str) => {
    console.log(str);

    return /^(.+_.+_.+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]{24}_[0-9]{1,5})|(.+_.+_[0-9]{1,9})$|(\d+-\d+_[0-9]+_[0-9]+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]+_[0-9]+_[0-9]{1,9})|(\d+_[0-9]+_[0-9]+_[0-9]{1,9})$/.test(
      str
    );
  };
  const handleInputChange = (e) => {
    const validation = valiateLogic(e.target.value);
    setValidSmfrigNo(validation);

    setSMFIGRefNo(e.target.value);
  };

  const fetchDetails = async (SMFIGRefNo) => {
    const obj = {
      SMFIGRefNo: SMFIGRefNo,
      SbuId: sbuId,
      curProcess: "QAQC",
    };
    try {
      const response = await axios.post(getIgqaInfo, obj);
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
          "COMPONENT TYPE": response.data.ComponentType,
        };
        const editableData = {
          MPNNoStatus: response.data.data.MPNNo,
          BatchStatus: response.data.data.Batch,
          DateCodeStatus: response.data.data.DateCode,
          OEMStatus: response.data.data.OEM,
          COCStatus: response.data.data.COC,
          Remarks: response.data.data.Remarks,
          smrefStatus: response.data.data.Status,
        };
        Object.entries(unEditableData).forEach(([key, value]) => {
          setValue(key, value);
        });
        Object.entries(editableData).forEach(([key, value]) => {
          setValue(key, value);
        });
      } else {
        // setErrorIGQA("Error fetching prod years: " + response.data.Message);
      }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      console.log("ee--->", msgHeader, msg, msgType);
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
      // setErrorIGQA(error.message);
    } finally {
      // catch (error) {
      //   setErrorIGQA(error.message);
      // }
      // setloadingIGQA(false);
    }
  };

  const handleClear = () => {
    setSMFIGRefNo("");
    setCheckBoxStateData({});
    reset();
  };

  const MPNNoStatus = watch("MPNNoStatus");
  const BatchStatus = watch("BatchStatus");
  const DateCodeStatus = watch("DateCodeStatus");
  const OEMStatus = watch("OEMStatus");
  const COCStatus = watch("COCStatus");
  const baseRef = watch("BASE REF NO");
  useEffect(() => {
    console.log("checkboxess -> values ", checkBoxStateData);
  }, [checkBoxStateData]);

  return (
    <div className="pt-2 h-[calc(100vh-100px)] overflow-hidden flex flex-col items-center w-full">
      <div className="w-[70%] flex flex-col justify-start">
        <h2 className="tracking-wider text-2xl font-bold pt-2 text-center ">
          INWARD GOODS QUALITY CONTROL
        </h2>
        <div className="flex w-full items-center mt-5">
          <div className="w-full flex items-center space-x-4">
            <p className="text-2xl">SMFIGREF NO : </p>
            <TextField
              label="Barcode"
              type="text"
              value={SMFIGRefNo}
              onChange={handleInputChange}
              placeholder="Enter Barcode"
              variant="outlined" // Or "filled" or any other variant
              size="medium"
              sx={{
                width: "70%",
              }}
            />
          </div>
          <div className="flex p-2">
            <Button
              variant="contained"
              onClick={handleBarcodeScan}
              sx={{ mr: 1 }}
              disabled={!validSmfrigNo}
            >
              Submit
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
            {/* <Button
              variant="contained"
              onClick={handleBarcodeScan}
              sx={{ mr: 1 }}
              className="gap-1"
              disabled={!validSmfrigNo}
            >
              <Send size={15} /> Submit
            </Button>
            <Button
              variant="contained"
              onClick={handleClear}
              className="gap-1"
              disabled={!validSmfrigNo}
              sx={{
                backgroundColor: "red", // Or any other color
                color: "white", // Change text color if needed
                "&:hover": {
                  backgroundColor: "darkred",
                },
              }}
            >
              <XCircle size={18} />
              Clear
            </Button> */}
          </div>
        </div>
      </div>
      {baseRef.trim() && (
        <div>
          <div className="flex justify-around items-center mb-[-10px]">
            <div className="flex items-center">
              QA Status :{" "}
              {getValues().smrefStatus === "Y" && (
                <div className="bg-green-600 p-1 ml-4 rounded">
                  <em className="P-4  text-white">ACCEPTED</em>
                </div>
              )}
              {getValues().smrefStatus === "N" && (
                <div className="bg-red-600 p-1 ml-4 rounded">
                  <em className="P-4  text-white">REJECTED</em>
                </div>
              )}
              {getValues().smrefStatus === null && (
                <div className="bg-gray-600 p-1 ml-4 rounded">
                  <em className="P-4  text-white">PENDING</em>
                </div>
              )}
            </div>
            <p>
              <span className="font-mono font-normal">LAST SCANNED:</span>{" "}
              {SMFIGRefNo}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 p-5">
            <TextField
              label="Component Type"
              type="text"
              {...register("COMPONENT TYPE")}
              placeholder=""
              variant="outlined" // Or "filled" or any other variant
              fullWidth // Optional: Makes the TextField take up the full width of its container
              disabled
            />
            <TextField
              label="Part Description"
              type="text"
              {...register("PART DESCRIPTION")}
              placeholder=""
              variant="outlined"
              fullWidth
              disabled
            />
          </div>

          <div className="m-5 mt-[-10px] shadow-md">
            <div>
              <h1 className="font-bold text-xl underline mb-3">IGQA STATUS</h1>
            </div>
            <table className="w-full border border-black border-collapse">
              <thead className="bg-[#367f5780] text-white">
                <tr>
                  <th className="border border-black border-collapse font-bold">
                    MPN
                  </th>
                  <th className="border border-black border-collapse font-bold">
                    OEM
                  </th>
                  <th className="border border-black border-collapse font-bold">
                    Batch/Lot Code
                  </th>
                  <th className="border border-black border-collapse font-bold">
                    Data Code
                  </th>
                  <th className="border border-black border-collapse font-bold">
                    COC
                  </th>
                </tr>
              </thead>
              <tbody className="h-[10vh]">
                <tr>
                  <td className="border border-black border-collapse py-5">
                    <div className="flex justify-center items-center">
                      {getValues().MPNNoStatus === "Y" && (
                        <img src={Verified} alt="" width={100} height={100} />
                      )}
                      {getValues().MPNNoStatus === "N" && (
                        <img src={Rejected} alt="" width={100} height={100} />
                      )}
                      {getValues().MPNNoStatus === null && " "}
                      {/* <span className="inline-block bg-green-200 border border-green-500 rounded-md px-2 py-1 text-green-700 font-bold">
                           VERIFIED
                         </span> */}
                    </div>
                  </td>
                  <td className="border border-black border-collapse">
                    <div className="flex justify-center items-center">
                      {getValues().OEMStatus === "Y" && (
                        <img src={Verified} alt="" width={100} height={100} />
                      )}
                      {getValues().OEMStatus === "N" && (
                        <img src={Rejected} alt="" width={100} height={100} />
                      )}
                      {getValues().OEMStatus === null && " "}
                    </div>
                  </td>
                  <td className="border border-black border-collapse">
                    <div className="flex justify-center items-center">
                      {getValues().BatchStatus === "Y" && (
                        <img src={Verified} alt="" width={100} height={100} />
                      )}
                      {getValues().BatchStatus === "N" && (
                        <img src={Rejected} alt="" width={100} height={100} />
                      )}
                      {getValues().BatchStatus === null && " "}
                    </div>
                  </td>
                  <td className="border border-black border-collapse">
                    <div className="flex justify-center items-center">
                      {getValues().DateCodeStatus === "Y" && (
                        <img src={Verified} alt="" width={100} height={100} />
                      )}
                      {getValues().DateCodeStatus === "N" && (
                        <img src={Rejected} alt="" width={100} height={100} />
                      )}
                      {getValues().DateCodeStatus === null && " "}
                    </div>
                  </td>
                  <td className="border border-black border-collapse">
                    <div className="flex justify-center items-center">
                      {getValues().COCStatus === "Y" && (
                        <img src={Verified} alt="" width={100} height={100} />
                      )}
                      {getValues().COCStatus === "N" && (
                        <img src={Rejected} alt="" width={100} height={100} />
                      )}
                      {getValues().COCStatus === null && " "}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="m-5">
            <div className="w-full h-[4vh] bg-white border border-gray-200 flex justify-between items-center">
              <h2 className="pl-2 font-bold">IGQA & QC TEST STATUS</h2>
              <div className="pr-2 flex items-center">
                <input
                  type="checkbox"
                  name="detailedReport"
                  id="detailedReport"
                  defaultChecked
                  className="mt-0"
                />
                <label
                  htmlFor="detailedReport"
                  className="ml-1 whitespace-nowrap"
                >
                  Show Detailed Report
                </label>
              </div>
            </div>
            <div className="overflow-x-auto max-h-[31vh] shadow-md">
              <table className="w-full ">
                <thead>
                  <tr className="bg-[#367f5780] text-white">
                    <th className="p-2 text-left border border-black">
                      TestName
                    </th>
                    <th className="p-2 text-left border border-black">
                      TestSquNo
                    </th>
                    <th className="p-2 text-left border border-black">QA</th>
                    <th className="p-2 text-left border border-black">QC</th>
                    <th className="p-2 text-left border border-black">
                      Status
                    </th>
                    <th className="p-2 text-left border border-black">
                      G SReport
                    </th>
                    <th className="p-2 text-left border border-black">
                      S SReport
                    </th>
                    <th className="p-2 text-left border border-black">Graph</th>
                    <th className="p-2 text-left border border-black">
                      STQC Remarks(if Any)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                  </tr>
                  <tr>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                  </tr>
                  <tr>
                    <td className="p-10 border border-l border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                    <td className="p-10 border border-black"></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      <AppModal
        message={popupMsg}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};

export default QATestStatus;
