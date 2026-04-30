import Card from "@mui/material/Card";

import {
  Button,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  styled,
  useMediaQuery,
} from "@mui/material";
import TextField from "@mui/material/TextField";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  getOperationDetails,
  isAllPartNoConfigured,
  postOperationOne,
  validPcbNumber,
} from "../../../utils/url";
import { useSelector } from "react-redux";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { WS_OPR1_Schema } from "../../Schema/finalSchema";
import GetButtons from "../../common/ModalButtons";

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
//         return false;
//       }
//       const subString = value.substring(2, 4);
//       return subString === "TN" || subString === "KH";
//     }),
//   singleBoard: yup.boolean(),
//   lineNo: yup.string().required("This field is required"),
//   operationType: yup.string(),
//   pcbSide: yup.string().oneOf(["T", "B"], "Top or Bottom input required"),
//   pcbType: yup.string().required("This field is required"),
//   operationStatus: yup.string().required("This field is required"),
//   operation: yup.string().required("This field is required"),
// });

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr 1fr",
  columnGap: "25px",
  rowGap: "35px",
});

const statusOptions = [
  { label: "Pass", value: "P" },
  { label: "Failed", value: "F" },
];

const pcbOptions = [
  { label: "Top", value: "T" },
  { label: "Bottom", value: "B" },
];

const lineOptions = [
  { label: "Line 1", value: 1 },
  { label: "Line 2", value: 2 },
  { label: "Line 3", value: 3 },
  { label: "Line 4", value: 4 },
  { label: "Line 5", value: 5 },
  { label: "Line 6", value: 6 },
];

const WSOPR1 = ({ stepperOptions, activeStep }) => {
  const [successMessage, setSuccessMessage] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [operationId, setOperationId] = useState(null);
  const stateCode = useSelector((state) => state?.login?.login?.stateCode);
  const lastScannedRef = useRef(null);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );
  const { unitType } = useSelector(
    (state) => state?.productionDetails?.productionDetails
  );

  const isHd = useMediaQuery("(max-width:1337px)");

  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );
  const { productionType } = productionDetails;
  const productionSubType = useSelector(
    (state) =>
      state?.productionDetails?.productionDetails?.productionSubType?.UnitName
  );
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const processId = useSelector((state) => state.productionDetails?.processId);
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const selectUnit = useSelector(
    (state) =>
      state?.productionDetails?.productionDetails?.productionType.UnitName
  );

  const {
    handleSubmit,
    register,
    formState: { errors },
    setValue,
    reset,
    watch,
    setError,
    resetField,
    trigger,
  } = useForm({
    resolver: yupResolver(WS_OPR1_Schema),
    defaultValues: {
      pcbNo: "",
      singleBoard: false,
      operationType: "WS-OPR-1:WAVE SOLDERING",
      pcbType: productionSubType,
      pcbSide: "T",
      operationStatus: "P",
      operation: " ",
      lineNo: "",
    },
    mode: "onChange",
  });

  const { pcbSide, lineNo, pcbNo } = watch();
  const applicableOperationType =
    pcbSide === "T" ? "WS-OPR-1:WAVE SOLDERING" : pcbSide === "B" ? "" : "";

  useEffect(() => {
    if (!pcbSide.toString().trim()) return;
    async function getProcessId() {
      try {
        const params = {
          operationName: applicableOperationType,
        };
        const respOperationDetails = await axios.post(
          getOperationDetails,
          params
        );
        const { id } = respOperationDetails.data.data[0];
        setOperationId(id);
      } catch (error) {
        const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={msgType} />,
        });
      }
    }
    getProcessId();
  }, [pcbSide]);

  useEffect(() => {
    if (!pcbNo) return;

    async function validatePcbNo() {
      const isValid = await trigger("pcbNo");
      if (pcbNo && isValid) {
        const unit = productionSubType.split("-")[1].charAt(0);
        const payload = {
          reqno: pcbNo,
          prodId: productionDetails.activeProcessDetails,
          stateCode,
          unitType: unit,
          sbuId,
        };
        const resp = await axios.post(validPcbNumber, payload);
        // const resp = await axios.get(
        //   `${validPcbNumber}?reqno=${pcbNo}&prodId=${productionDetails.activeProcessDetails}&stateCode=${stateCode}&unitType=${unit}&sbuId=${sbuId}`
        // );

        if (!resp.data.valid) {
          setError("pcbNo", { type: "custom", message: resp.data.message });
        } else {
          handleSubmit(handleOnSubmit)();
        }
      }
    }

    validatePcbNo();
  }, [pcbNo]);

  useEffect(() => {
    resetField("pcbNo");
    resetField("operation");
    if (!pcbSide.trim() || !lineNo.toString().trim()) return;
    const payload = {
      lineNo: lineNo,
      prodId: productionDetails.activeProcessDetails,
      processId: processId,
      processCode: activeProcessCode,
      pcbSide: pcbSide,
      sbuId,
    };
    async function isAllpartNoConfiguredValidation() {
      try {
        const resp = await axios.post(isAllPartNoConfigured, payload);
        const { valid, clReqNo } = resp.data;
        if (!valid) {
          setError("pcbNo", { type: "custom", message: resp.data.message });
        }
        setValue("operation", clReqNo);
      } catch (error) {
        const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
        const newState = {
          message: {
            header: msgHeader,
            body: msg,
            buttonCode: msgType,
          },
        };
        resetField("lineNo");
        setPopupMsg(newState);
        setModalOpen(true);
      }
    }
    isAllpartNoConfiguredValidation();
  }, [pcbSide, lineNo]);

  const handleOnSubmit = async () => {
    const { pcbNo, lineNo, pcbSide, operationStatus, operation, singleBoard } =
      watch();

    const currentOperation = stepperOptions.STEPS[activeStep];
    const {
      Process: currProcessName,
      PrevProcess: prevProcessName,
      NextProcess: nextProcessName,
      MainProcess: processCode,
    } = stepperOptions[currentOperation];

    const payload = {
      uniqueItemId: pcbNo,
      processId: processId,
      sbuId,
      prodId: productionDetails.activeProcessDetails,
      operationId: operationId,
      operatorId: Number(staffNo),
      operationStatus: operationStatus,
      osd: operation,
      processCode: activeProcessCode,
      curProcessName: applicableOperationType,
      prevProcessName: prevProcessName,
      nextProcessName: nextProcessName,
      pcbSide: pcbSide,
      lineNo: lineNo,
      isSingleBoard: shouldHideGrid ? singleBoard : true,
      config: {
        unitType: productionType?.UnitName?.split("-")[1],
        pcbType: productionSubType?.split("-")[2],
        stateCode: stateCode,
        unitPcbType: productionSubType?.includes("-")
          ? productionSubType?.split("-")[1].charAt(0)
          : productionSubType?.charAt(0),
      },
    };
    try {
      const resp = await axios.post(postOperationOne, payload);
      if (resp.data.Status == "OK") {
        setSuccessMessage({ msg: "Operation Sucessfully completed" });
        lastScannedRef.current = pcbNo;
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
      setPopupMsg(newState);
      setModalOpen(true);
    } finally {
      resetField("pcbNo");
    }
  };

  const shouldHideGrid =
    (selectUnit === "UNIT-CU" &&
      (productionSubType === "PCB-CU-LOGIC" ||
        productionSubType === "PCB-CU-INTERFACE")) ||
    (selectUnit === "UNIT-BU" &&
      (productionSubType === "PCB-BU-LOGIC" ||
        productionSubType === "PCB-BU-INTERFACE")) ||
    (selectUnit === "UNIT-VVPAT" &&
      (productionSubType === "PCB-VVPAT-LOGIC" ||
        productionSubType === "PCB-VVPAT-INTERFACE"));

  return (
    <Card
      variant="outlined"
      className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780] w-full"
      style={{
        marginTop: "4rem",
        padding: "35px",
        width: "100%",
        position: "relative",
        border: "1px solid #367f5780",
        borderRadius: "8px",
        overflow: "visible",
      }}
    >
      <div className="flex flex-col items-center justify-between w-full relative mb-10 ml-4">
        <div className="w-[200px] absolute left-0 ">
          <h2 variant="h6" className="text-xl self-start">
            {stepperOptions.STEPS[activeStep]}
          </h2>
        </div>
        <div className="text-center flex-1">
          <div>
            <h2 variant="h5" className="text-2xl font-bold go-left">
              FACILITY OPERATION LOG
            </h2>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(handleOnSubmit)} className="flex flex-col">
        <GridContainer>
          {shouldHideGrid && (
            <Grid item xs={12} sm={6} md={4}>
              <div className="mt-2 w-full flex justify-evenly">
                <label>
                  <input
                    type="checkbox"
                    className="w-[20px] m-0 p-0"
                    {...register("singleBoard")}
                  />
                  <span className="text-[17px]">Single Board</span>
                </label>
              </div>
            </Grid>
          )}

          <Grid item xs={6}>
            <FormControl
              variant="outlined"
              fullWidth
              sx={{
                "& .MuiInputBase-root": {
                  height: isHd ? 40 : 45,
                },
                "& .MuiFormLabel-root": {
                  top: isHd ? "-6px" : "-4px",
                },
              }}
            >
              <InputLabel id="status-id">Select Pcb Side</InputLabel>
              <Select
                label="Select an option"
                {...register("pcbSide")}
                value={pcbSide}
                labelId="status-id"
                id="id-status"
                disabled={true}
                defaultValue={productionSubType?.includes("LOGIC") ? null : "T"}
              >
                {pcbOptions.map((o) => (
                  <MenuItem key={o.label} value={o.value}>
                    {o.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {errors?.pcbSide?.message && (
              <p className="text-red-600">{errors.pcbSide.message}</p>
            )}
          </Grid>

          <Grid
            item
            xs={12}
            sx={{
              "& .MuiInputBase-root": {
                height: isHd ? 40 : 45,
              },
              "& .MuiFormLabel-root": {
                top: isHd ? "-6px" : "-4px",
              },
            }}
          >
            <FormControl variant="outlined" fullWidth>
              <InputLabel id="status-id-line">Select Line No</InputLabel>
              <Select
                label="Select an option"
                {...register("lineNo")}
                value={lineNo}
                labelId="status-id-line"
                id="id-status-line"
                disabled={!pcbSide}
              >
                {lineOptions.map((o) => (
                  <MenuItem key={o.label} value={o.value}>
                    {o.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {errors?.lineNo?.message && (
              <p className="text-red-600">{errors.lineNo.message}</p>
            )}
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <TextField
              label="PCB No"
              {...register("pcbNo")}
              fullWidth
              disabled={!lineNo || errors?.lineNo}
              sx={{
                "& .MuiInputBase-root": {
                  height: isHd ? 40 : 45,
                },
                "& .MuiFormLabel-root": {
                  top: isHd ? "-6px" : "-4px",
                },
                "& .css-16wblaj-MuiInputBase-input-MuiOutlinedInput-input": {
                  height: "-webkit-fill-available",
                },
              }}
              onChange={(e) => {
                const inputValue = e.target.value;
                const upperCasedValue = inputValue.toUpperCase();
                setValue("pcbNo", upperCasedValue);
              }}
              error={!!errors?.pcbNo}
              helperText={errors.pcbNo?.message}
            />
            {/* {errors?.pcbNo?.message && (
              <p className="text-red-600">{errors?.pcbNo.message}</p>
            )} */}
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <TextField
              label="Type"
              {...register("pcbType")}
              sx={{
                "& .MuiInputBase-root": {
                  height: isHd ? 40 : 45,
                },
                "& .MuiInputLabel-root": {
                  color: "gray",
                  "&.Mui-disabled": {
                    color: "gray !important",
                  },
                },
              }}
              fullWidth
              disabled
              error={!!errors?.pcbType}
              helperText={errors?.pcbType?.message}
            />
            {/* {errors?.type?.message && (
              <p className="text-red-600">{errors?.type.message}</p>
            )} */}
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <TextField
              label="Operation Type"
              {...register("operationType")}
              fullWidth
              disabled
              sx={{
                "& .MuiInputBase-root": {
                  height: isHd ? 40 : 45,
                },
                "& .MuiFormLabel-root": {
                  top: isHd ? "-6px" : "-4px",
                },
                "& .MuiInputLabel-root": {
                  color: "gray",
                  "&.Mui-disabled": {
                    color: "gray !important",
                  },
                },
                "& .MuiInputBase-input": {
                  fontSize: "0.8rem",
                },
              }}
              error={!!errors?.operationType}
              helperText={errors?.operationType?.message}
              // value={applicableOperationType}
              // defaultValue={applicableOperationType}
            />
            {/* {errors?.operationType?.message && (
              <p className="text-red-600">{errors?.operationType?.message}</p>
            )} */}
          </Grid>

          <Grid
            item
            xs={12}
            sm={6}
            md={4}
            sx={{
              "& .MuiInputBase-root": {
                height: isHd ? 40 : 45,
              },
              "& .MuiInputLabel-root": {
                color: "gray",
                "&.Mui-disabled": {
                  color: "gray !important",
                },
              },
            }}
          >
            <FormControl variant="outlined" fullWidth>
              <InputLabel id="status-id">Operation Status</InputLabel>
              <Select
                label="Select an option"
                {...register("operationStatus")}
                labelId="status-id"
                id="id-status"
                defaultValue="P"
                disabled
              >
                {statusOptions.map((o) => (
                  <MenuItem key={o.label} value={o.value}>
                    {o.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {errors?.operationStatus?.message && (
              <p className="text-red-600">{errors?.operationStatus.message}</p>
            )}
          </Grid>

          <Grid item xs={12}>
            <TextField
              id="my-textarea"
              label="Operation"
              disabled
              multiline
              rows={4}
              {...register("operation")}
              fullWidth
              error={!!errors?.operation}
              helperText={errors?.operation?.message}
            />
            {/* {errors?.operation?.message && (
              <p className="text-red-600">{errors?.operation.message}</p>
            )} */}
          </Grid>
        </GridContainer>
        <div className="mt-5 flex justify-end">
          <p>
            Last Scanned :
            <span className="font-semibold"> {lastScannedRef.current}</span>
          </p>
        </div>
        <div className="flex justify-center items-center mt-6">
          <Button
            variant="contained"
            type="button"
            onClick={() => handleOnSubmit()}
            disabled={!lineNo || !pcbNo || errors?.pcbNo}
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
    </Card>
  );
};
export default WSOPR1;
