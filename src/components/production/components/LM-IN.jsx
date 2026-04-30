import "../utils/LaserMark.css";
import React, { useEffect, useRef, useState } from "react";
import {
  Card,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  styled,
  useMediaQuery,
} from "@mui/material";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useSelector } from "react-redux";
import * as yup from "yup";
import axios from "axios";
import { insert_lm, validPcbNumber } from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr 1fr",
  // gridTemplateRows: "1fr 1fr",
  columnGap: "25px",
  rowGap: "35px",
});

const getDefaultData = ({ pcbType, operatorId, opertatorType }) => {
  const defaultValues = {
    pcbNo: "",
    opertatorType: opertatorType,
    operatorId: operatorId,
    inwardRemarks: "NA",
    inwardReason: "NA",
    pcbType: pcbType,
    operationStatus: "Completed",
    operation: "",
    qty: 1,
  };
  return defaultValues;
};

const validationSchema = yup.object().shape({
  pcbNo: yup
    .string()
    .required("This field is required")
    .length(10, "Must be exactly 10 characters long")
    .matches(
      /^([a-zA-Z]{5}[0-9]{5})$/,
      "Must start with 5 letters and end with 5 numbers"
    )
    .test("valid-pcb-no", "invalid pcb no", (value) => {
      if (!value) {
        return false;
      }
      const subString = value.substring(2, 4);
      return subString === "TN" || subString === "MH";
    }),
  opertatorType: yup.string().required("this input field is needed"),
  operatorId: yup.string().required("this field is needed"),
  inwardRemarks: yup.string().required("this field is needed"),
  inwardReason: yup.string().required("This field is needed"),
  pcbType: yup.string().required("this field is needed"),
  operationStatus: yup.string().required("status is required"),
  qty: yup.number().required().equals([1], "Quantity must be 1"),
  operation: yup.string().nullable(),
});

const LMIN = ({ stepperOptions, activeStep }) => {
  const isHd = useMediaQuery("(max-width:1337px)");
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [successMessage, setSuccessMessage] = useState({});
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const lastScannedRef = useRef(null);
  const [submitEnabled, setSubmitEnabled] = useState(false);
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );

  const { productionSubType } = productionDetails;

  const processId = useSelector((state) => state.productionDetails?.processId);
  const stateCode = useSelector((state) => state.login?.login?.stateCode);
  const unitType = useSelector(
    (state) =>
      state?.productionDetails?.productionDetails?.productionType?.UnitName
  );

  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    getValues,
    reset,
    setError,
    setValue,
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: getDefaultData({
      opertatorType: stepperOptions.STEPS[activeStep],
      operatorId: staffNo,
      pcbType: productionSubType.UnitName,
    }),
    mode: "onChange",
  });
  useEffect(() => {
    setSubmitEnabled(!errors?.pcbNo && isValid);
  }, [errors?.pcbNo, isValid]);
  useEffect(() => {
    console.log(" errors --> ", errors);
  }, [errors]);

  const getPayload = () => {
    const currentOperation = stepperOptions.STEPS[activeStep];
    const {
      Process: currProcessName,
      // PrevProcess: prevProcessName,
      NextProcess: nextProcessName,
      MainProcess: processCode,
    } = stepperOptions[currentOperation];
    return {
      UniqueItemId: getValues().pcbNo,
      processId: processId, //backend
      prodId: productionDetails.activeProcessDetails, //backend
      inwardInchId: Number(getValues().operatorId),
      inwardStatus: getValues().operationStatus, //backend
      inwardRemarks: getValues().inwardRemarks,
      processCode: activeProcessCode,
      curProcessName: currProcessName,
      prevProcess: "",
      nextProcessName: nextProcessName,
      config: {
        stateCode: stateCode,
        unitPcbType: productionSubType?.UnitName.includes("-")
          ? productionSubType?.UnitName.split("-")[1].charAt(0)
          : productionSubType?.UnitName.charAt(0),
      },
    };
  };
  useEffect(() => {
    if (errors.pcbNo) return;
    const currPcbNo = getValues().pcbNo;
    if (!currPcbNo) return;
    async function validatePcbNo() {
      const unit = unitType.split("-")[1].charAt(0);
      console.log(unit);
      if (currPcbNo) {
        const payload = {
          reqno: currPcbNo,
          prodId: productionDetails.activeProcessDetails,
          stateCode: stateCode,
          unitType: unit,
        };
        const resp = await axios.post(validPcbNumber, payload);
        if (resp.data.valid) {
          setSubmitEnabled(true);
        } else {
          setError("pcbNo", { type: "custom", message: resp.data.message });
          setSubmitEnabled(false);
        }
      }
    }

    validatePcbNo();
  }, [getValues().pcbNo]);

  const onSubmit = async (data) => {
    // const mydata = getValues();
    const payload = {
      UniqueItemId: getValues().pcbNo,
      processId: processId, //backend
      prodId: productionDetails.activeProcessDetails, //backend
      inwardInchId: Number(getValues().operatorId),
      inwardStatus: getValues().operationStatus, //backend
      inwardRemarks: getValues().inwardRemarks,
      processCode: activeProcessCode,
      curProcessName: currProcessName,
      prevProcess: "",
      nextProcessName: nextProcessName,
      config: {
        stateCode: stateCode,
        unitPcbType: productionSubType?.UnitName.includes("-")
          ? productionSubType?.UnitName.split("-")[1].charAt(0)
          : productionSubType?.UnitName.charAt(0),
      },
    };
    try {
      const resp = await axios.post(insert_lm, payload);
      if (resp.data.Status == "OK") {
        // const { msgHeader, msg, msgType } = resp.data.ShowMessage;
        lastScannedRef.current = data.pcbNo;
        // console.log("ok ok ok", msgHeader, msg, msgType);
        setSuccessMessage({ msg: "LM-IN Completed Sucessfully" });
        // console.log("setting success msg --> ", msg);

        // setModalOpen(true);
        reset();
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
      setValue("pcbNo", "");
    }
  };
  return (
    <Card
      variant="outlined"
      className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780]"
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
      <div className="flex items-center justify-between w-full relative mb-10 ml-4">
        <div className="w-[100px] absolute left-0 ">
          <h2 variant="h6" className="text-xl self-start">
            {stepperOptions.STEPS[activeStep]}
          </h2>
        </div>
        <div className="text-center flex-1">
          <div>
            <h2 variant="h5" className="text-xl go-left">
              FACILITY OPERATION LOG
            </h2>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
        <GridContainer>
          <Grid item xs={12} color="white">
            <TextField
              label="Enter PCB No"
              {...register("pcbNo")}
              className="px-0 py-0 focus:outline-none"
              fullWidth
              error={!!errors?.pcbNo}
              helperText={errors.pcbNo?.message}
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
            />
            {/* {errors?.pcbNo?.message && (
              <p className="text-red-600">{errors.pcbNo.message}</p>
            )} */}
          </Grid>

          <Grid item xs={12} color="white">
            <TextField
              label="Operation Type"
              {...register("opertatorType")}
              fullWidth
              disabled
              error={!!errors?.opertatorType}
              helperText={errors.opertatorType?.message}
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
            />
            {/* {errors?.opertatorType?.message && (
              <p className="text-red-600">{errors.opertatorType.message}</p>
            )} */}
          </Grid>

          <Grid item xs={12} color="white">
            <TextField
              label="Inward Incharge Id"
              {...register("operatorId")}
              fullWidth
              disabled
              error={!!errors?.operatorId}
              helperText={errors.operatorId?.message}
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
            />
            {/* {errors?.operatorId?.message && (
              <p className="text-red-600">{errors.operatorId.message}</p>
            )} */}
          </Grid>

          <Grid item xs={12} color="white">
            <TextField
              label="Quantity"
              {...register("qty")}
              fullWidth
              disabled
              error={!!errors?.operationStatus}
              helperText={errors.operationStatus?.message}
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
            />
            {/* {errors?.operationStatus?.message && (
                <p className="text-red-600">{errors.operationStatus.message}</p>
              )} */}
          </Grid>

          <Grid item xs={12} color="white">
            <TextField
              label="Type"
              {...register("pcbType")}
              fullWidth
              disabled
              error={!!errors?.pcbType}
              helperText={errors.pcbType?.message}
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
            />
            {/* {errors?.pcbType?.message && (
              <p className="text-red-600">{errors.pcbType.message}</p>
            )} */}
          </Grid>

          <Grid item xs={12} color="white">
            {["LM-IN", "LM-OUT"].includes(stepperOptions.STEPS[activeStep]) ? (
              <TextField
                label="Inward Status"
                {...register("inwardReason")}
                fullWidth
                disabled
                error={!!errors?.operationStatus}
                helperText={errors.operationStatus?.message}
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
              />
            ) : (
              <FormControl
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
                <InputLabel id="operation-status-label">
                  Operation Status
                </InputLabel>{" "}
                {/* Add an InputLabel */}
                <Select
                  {...register("operationStatus")}
                  labelId="operation-status-label" //Important: Connect label to Select
                  sx={{ width: "100%", marginTop: "16px" }}
                >
                  {["Completed"].map((option, index) => (
                    <MenuItem key={index} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
            {/* {errors?.operationStatus?.message && (
              <p className="text-red-600">{errors.operationStatus.message}</p>
            )} */}
          </Grid>

          <Grid item xs={12} color="white">
            <TextField
              label="Inward Remarks"
              {...register("inwardRemarks")}
              fullWidth
              disabled
              error={!!errors?.operationStatus}
              helperText={errors.operationStatus?.message}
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
            />

            {/* {errors?.operationStatus?.message && (
              <p className="text-red-600">{errors.operationStatus.message}</p>
            )} */}
          </Grid>
        </GridContainer>
        <div className="mt-4 flex justify-end">
          <p>Last Scanned : {lastScannedRef.current}</p>
        </div>
        <div className=" w-full flex justify-center mt-12">
          <Button variant="contained" type="submit" disabled={!submitEnabled}>
            Submit
          </Button>
        </div>
      </form>

      {/* {popupMsg.message.header && (
        <CustomModal
          popupMsg={popupMsg}
          header={popupMsg?.message?.header}
          body={popupMsg?.message?.body}
          buttonCode={popupMsg?.message?.buttonCode}
        />
      )} */}

      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}

      <AppModal
        message={popupMsg}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </Card>
  );
};

export default LMIN;
