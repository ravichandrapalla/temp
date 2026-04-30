import "../utils/LaserMark.css";
import React, { useEffect, useRef, useState } from "react";
import {
  Card,
  Dialog,
  FormControl,
  FormLabel,
  InputLabel,
  MenuItem,
  Select,
  styled,
  useMediaQuery,
} from "@mui/material";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useSelector } from "react-redux";
import * as yup from "yup";
import axios from "axios";
import {
  getOperationDetails,
  insert_lm_opr_1,
  isValidSMFIGRefNoByPcbNo,
  validPcbNumber,
} from "../../../utils/url";
import CustomModal from "../../common/CustomModal";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { Watch } from "lucide-react";
import { getMenuOptions } from "../../../globals";
import { LM_OPR1_Schema } from "../../Schema/finalSchema";
import FormTextField from "../../MuiComponents/FormTextField";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextArea from "../../MuiComponents/FormTextArea";
import GetButtons from "../../common/ModalButtons";

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr 1fr",
  columnGap: "25px",
  rowGap: "35px",
});

const getDefaultData = ({ pcbType, operatorId, operationType }) => {
  const defaultValues = {
    pcbNo: "",
    operationType: `${operationType}:LASER MARKING`,
    operatorId: operatorId,
    inwardReason: "NA",
    pcbType: pcbType,
    operationStatus: "Completed",
    operation: "",
    qty: 1,
  };
  return defaultValues;
};
const statusOptions = [
  { label: "Completed", value: "C" },
  { label: "Rejected", value: "R" },
  { label: "Failed", value: "F" },
  { label: "Pass", value: "P" },
];

const LMOPRONE = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const areaTracking = useRef();
  const isHd = useMediaQuery("(max-width:1337px)");
  const [modalOpen, setModalOpen] = useState(false);
  const [operationId, setOperationId] = useState(null);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const lastScannedRef = useRef(null);
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const [areAllValid, setAreAllValid] = useState({
    pcbNoValid: false,
    operationValid: false,
  });
  const [successMessage, setSuccessMessage] = useState({});
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );
  // const processId = useSelector((state) => state.productionDetails?.processId);
  const stateCode = useSelector((state) => state.login?.login?.stateCode);
  const unitType = useSelector(
    (state) =>
      state?.productionDetails?.productionDetails?.productionType?.UnitName
  );
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );
  const { productionSubType } = productionDetails;
  const {
    productionType: { UnitName },
  } = productionDetails;

  const formMethods = useForm({
    resolver: yupResolver(LM_OPR1_Schema),
    defaultValues: getDefaultData({
      operationType: stepperOptions.STEPS[activeStep],
      operatorId: staffNo,
      pcbType: productionSubType.UnitName,
      operation: "",
    }),
    mode: "onChange",
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    getValues,
    setError,
    setValue,
    resetField,
    trigger,
    watch,
    clearErrors,
  } = formMethods;

  const pcbNo = watch("pcbNo");
  const smfigRefNo = watch("operation");

  const getPayload = () => {
    const currentOperation = stepperOptions.STEPS[activeStep];
    const {
      Process: currProcessName,
      PrevProcess: prevProcessName,
      NextProcess: nextProcessName,
      MainProcess: processCode,
    } = stepperOptions[currentOperation];
    return {
      uniqueItemId: getValues().pcbNo,
      // processId: processId, //backend,
      sbuId,
      prodId: productionDetails.activeProcessDetails,
      operatorId: Number(getValues().operatorId),
      operationId: operationId,
      operationStatus: getValues().operationStatus,
      osd: smfigRefNo.trim(),
      processCode: activeProcessCode,
      curProcessName: currProcessName,
      prevProcessName: prevProcessName,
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
    async function getProcessId() {
      const currentOperation = stepperOptions.STEPS[activeStep];
      const processName = stepperOptions[currentOperation].Process;
      try {
        const payload = { operationName: processName };
        const respOperationDetails = await axios.post(
          getOperationDetails,
          payload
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
  }, []);

  async function validateSMFIGRefNo() {
    const currentOperation = stepperOptions.STEPS[activeStep];
    const { MainProcess: processCode } = stepperOptions[currentOperation];

    const isValid = await trigger("operation");

    if (smfigRefNo && isValid) {
      areaTracking?.current?.blur();
      areaTracking?.current?.focus();
      try {
        const payload = {
          smfIgRefNo: smfigRefNo,
          prodId: productionDetails.activeProcessDetails,
          unitType: UnitName,
          pcbType: productionSubType?.UnitName?.split("-")[2],
          processCode: processCode,
          sbuId,
        };
        const resp = await axios.post(isValidSMFIGRefNoByPcbNo, payload);

        const { valid, qty, remainingPackageQty } = resp.data;

        if (valid && remainingPackageQty <= 0) {
          const newState = {
            message: {
              header: "LM-OPR-1",
              body: `${smfigRefNo} already Utilized`,
              buttonCode: 0,
            },
          };
          setPopupMsg(newState);
          setModalOpen(true);
          setValue("qty", qty);

          setAreAllValid((prev) => ({ ...prev, operationValid: false }));
          // setValue("operation", "");
          resetField("operation");
        } else if (valid) {
          setAreAllValid((prev) => ({ ...prev, operationValid: true }));
          areaTracking?.current?.blur();
          areaTracking?.current?.focus();
        } else if (!valid) {
          areaTracking?.current?.blur();
          areaTracking?.current?.focus();
        }
      } catch (error) {
        setError("operation", {
          type: "custom",
          message: error?.response?.data?.ShowMessage.msg,
        });
        setAreAllValid((prev) => ({ ...prev, operationValid: false }));
      }
    }
  }

  useEffect(() => {
    if (!pcbNo) {
      clearErrors("pcbNo");
      return;
    }
    async function validatePcbNo() {
      const isValid = await trigger("pcbNo");

      if (pcbNo && isValid) {
        const unit = unitType.split("-")[1].charAt(0);
        const payload = {
          reqno: pcbNo,
          prodId: productionDetails.activeProcessDetails,
          stateCode: stateCode,
          unitType: unit,
          sbuId: sbuId,
        };

        const resp = await axios.post(validPcbNumber, payload);

        if (resp.data.valid) {
          setAreAllValid((prev) => ({ ...prev, pcbNoValid: true }));
          trackingRef?.current?.blur();
          trackingRef?.current?.focus();
          validateSMFIGRefNo();
        } else {
          trackingRef?.current?.blur();
          trackingRef?.current?.focus();
          setError("pcbNo", { type: "custom", message: resp.data.message });
          setAreAllValid((prev) => ({ ...prev, pcbNoValid: false }));
        }
      }
    }
    setAreAllValid((prev) => ({ ...prev, pcbNoValid: false }));
    validatePcbNo();
  }, [pcbNo]);

  const postData = async (data) => {
    const payload = getPayload(data);
    if (!payload.operationId) return;
    try {
      const resp = await axios.post(insert_lm_opr_1, payload);
      if (resp.data.Status == "OK") {
        lastScannedRef.current = data.pcbNo;
        setSuccessMessage({ msg: "LM-OPR-1 Completed Sucessfully" });
        resetField("pcbNo");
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
      resetField("pcbNo");
      return;
    }
  };

  // useEffect(() => {
  //   areaTracking?.current?.focus();
  // }, []);

  useEffect(() => {
    if (!smfigRefNo.trim()) return;

    setAreAllValid((prev) => ({ ...prev, operationValid: false }));
    // if (validateSmfRefNo(smfigRefNo)) validatePcbNo();
    validateSMFIGRefNo();
  }, [smfigRefNo]);

  const onSubmit = (data) => {
    const mydata = getValues();
    // console.log("Submit Data:", data, "mydata", mydata);
    postData(data);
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
            <h2 variant="h5" className="text-2xl font-bold go-left">
              FACILITY OPERATION LOG
            </h2>
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
        {/* <GridContainer>
          <Grid item color="white">
            <TextField
              label="Enter PCB No"
              {...register("pcbNo")}
              className="px-0 py-0 focus:outline-none"
              fullWidth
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
          </Grid>

          <Grid item color="white">
            <TextField
              label="Operation Type"
              {...register("operationType")}
              fullWidth
              disabled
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
              error={!!errors?.operationType}
              helperText={errors.operationType?.message}
            />
          </Grid>

          <Grid item color="white">
            <TextField
              label="Inward Incharge Id"
              {...register("operatorId")}
              fullWidth
              disabled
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
              error={!!errors?.operatorId}
              helperText={errors.operatorId?.message}
            />
          </Grid>

          <Grid item color="white">
            <TextField
              label="Type"
              {...register("pcbType")}
              fullWidth
              disabled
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
              error={!!errors?.pcbType}
              helperText={errors.pcbType?.message}
            />
          </Grid>

          <Grid item color="white">
            <FormControl
              variant="outlined"
              fullWidth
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
              error={!!errors?.operationStatus}
              helperText={errors.operationStatus?.message}
            >
              <InputLabel id="status-id">Select Status</InputLabel>
              <Select
                label="Select an option"
                {...register("operationStatus")}
                labelId="status-id"
                id="id-status"
                defaultValue="C"
                disabled
              >
                {statusOptions.map((o) => (
                  <MenuItem key={o.label} value={o.value}>
                    {o.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item color="white">
            <TextField
              id="my-textarea"
              label="Operation"
              multiline
              rows={3}
              disabled={!!errors?.pcbNo || !pcbNo}
              {...register("operation")}
              fullWidth
              error={!!errors?.operation}
              helperText={errors.operation?.message}
            />
          </Grid>
        </GridContainer> */}

        <FormLayout cols={3} rows={3} gap={3}>
          <FormProvider {...formMethods}>
            <FormTextField
              name="pcbNo"
              label="Enter PCB No"
              needCapital={true}
              ref={trackingRef}
            />

            <FormTextField
              name="operationType"
              label="Operation Type"
              disabled
            />

            <FormTextArea
              name="operation"
              label="Operation"
              itemProps={{ gridColumn: "3 / 4", gridRow: "1 / 3" }}
              rows={6}
              ref={areaTracking}
              disabled={!pcbNo || errors?.pcbNo}
            />

            <FormTextField
              name="operatorId"
              label="Inward Incharge Id"
              disabled
            />
            <FormTextField name="pcbType" label="Type" disabled />
            <FormTextField
              name="operationStatus"
              label="Select Status"
              disabled
              itemProps={{ gridColumn: "1 / 2", gridRow: "3 / 4" }}
            />
          </FormProvider>
        </FormLayout>

        <div className="mt-4 flex justify-end">
          <p>
            Last Scanned :
            <span className="font-semibold"> {lastScannedRef.current}</span>
          </p>
        </div>
        <div className="w-full flex justify-center mt-12">
          <Button variant="contained" type="submit" disabled={!isValid}>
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

export default LMOPRONE;
