import { yupResolver } from "@hookform/resolvers/yup";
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
import Card from "@mui/material/Card";
import TextField from "@mui/material/TextField";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import {
  getOperationDetails,
  isAllPartNoConfigured,
  postOperationOne,
  validPcbNumber,
} from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { SMT_OPR1_Schema } from "../../Schema/finalSchema";
import FormLayout from "../../MuiComponents/FormLayout";
import FormCheckbox from "../../MuiComponents/FormCheckbox";
import FormSelect from "../../MuiComponents/FormSelect";
import FormTextField from "../../MuiComponents/FormTextField";
import FormTextArea from "../../MuiComponents/FormTextArea";
import GetButtons from "../../common/ModalButtons";

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr 1fr",
  columnGap: "25px",
  rowGap: "35px",
});

const statusOptions = [
  { label: "Pass", value: "P" },
  // { label: "Rejected", value: "R" },
  // { label: "Failed", value: "F" },
  // { label: "Pass", value: "P" },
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
const operationTypeOptions = [
  { label: "SMT-OPR-1:SMT ASSEMBLY-TOP", value: "T" },
  { label: "SMT-OPR-1:SMT ASSEMBLY-BOTTOM", value: "B" },
  { label: "", value: "" },
];

const SMTOPRONE = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const [successMessage, setSuccessMessage] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [submitEnabled, setSubmitEnabled] = useState(false);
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

  // const currentOperation = stepperOptions.STEPS[activeStep];
  // const processName = stepperOptions[currentOperation].Process;
  const getDefaultValue = () => {
    if (
      productionType?.UnitName.includes("BU") &&
      productionSubType?.includes("LOGIC")
    ) {
      return "T";
    } else if (productionSubType?.includes("LOGIC")) {
      return "";
    } else {
      return "T";
    }
  };
  const formMethods = useForm({
    resolver: yupResolver(SMT_OPR1_Schema),
    defaultValues: {
      pcbNo: "",
      singleBoard: false,
      operationType: "",
      pcbType: productionSubType,
      // pcbSide: productionSubType?.includes("LOGIC") ? "" : "T",
      pcbSide: getDefaultValue(),
      operationStatus: "P",
      operation: " ",
      lineNo: "",
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    register,
    formState: { errors },
    getValues,
    setValue,
    reset,
    watch,
    setError,
    resetField,
    trigger,
  } = formMethods;

  const pcbSide = watch("pcbSide");
  const lineNo = watch("lineNo");
  const pcbNoRef = watch("pcbNo");
  const applicableOperationType =
    pcbSide === "T"
      ? "SMT-OPR-1:SMT ASSEMBLY-TOP"
      : pcbSide === "B"
      ? "SMT-OPR-1:SMT ASSEMBLY-BOTTOM"
      : "";

  useEffect(() => {
    if (!pcbNoRef) return;
    async function validatePcbNo() {
      const isValid = await trigger("pcbNo");
      if (pcbNoRef && isValid) {
        const unit = selectUnit.split("-")[1].charAt(0);

        const payload = {
          reqno: pcbNoRef,
          prodId: productionDetails.activeProcessDetails,
          stateCode,
          unitType: unit,
          sbuId,
        };
        const resp = await axios.post(validPcbNumber, payload);

        if (!resp.data.valid) {
          setError("pcbNo", { type: "custom", message: resp.data.message });
          return;
        } else {
          await isAllpartNoConfiguredValidApiCall();
          handleSubmit(handleOnSubmit)();
        }
      }
    }

    validatePcbNo();
  }, [pcbNoRef]);

  useEffect(() => {
    resetField("lineNo");
    if (!pcbSide.toString().trim()) return;
    async function getProcessId() {
      const currentOperation = stepperOptions.STEPS[activeStep];
      const processName = watch("operationType");
      const params = {
        operationName: applicableOperationType,
      };
      try {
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

  const isAllpartNoConfiguredValidApiCall = async () => {
    if (!pcbSide.trim() || !lineNo.toString().trim()) return;
    // const currentOperation = stepperOptions.STEPS[activeStep];

    // const { Process: currProcessName } = stepperOptions[currentOperation];
    const payload = {
      lineNo: lineNo,
      prodId: productionDetails.activeProcessDetails,
      processId: processId,
      processCode: activeProcessCode,
      pcbSide: pcbSide,
      sbuId,
      curProcessName: applicableOperationType,
    };

    try {
      const resp = await axios.post(isAllPartNoConfigured, payload);
      const { valid, clReqNo } = resp.data;
      if (!valid) {
        setError("pcbNo", { type: "custom", message: resp.data.message });
      }

      setValue("operation", clReqNo);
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
      resetField("lineNo");
      setPopupMsg(newState);
      setModalOpen(true);
    }
  };

  useEffect(() => {
    isAllpartNoConfiguredValidApiCall();
    resetField("pcbNo");
  }, [pcbSide, lineNo]);

  const handleOnSubmit = async (data) => {
    // console.log("data --> ", data);
    const {
      pcbNo,
      lineNo,
      operationType,
      pcbSide,
      pcbType,
      operationStatus,

      operation,
      singleBoard,
    } = watch();
    console.log(
      pcbNo,
      lineNo,
      operationType,
      pcbSide,
      pcbType,
      operationStatus,
      operation
    );
    const currentOperation = stepperOptions.STEPS[activeStep];
    const {
      Process: currProcessName,
      PrevProcess: prevProcessName,
      NextProcess: nextProcessName,
      MainProcess: processCode,
    } = stepperOptions[currentOperation];
    // postData();
    const payload = {
      uniqueItemId: pcbNo,
      processId: processId,
      prodId: productionDetails.activeProcessDetails,
      operationId: operationId,
      sbuId,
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
        // unit: "CU",
        // pcbType: "LOGIC",
        // stateCode: "TN",
        // unitPcbType: "C",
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
        lastScannedRef.current = pcbNoRef;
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
      setPopupMsg(newState);
      setModalOpen(true);
    } finally {
      resetField("pcbNo");
    }
  };

  // useEffect(() => {
  //   setValue("operationType", "Top");
  //   console.log("operation ->", pcbSide);
  // }, [pcbSide]);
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

  useEffect(() => {
    trackingRef?.current?.focus();
  }, [lineNo]);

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
              FACILITY OPERATION LOG
            </h2>
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit(handleOnSubmit)} className="flex flex-col">
        <FormLayout cols={4} rows={2} gap={1}>
          <FormProvider {...formMethods}>
            {shouldHideGrid && (
              <FormCheckbox name="singleBoard" label="Single Board" />
            )}

            <FormSelect
              name="pcbSide"
              label="Select Pcb Side"
              options={pcbOptions}
              defaultValue={productionSubType?.includes("LOGIC") ? null : "T"}
              value={pcbSide}
              disabled={
                !productionSubType?.includes("LOGIC") ||
                (productionSubType?.includes("LOGIC") &&
                  productionType?.UnitName?.includes("BU"))
              }
            />

            <FormSelect
              name="lineNo"
              label="Select Line No"
              options={lineOptions}
              value={lineNo}
              disabled={!pcbSide}
            />

            <FormTextArea
              name="operation"
              label="Operation"
              itemProps={{ gridColumn: "4 / 5", gridRow: "1 / 3" }}
              rows={5.5}
              disabled
            />

            <FormTextField
              name="pcbNo"
              label="Enter PCB No"
              ref={trackingRef}
              needCapital={true}
              disabled={!lineNo || errors?.lineNo}
            />

            <FormTextField name="pcbType" label="Type" disabled />

            <FormTextField
              name="operationType"
              label="Operation Type"
              disabled
              value={applicableOperationType}
              defaultValue={applicableOperationType}
              InputProps={{
                style: {
                  fontSize: isHd ? "0.8rem" : "1rem",
                },
              }}
            />

            <FormSelect
              name="operationStatus"
              label="Operation Status"
              options={statusOptions}
              defaultValue="P"
              disabled
            />
          </FormProvider>
        </FormLayout>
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
            disabled={!lineNo || !pcbNoRef || errors?.pcbNo}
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
export default SMTOPRONE;
