import { yupResolver } from "@hookform/resolvers/yup";
import { Button, Grid, styled } from "@mui/material";
import Card from "@mui/material/Card";
import TextField from "@mui/material/TextField";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { postOutwardOperation, validPcbNumber } from "../../../utils/url";

import { useMediaQuery } from "@mui/system";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { SMT_OUT_Schema } from "../../Schema/finalSchema";
import GetButtons from "../../common/ModalButtons";
import { DownloadIcon } from "lucide-react";
import PdfModal from "../../common/PdfUploadDownload";

// const formSchema = yup.object({
//   pcbNo: yup
//     .string()
//     .required("This field is required")
//     .length(10, "Must be exactly 10 characters long")
//     .matches(
//       /^([a-zA-Z]{5}[0-9]{5})$/,
//       "Must start with 5 letters and end with 5 numbers"
//     )
//     .test("valid-pcb-no", "invalid pcb no", (value) => {
//       if (!value) {
//         return false; //Skip this test if the value is missing.  The .required() should handle missing values.
//       }
//       const subString = value.substring(2, 4);
//       return subString === "TN" || subString === "KH";
//     }),
//   qty: yup.number().required("This field is required"),
//   facilityName: yup.string().required("This field is required"),
//   pcbType: yup.string().required("This field is required"),
//   inchargeId: yup.string().required("This field is required"),
//   outwardReason: yup.string().required("This field is required"),
//   outwardRemarks: yup.string().required("This field is required"),
// });

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr 1fr",
  columnGap: "25px",
  rowGap: "35px",
});

const SMTOUT = ({ stepperOptions, activeStep }) => {
  const [rejectedPcbStatus, setRejectedPcbStatus] = useState(false);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [successMessage, setSuccessMessage] = useState({});
  const [submitEnabled, setSubmitEnabled] = useState(false);
  const lastScannedRef = useRef(null);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const { unitType } = useSelector(
    (state) => state?.productionDetails?.productionDetails
  );
  const selectUnit = useSelector(
    (state) =>
      state?.productionDetails?.productionDetails?.productionType.UnitName
  );
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );
  const isHd = useMediaQuery("(max-width:1337px)");
  const { productionType, productionSubType } = productionDetails;
  const stateCode = useSelector((state) => state?.login?.login?.stateCode);
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const processId = useSelector((state) => state.productionDetails?.processId);
  const currentOperation = stepperOptions.STEPS[activeStep];

  const {
    handleSubmit,
    register,
    formState: { errors },
    getValues,
    setValue,
    reset,
    watch,
    setError,
    trigger,
  } = useForm({
    resolver: yupResolver(SMT_OUT_Schema),
    defaultValues: {
      pcbNo: "",
      qty: 1,
      facilityName: currentOperation,
      pcbType: productionDetails.productionSubType.UnitName,
      inchargeId: Number(staffNo),
      outwardReason: "NA",
      outwardRemarks: "NA",
    },
    mode: "onChange",
  });
  const pcbNo = watch("pcbNo");

  useEffect(() => {
    if (!pcbNo) return;
    async function validatePcbNo() {
      const isValid = await trigger("pcbNo");
      if (pcbNo && isValid) {
        const unit = selectUnit.split("-")[1].charAt(0);
        const payload = {
          reqno: pcbNo,
          prodId: productionDetails.activeProcessDetails,
          stateCode,
          unitType: unit,
          sbuId,
          currentProcess: currentOperation,
          processId,
        };
        const resp = await axios.post(validPcbNumber, payload);
        console.log("setting submit button based on --> ", resp.data.valid);
        if (resp.data.valid) {
          setSubmitEnabled(true);
          setRejectedPcbStatus(resp.data?.rejectedPcb ?? false);
        } else {
          setError("pcbNo", { type: "custom", message: resp.data.message });
          setSubmitEnabled(false);
        }
      }
    }

    validatePcbNo();
  }, [pcbNo]);

  const handleOnSubmit = async (data) => {
    const {
      pcbNo,
      qty,
      facilityName,
      pcbType,
      inchargeId,
      outwardReason,
      outwardRemarks,
    } = watch();
    const currentOperation = stepperOptions.STEPS[activeStep];
    const {
      Process: currProcessName,
      PrevProcess: prevProcessName,
      NextProcess: nextProcessName,
      MainProcess: processCode,
    } = stepperOptions[currentOperation];

    const payload = {
      uniqueItemId: pcbNo,
      prodId: productionDetails.activeProcessDetails,
      processId: processId,
      sbuId,
      outwardInchargeId: Number(staffNo),
      operationStatus: rejectedPcbStatus ? "R" : "P",
      outwardRemarks: outwardRemarks,
      processCode: activeProcessCode,
      curProcessName: currProcessName,
      prevProcessName: prevProcessName,
      nextProcessName: nextProcessName,
      config: {
        unitType: productionType?.UnitName,
        pcbType: productionSubType?.UnitName,
        stateCode: stateCode,
        unitPcbType: productionSubType?.UnitName.includes("-")
          ? productionSubType?.UnitName.split("-")[1].charAt(0)
          : productionSubType?.UnitName.charAt(0),
      },
    };
    try {
      const resp = await axios.post(postOutwardOperation, payload);
      if (resp.data.Status == "OK") {
        lastScannedRef.current = pcbNo;

        setSuccessMessage({ msg: "SMT-OUT Successfull" });

        // setModalOpen(true);
      }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      console.log("ee--->", msgHeader, msg, msgType);
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
    } finally {
      reset();
      setSubmitEnabled(false);
    }
  };

  return (
    <Card
      variant="outlined"
      className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780] w-full"
      style={{
        // marginTop: "4rem",
        padding: "20px",
        width: "100%",
        position: "relative",
        border: "1px solid #367f5780",
        borderRadius: "8px",
        overflow: "visible",
      }}
    >
      <div className="flex flex-col items-center justify-between w-full relative mb-5 ml-4">
        <div className="w-[200px] absolute left-0 ">
          <h2 variant="h6" className="text-xl self-start">
            {stepperOptions.STEPS[activeStep]}
          </h2>
        </div>
        <div className="text-center flex-1">
          <div>
            <h2 variant="h5" className="text-2xl font-bold go-left">
              FACILITY OUTWARD LOG
            </h2>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(handleOnSubmit)} className="flex flex-col">
        <GridContainer>
          <Grid>
            <TextField
              label="PCB No"
              {...register("pcbNo")}
              fullWidth
              size="small"
              // sx={{
              //   "& .MuiInputBase-root": {
              //     height: isHd ? 40 : 45,
              //   },
              //   "& .MuiFormLabel-root": {
              //     top: isHd ? "-6px" : "-4px",
              //   },
              //   "& .css-16wblaj-MuiInputBase-input-MuiOutlinedInput-input": {
              //     height: "-webkit-fill-available",
              //   },
              // }}
              onChange={(e) => {
                const inputValue = e.target.value;
                const upperCasedValue = inputValue.toUpperCase();
                setValue("pcbNo", upperCasedValue);
              }}
            />
            {errors?.pcbNo?.message && (
              <p className="text-red-600">{errors?.pcbNo.message}</p>
            )}
          </Grid>

          <Grid>
            <TextField
              label="Quantity"
              {...register("qty")}
              fullWidth
              disabled
              size="small"
              // sx={{
              //   "& .MuiInputBase-root": {
              //     height: isHd ? 40 : 45,
              //   },
              //   "& .MuiInputLabel-root": {
              //     color: "gray",
              //     "&.Mui-disabled": {
              //       color: "gray !important",
              //     },
              //   },
              // }}
            />
            {errors?.qty?.message && (
              <p className="text-red-600">{errors?.qty.message}</p>
            )}
          </Grid>

          <Grid>
            <TextField
              label="Facility Name"
              {...register("facilityName")}
              disabled
              fullWidth
              size="small"
              // sx={{
              //   "& .MuiInputBase-root": {
              //     height: isHd ? 40 : 45,
              //   },
              //   "& .MuiInputLabel-root": {
              //     color: "gray",
              //     "&.Mui-disabled": {
              //       color: "gray !important",
              //     },
              //   },
              // }}
            />
            {errors?.facilityName?.message && (
              <p className="text-red-600">{errors?.facilityName.message}</p>
            )}
          </Grid>

          <Grid>
            <TextField
              label="Type"
              {...register("pcbType")}
              fullWidth
              disabled
              size="small"
              // sx={{
              //   "& .MuiInputBase-root": {
              //     height: isHd ? 40 : 45,
              //   },
              //   "& .MuiInputLabel-root": {
              //     color: "gray",
              //     "&.Mui-disabled": {
              //       color: "gray !important",
              //     },
              //   },
              // }}
            />
            {errors?.pcbType?.message && (
              <p className="text-red-600">{errors?.pcbType.message}</p>
            )}
          </Grid>

          <Grid>
            <TextField
              label="Incharge Id"
              {...register("inchargeId")}
              disabled
              fullWidth
              size="small"
              // sx={{
              //   "& .MuiInputBase-root": {
              //     height: isHd ? 40 : 45,
              //   },
              //   "& .MuiInputLabel-root": {
              //     color: "gray",
              //     "&.Mui-disabled": {
              //       color: "gray !important",
              //     },
              //   },
              // }}
            />
            {errors?.inchargeId?.message && (
              <p className="text-red-600">{errors?.inchargeId.message}</p>
            )}
          </Grid>

          <Grid>
            <TextField
              label="Outward Reason"
              {...register("outwardReason")}
              disabled
              fullWidth
              size="small"
              // sx={{
              //   "& .MuiInputBase-root": {
              //     height: isHd ? 40 : 45,
              //   },
              //   "& .MuiInputLabel-root": {
              //     color: "gray",
              //     "&.Mui-disabled": {
              //       color: "gray !important",
              //     },
              //   },
              // }}
            />
            {errors?.outwardReason?.message && (
              <p className="text-red-600">{errors?.outwardReason.message}</p>
            )}
          </Grid>

          <Grid>
            <TextField
              label="Remarks"
              disabled
              {...register("outwardRemarks")}
              fullWidth
              size="small"
              // sx={{
              //   "& .MuiInputBase-root": {
              //     height: isHd ? 40 : 45,
              //   },
              //   "& .MuiInputLabel-root": {
              //     color: "gray",
              //     "&.Mui-disabled": {
              //       color: "gray !important",
              //     },
              //   },
              // }}
            />
            {errors?.outwardRemarks?.message && (
              <p className="text-red-600">{errors?.outwardRemarks.message}</p>
            )}
          </Grid>
        </GridContainer>
        <div className="mt-5 flex justify-between">
          <Button
            onClick={() => setPdfModalOpen((prev) => !prev)}
            variant="contained"
          >
            <DownloadIcon />
          </Button>
          <p>
            Last Scanned :
            <span className="font-semibold"> {lastScannedRef.current}</span>
          </p>
        </div>

        <div className="flex justify-center items-center mt-6">
          <Button
            variant="contained"
            type="submit"
            disabled={!pcbNo || errors?.pcbNo}
          >
            Submit
          </Button>
        </div>
      </form>

      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}
      <AppModal
        message={popupMsg}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
      {pdfModalOpen && (
        <PdfModal
          open={pdfModalOpen}
          onClose={() => setPdfModalOpen((prev) => !prev)}
        />
      )}
    </Card>
  );
};
export default SMTOUT;
