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
  isValidSMFIGRefNoByPcbNo,
  postOperationTwo,
  validPcbNumber,
} from "../../../utils/url";
import { useSelector } from "react-redux";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { WS_OPR2_Schema } from "../../Schema/finalSchema";
import GetButtons from "../../common/ModalButtons";

// const formSchema = yup.object({
//   pcbSide: yup.string().required("This field is required"),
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
//   operationType: yup.string().required("This field is required"),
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
  // { label: " ", value: "" },
  // { label: "Rejected", value: "R" },
  // { label: "Failed", value: "F" },
  { label: "Pass", value: "P" },
];

const pcbOptions = [
  // { label: " ", value: "" },
  { label: "Top", value: "T" },
  { label: "Bottom", value: "B" },
];

const WSOPR2 = ({ stepperOptions, activeStep }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [successMessage, setSuccessMessage] = useState({});
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );
  const [operationId, setOperationId] = useState(null);
  const lastScannedRef = useRef(null);
  const stateCode = useSelector((state) => state.login?.login?.stateCode);
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );
  const unitType = useSelector(
    (state) => state?.productionDetails?.productionDetails?.unitType
  );
  const { sbuId } = useSelector((state) => state?.login?.login);
  const { productionSubType, productionType } = productionDetails;
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const processId = useSelector((state) => state.productionDetails?.processId);
  const currentOperation = stepperOptions.STEPS[activeStep];
  const isHd = useMediaQuery("(max-width:1337px)");

  const {
    productionType: { UnitName: ProductionUnitName },
    activeProcessDetails,
  } = useSelector((state) => state?.productionDetails?.productionDetails);

  const {
    handleSubmit,
    register,
    formState: { errors, isValid },
    setValue,
    reset,
    watch,
    setError,
    trigger,
    resetField,
  } = useForm({
    resolver: yupResolver(WS_OPR2_Schema),
    defaultValues: {
      pcbNo: "",
      pcbSide: "T",
      operationType: "WS-OPR-2:MANUAL SOLDERING",
      pcbType: productionSubType.UnitName,
      operationStatus: "P",
      operation: "",
    },
    mode: "onChange",
  });

  // const pcbNoRef = watch("pcbNo");
  // const pcbSide = watch("pcbSide");
  // const operationStatus = watch("operationStatus");

  const { pcbNo, pcbSide, operationStatus } = watch();

  // const applicableOperationType =
  //   pcbSide === "T"
  //     ? "WS-OPR-2:WS AOI-TOP"
  //     : pcbSide === "B"
  //     ? "WS-OPR-2:WS AOI-BOTTOM"
  //     : "";

  // const pcbSideDefaultFill = productionSubType?.UnitName.includes("LOGIC")
  //   ? ""
  //   : "T";

  useEffect(() => {
    if (!pcbNo) return;

    async function validatePcbNo() {
      const isValid = await trigger("pcbNo");
      if (pcbNo && isValid) {
        const unit = ProductionUnitName.split("-")[1].charAt(0);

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
          validateSMFIGRefNo();
        }
      }
    }

    validatePcbNo();
  }, [pcbNo]);

  const postData = async () => {
    const { pcbNo, operationStatus, operation } = watch();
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
      prodId: productionDetails.activeProcessDetails,
      sbuId,
      operationId: operationId,
      operatorId: Number(staffNo),
      operationStatus: operationStatus,
      osd: operation,
      processCode: activeProcessCode,
      prevProcessName: prevProcessName,
      curProcessName: currProcessName,
      nextProcessName: nextProcessName,
      pcbSide: pcbSide,
      config: {
        pcbType: productionSubType?.UnitName,
        unitType: productionType.UnitName,
        stateCode: stateCode,
        unitPcbType: productionSubType?.UnitName.includes("-")
          ? productionSubType?.UnitName.split("-")[1].charAt(0)
          : productionSubType?.UnitName.charAt(0),
      },
    };

    try {
      console.log("Payload :", payload);
      const resp = await axios.post(postOperationTwo, payload);
      if (resp.data.Status == "OK") {
        lastScannedRef.current = pcbNo;
        setSuccessMessage({ msg: "Operation Sucessfully completed" });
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

  useEffect(() => {
    async function getProcessId() {
      const currentOperation = stepperOptions.STEPS[activeStep];
      const processName = stepperOptions[currentOperation].Process;
      try {
        const params = {
          operationName: watch("operationType"),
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
  }, []);

  async function validateSMFIGRefNo() {
    if (!watch("operation")) return;
    const currentOperation = stepperOptions.STEPS[activeStep];
    const { MainProcess: processCode } = stepperOptions[currentOperation];
    const valid = await trigger("operation");
    if (watch("operation") && valid) {
      try {
        const payload = {
          smfIgRefNo: watch("operation"),
          unitType: ProductionUnitName,
          pcbType: productionSubType?.UnitName?.split("-")[2],
          processCode: processCode,
          prodId: activeProcessDetails,
          sbuId,
        };
        const resp = await axios.post(isValidSMFIGRefNoByPcbNo, payload);

        const { valid, remainingPackageQty } = resp.data;

        console.log("resp.data", resp.data);

        if (valid && remainingPackageQty <= 0) {
          const newState = {
            message: {
              header: "WS-OPR-2",
              body: `SMF No : ${watch("operation")} already Utilized ..!`,
              buttonCode: 0,
            },
          };
          setPopupMsg(newState);
          setModalOpen(true);
          resetField("operation");
        }
      } catch (error) {
        setError("operation", {
          type: "custom",
          message: error?.response?.data?.ShowMessage?.msg,
        });
      }
    }
  }

  useEffect(() => {
    validateSMFIGRefNo();
  }, [watch("operation")]);

  const handleOnSubmit = () => {
    postData();
  };

  // useEffect(() => {
  //   if (pcbSideDefaultFill) {
  //     setValue("pcbSide", "T");
  //   } else {
  //     setValue("pcbSide", "");
  //   }
  // }, [pcbSideDefaultFill]);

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
          <Grid
            item
            xs={12}
            sm={6}
            md={4}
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
              <InputLabel id="status-id">Select Pcb Side</InputLabel>
              <Select
                label="Select an option"
                {...register("pcbSide")}
                labelId="status-id"
                id="id-status"
                disabled={true}
                defaultValue={"T"}
                // defaultValue={
                //   productionSubType?.UnitName.includes("LOGIC") ? "" : "T"
                // }
                // value={watch("pcbSide")}
              >
                {pcbOptions.map((o) => (
                  <MenuItem key={o.label} value={o.value}>
                    {o.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {errors?.pcbSide?.message && (
              <p className="text-red-600">{errors?.pcbSide.message}</p>
            )}
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <TextField
              label="PCB No"
              {...register("pcbNo")}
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
              disabled={!pcbSide}
              onChange={(e) => {
                const inputValue = e.target.value;
                const upperCasedValue = inputValue.toUpperCase();
                setValue("pcbNo", upperCasedValue);
              }}
              error={!!errors?.pcbNo}
              helperText={errors?.pcbNo?.message}
            />
            {/* {errors?.pcbNo?.message && (
              <p className="text-red-600">{errors?.pcbNo.message}</p>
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
              "& .MuiFormLabel-root": {
                top: isHd ? "-6px" : "-4px",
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
                disabled
                defaultValue="P"
                value={watch("operationStatus")}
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

          <Grid item xs={12} sm={6} md={4}>
            <TextField
              label="Operation Type"
              {...register("operationType")}
              // value={applicableOperationType}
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
              }}
            />
            {errors?.operationType?.message && (
              <p className="text-red-600">{errors?.operationType?.message}</p>
            )}
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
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
            />
            {errors?.pcbType?.message && (
              <p className="text-red-600">{errors?.pcbType.message}</p>
            )}
          </Grid>

          <Grid item xs={12}>
            <TextField
              id="my-textarea"
              label="Operation"
              multiline
              disabled={!watch("pcbNo") || errors?.pcbNo}
              rows={2}
              {...register("operation")}
              fullWidth
            />
            {errors?.operation?.message && (
              <p className="text-red-600">{errors?.operation.message}</p>
            )}
          </Grid>
        </GridContainer>

        <div className="mt-5 flex justify-end">
          <p>
            Last Scanned :
            <span className="font-semibold"> {lastScannedRef.current}</span>
          </p>
        </div>

        <div className="flex justify-center items-center mt-6">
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
export default WSOPR2;
