import { yupResolver } from "@hookform/resolvers/yup";
import {
  Button,
  Card,
  CircularProgress,
  IconButton,
  InputAdornment,
  styled,
  TextField,
  Tooltip,
  useMediaQuery,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import * as yup from "yup";
import {
  getOperationDetails,
  insert_pcbts_opr_1,
  isAllprocessCompleted,
  validPcbNumber,
} from "../../../utils/url";
import AppModal from "../../common/AppModal";
import getDatabaseServerTime from "../../common/GetServerTimeDataBaseFormate";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { PCBTS_OPR1_Schema } from "../../Schema/finalSchema";
import "../utils/Inspection.css";
import GetButtons from "../../common/ModalButtons";

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr",
  gridTemplateRows: "1fr 1fr",
  columnGap: "25px",
  rowGap: "35px",
});

const voltageFieldMap = {
  "PCB-CU-LOGIC": [
    {
      name: "cLogicV1",
      label: "VOLTAGE ACROSS TP1 & TP2 (3.2v - 3.4v)",
      min: 3.2,
      max: 3.4,
    },
    {
      name: "cLogicV2",
      label: "VOLTAGE ACROSS BT1 (2.9v - 3.55v)",
      min: 2.9,
      max: 3.55,
    },
    {
      name: "cLogicV3",
      label: "VOLTAGE ACROSS BT2 (2.9v - 3.55v)",
      min: 2.9,
      max: 3.55,
    },
  ],
  "PCB-BU-LOGIC": [
    {
      name: "bLogicV1",
      label: "VOLTAGE ACROSS TP8 & TP9 (3.2v - 3.4v)",
      min: 3.2,
      max: 3.4,
    },
    {
      name: "bLogicV2",
      label: "VOLTAGE ACROSS BT1 (2.9v - 3.55v)",
      min: 2.9,
      max: 3.55,
    },
    {
      name: "bLogicV3",
      label: "VOLTAGE ACROSS BT2 (2.9v - 3.55v)",
      min: 2.9,
      max: 3.55,
    },
  ],
  "PCB-VVPAT-LOGIC": [
    {
      name: "vLogicV1",
      label: "VOLTAGE ACROSS BT1 (3.19v - 4v)",
      min: 3.19,
      max: 4,
    },
    {
      name: "vLogicV2",
      label: "VOLTAGE ACROSS BT2 (3.19v - 4v)",
      min: 3.19,
      max: 4,
    },
  ],
  "PCB-CU-INTERFACE": [
    // {
    //   name: "cInterfaceV1",
    //   label: "VOLTAGE ACROSS T4 & T9 (4 - 5)",
    //   min: 4.0,
    //   max: 5,
    // },
    {
      name: "cInterfaceV1",
      label: "VOLTAGE ACROSS T10 & T11 (3.2v - 3.4v)",
      min: 3.2,
      max: 3.4,
    },
    // {
    //   name: "cInterfaceV3",
    //   label: "VOLTAGE ACROSS BT1 & BT2 (3 - 4)",
    //   min: 3,
    //   max: 4,
    // },
  ],
  "PCB-BU-INTERFACE": [
    // {
    //   name: "bInterfaceV1",
    //   label: "VOLTAGE ACROSS T1 & T3 (4.30 - 5)",
    //   min: 4.3,
    //   max: 5,
    // },
    {
      name: "bInterfaceV1",
      label: "VOLTAGE ACROSS T6 & T5 (3.2v - 3.4v)",
      min: 3.2,
      max: 3.4,
    },
  ],
  "PCB-VVPAT-INTERFACE": [
    {
      name: "vInterfaceV1",
      label: "VOLTAGE ACROSS TP81 & TP84 (8 - 9.5)",
      min: 8,
      max: 9.5,
    },
    {
      name: "vInterfaceV2",
      label: "VOLTAGE ACROSS TP57 & TP55 (3.20 - 3.50)",
      min: 3.2,
      max: 3.5,
    },
    {
      name: "vInterfaceV3",
      label: "VOLTAGE ACROSS TP76 & TP77 (-3.20 - 1.0)",
      min: -3.2,
      max: 1.0,
    },
    {
      name: "vInterfaceV4",
      label: "VOLTAGE ACROSS TP70 & TP12 (7.10 - 7.70)",
      min: 7.1,
      max: 7.7,
    },
    {
      name: "vInterfaceV5",
      label: "VOLTAGE ACROSS (PIN 23 & 21) OF P29 CONNECTOR (0 - 2)",
      min: 0,
      max: 2,
    },
    {
      name: "vInterfaceV6",
      label: "VOLTAGE ACROSS (PIN 24 & 21) OF P29 CONNECTOR (0 - 2)",
      min: 0,
      max: 2,
    },
  ],
};

const PCBTSOPR1 = ({ stepperOptions, activeStep }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState({});
  const [operationId, setOperationId] = useState(null);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const isHd = useMediaQuery("(max-width:1337px)");
  const [enableVoltage, setEnableVoltage] = useState(false);

  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails,
  } = useSelector((state) => state?.productionDetails?.productionDetails);
  const processId = useSelector((state) => state.productionDetails?.processId);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode,
  );
  const { stateCode, sbuId } = useSelector((state) => state.login?.login);

  const createSchema = (unitName) => {
    const voltageFields = voltageFieldMap[unitName] || [];

    voltageFields.forEach((field) => {
      PCBTS_OPR1_Schema[field.name] = yup
        .number()
        .typeError("Must be a number")
        .required(`${field.label} is required`)
        .min(field.min, `Voltage range (${field.min} to ${field.max})`)
        .max(field.max, `Voltage range (${field.min} to ${field.max})`);
    });
    return yup.object().shape(PCBTS_OPR1_Schema);
  };

  const schema = createSchema(ProductionSubUnitName);

  const currentOperation = stepperOptions.STEPS[activeStep];
  const prvOperationType = stepperOptions[currentOperation].PrevProcess;
  const currentOperationType = stepperOptions[currentOperation].Process;
  const nextOperationType = stepperOptions[currentOperation].NextProcess;

  const {
    register,
    // handleSubmit,
    formState: { errors },
    watch,
    getValues,
    reset,
    setValue,
    setError,
    trigger,
    resetField,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      pcbNo: "",
      qty: 1,
      operationType: currentOperationType,
      operatorId: staffNo,
      inwardReason: "NA",
      pcbType: ProductionSubUnitName,
      operationStatus: "",
      operation: "N/A",
    },
    mode: "onChange",
  });

  const pcbNo = watch("pcbNo");

  const [status, setStatus] = useState("");
  const [lastSubmittedPcb, setLastSubmittedPcb] = useState("");
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);
  const [isWaiting, setIsWaiting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const watchedValues = watch();
  const hasSubmittedRef = useRef(false);
  const isResettingRef = useRef(false);
  const debounceRef = useRef(null);

  const validateFields = () => {
    const voltageFields = voltageFieldMap[ProductionSubUnitName] || [];

    if (!watchedValues.pcbNo) return { allFilled: false, pass: false };

    let allFilled = true;

    let pass = true;

    let voltagePayload = {};

    for (let f of voltageFields) {
      const val = parseFloat(watchedValues[f.name]);
      if (isNaN(val) || watchedValues[f.name] === "") {
        allFilled = false;
        pass = false;
      } else if (val < f.min || val > f.max) {
        pass = false;
      }
      voltagePayload[f.label] = val;
    }

    return { allFilled, pass, voltagePayload };
  };

  useEffect(() => {
    if (isResettingRef.current) return;

    const { allFilled, pass } = validateFields();

    setIsButtonDisabled(!allFilled);

    setStatus(allFilled ? (pass ? "Pass" : "Fail") : "");

    if (!allFilled) {
      setIsWaiting(false);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    setIsWaiting(true);

    debounceRef.current = setTimeout(() => {
      if (!hasSubmittedRef.current && allFilled) {
        setIsWaiting(false);

        hasSubmittedRef.current = true;

        autoSubmit();
      }
    }, 2500);
  }, [watchedValues]);

  useEffect(() => {
    async function getProcessId() {
      const currentOperation = stepperOptions.STEPS[activeStep];
      const processName = stepperOptions[currentOperation].Process;
      try {
        const payload = {
          operationName: processName,
        };
        const respOperationDetails = await axios.post(
          getOperationDetails,
          payload,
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

  async function checkAllprocessCompleted() {
    try {
      const payload = {
        uniqueItemId: pcbNo,
        prodId: activeProcessDetails,
        prevProcessName: prvOperationType,
        curProcessName: currentOperationType,
        nextProcessName: nextOperationType,
        processCode: activeProcessCode,
        processId: Number(processId),
      };
      const isValid = await trigger("pcbNo");
      if (pcbNo && isValid) {
        const resp = await axios.post(isAllprocessCompleted, payload);
        if (resp.data.Status == "OK") {
          setEnableVoltage(true);
        }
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
      setEnableVoltage(false);
    }
  }

  useEffect(() => {
    setEnableVoltage(false);
    if (!pcbNo) return;
    async function validatePcbNo() {
      const isValid = await trigger("pcbNo");
      if (pcbNo && isValid) {
        const unit = ProductionUnitName.split("-")[1].charAt(0);
        const payload = {
          reqno: pcbNo,
          prodId: activeProcessDetails,
          stateCode: stateCode,
          unitType: unit,
          sbuId: sbuId,
        };
        const resp = await axios.post(validPcbNumber, payload);
        if (!resp.data.valid) {
          setError("pcbNo", { type: "custom", message: resp.data.message });
          setEnableVoltage(false);
        } else {
          checkAllprocessCompleted();
          // setEnableVoltage(true);
        }
      } else {
        setEnableVoltage(false);
      }
    }

    validatePcbNo();
  }, [pcbNo]);

  function GetVolatageName(inputString) {
    // Remove "VOLTAGE ACROSS "
    const trimmedString = inputString.replace(/^VOLTAGE ACROSS /, "");

    // Find the index of the opening parenthesis
    const openParenthesisIndex = trimmedString.indexOf("(");

    if (openParenthesisIndex === 0) {
      return trimmedString;
    }

    if (openParenthesisIndex !== -1) {
      // Extract the substring from the beginning to before the opening parenthesis
      const identifier = trimmedString.substring(0, openParenthesisIndex);
      return identifier.trim(); // Remove any leading/trailing whitespace
    } else {
      return null; // Or undefined, or an empty string
    }
  }

  const autoSubmit = async () => {
    const data = getValues();
    const timee = await getDatabaseServerTime();

    const { allFilled, pass, voltagePayload } = validateFields();
    if (!allFilled) return;

    function generateOsdString(data) {
      const pairs = {};
      for (const key in data) {
        if (data.hasOwnProperty(key)) {
          pairs[GetVolatageName(key)] = data[key];
        }
      }

      return [pairs];
    }

    data.status = pass ? "P" : "F";
    setIsSubmitting(true);

    const osdFormat = {
      voltages: generateOsdString(voltagePayload),
      status: data.status,
      oprId: String(staffNo),
      dt: timee,
    };

    const payload = {
      uniqueItemId: pcbNo,
      processId: Number(processId),
      prodId: Number(activeProcessDetails),
      operatorId: Number(staffNo),
      operationId: Number(operationId),
      status: data.status,
      processCode: activeProcessCode,
      curProcessName: currentOperationType,
      prevProcessName: prvOperationType,
      nextProcessName: nextOperationType,
      osdObj: osdFormat,
      pcbType: ProductionSubUnitName,
    };

    console.log("finalpayload", payload);

    try {
      const response = await axios.post(insert_pcbts_opr_1, payload);

      if (response.status === 200) {
        setLastSubmittedPcb(data.pcbNo);
        setSuccessMessage({ msg: "PCBTS-OPR-1 Completed Successfully" });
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
      const emptyValues = { pcbNo: "" };
      voltageFieldMap[ProductionSubUnitName].forEach(
        (f) => (emptyValues[f.name] = ""),
      );
      isResettingRef.current = true;
      if (debounceRef.current) clearTimeout(debounceRef.current);
      reset(emptyValues);
      setStatus("");
      setIsButtonDisabled(true);
      setIsWaiting(false);
      setTimeout(() => {
        isResettingRef.current = false;
        hasSubmittedRef.current = false;
        setIsSubmitting(false);
      }, 0);
      setIsSubmitting(false);
      setEnableVoltage(false);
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
      <div className="flex flex-col items-center justify-between w-full relative mb-10 ml-4">
        <div className="absolute left-0 ">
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

      <form className="flex flex-col">
        <GridContainer>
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
              "& .css-16wblaj-MuiInputBase-input-MuiOutlinedInput-input": {
                height: "-webkit-fill-available",
              },
            }}
          >
            <TextField
              label="Enter PCB No"
              {...register("pcbNo")}
              className="px-0 py-0 focus:outline-none"
              fullWidth
              autoFocus={true}
              onChange={(e) => {
                setValue("pcbNo", e.target.value.toUpperCase().trim());
              }}
            />
            {errors?.pcbNo?.message && (
              <p className="text-red-600">{errors.pcbNo.message}</p>
            )}
          </Grid>

          <Grid
            item
            xs={12}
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
            <TextField
              label="Type"
              {...register("pcbType")}
              fullWidth
              disabled
            />
            {errors?.pcbType?.message && (
              <p className="text-red-600">{errors.pcbType.message}</p>
            )}
          </Grid>

          <Grid
            item
            xs={12}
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
            <Tooltip title={watch("operationType")} placement="bottom">
              <TextField
                label="Operation Type"
                {...register("operationType")}
                fullWidth
                disabled
                InputProps={{
                  style: {
                    fontSize: isHd ? "0.8rem" : "0.9rem",
                  },
                }}
              />
            </Tooltip>
            {errors?.operationType?.message && (
              <p className="text-red-600">{errors.operationType.message}</p>
            )}
          </Grid>

          {voltageFieldMap[ProductionSubUnitName]?.map((field, index) => (
            <Grid
              key={field.name}
              item
              xs={12}
              sx={{
                "& .MuiInputBase-root": {
                  height: isHd ? 40 : 45,
                },
                "& .MuiFormLabel-root": {
                  top: isHd ? "-3px" : "-4px",
                  fontSize: isHd ? "0.8rem" : "1rem",
                  paddingRight: isHd ? "50px" : "45px",
                },
                "& .css-16wblaj-MuiInputBase-input-MuiOutlinedInput-input": {
                  height: "-webkit-fill-available",
                },
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <span className="text-black font-bold">{index + 1}.</span>
                <Tooltip title={field.label} placement="bottom">
                  <TextField
                    label={field.label}
                    {...register(field.name)}
                    sx={{
                      "& .css-1dune0f-MuiInputBase-input-MuiOutlinedInput-input":
                        {
                          height: "-webkit-fill-available;",
                        },
                    }}
                    type="number"
                    inputProps={{
                      step: "0.01",
                      min: "0",
                    }}
                    disabled={!enableVoltage}
                    className="px-0 py-0 focus:outline-none"
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <Tooltip title="Voltage" placement="right">
                            <IconButton aria-label="toggle unit">
                              <span className="text-black text-md font-bold">
                                V
                              </span>
                            </IconButton>
                          </Tooltip>
                        </InputAdornment>
                      ),
                    }}
                    fullWidth
                  />
                </Tooltip>
              </div>
              {errors?.[field.name]?.message && (
                <p className="text-red-600">{errors[field.name].message}</p>
              )}
            </Grid>
          ))}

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
              "& .MuiInputLabel-root": {
                color: "gray",
                "&.Mui-disabled": {
                  color: "gray !important",
                },
              },
            }}
          >
            <TextField
              label="Status"
              variant="outlined"
              value={status}
              disabled
              fullWidth
              sx={{
                input: {
                  color:
                    status === "Pass"
                      ? "green"
                      : status === "Fail"
                        ? "red"
                        : "gray",

                  fontWeight: "bold",
                },
              }}
            />

            {errors?.operationStatus?.message && (
              <p className="text-red-600">{errors.operationStatus.message}</p>
            )}
          </Grid>
        </GridContainer>

        <div className="mt-5 flex justify-end">
          <p>
            Last Scanned :
            <span className="font-semibold"> {lastSubmittedPcb}</span>
          </p>
        </div>

        <div className="flex justify-center items-center mt-6">
          <Button
            type="button"
            variant="contained"
            color="primary"
            disabled={isButtonDisabled || isWaiting || isSubmitting}
            startIcon={
              (isWaiting || isSubmitting) && (
                <CircularProgress color="inherit" size={20} />
              )
            }
            onClick={autoSubmit}
          >
            {isSubmitting
              ? "Submitting..."
              : isWaiting
                ? "Loading.."
                : "Submit"}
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

export default PCBTSOPR1;
