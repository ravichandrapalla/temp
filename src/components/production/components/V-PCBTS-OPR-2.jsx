import { yupResolver } from "@hookform/resolvers/yup";
import { Card, useMediaQuery } from "@mui/material";
import Button from "@mui/material/Button";
import axios from "axios";
import { Loader } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import useSerialPort from "../../../hooks/useSerialPort";
import {
  getOperationDetails,
  insert_pcbts_opr_3,
  isAllprocessCompleted,
  validPcbNumber,
} from "../../../utils/url";
import AppModal from "../../common/AppModal";
import getDatabaseServerTime from "../../common/GetServerTimeDataBaseFormate";
import GetButtons from "../../common/ModalButtons";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import FormLayout from "../../MuiComponents/FormLayout";
import FormSelect from "../../MuiComponents/FormSelect";
import FormTextArea from "../../MuiComponents/FormTextArea";
import FormTextField from "../../MuiComponents/FormTextField";
import { PCBTS_OPR3_Schema } from "../../Schema/finalSchema";
import "../utils/Pcb.css";

const operationStatus = [
  { label: "Pass", value: "P" },
  { label: "Fail", value: "F" },
];

const VPCBTSOPR2 = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const [modalOpen, setModalOpen] = useState(false);
  const isHd = useMediaQuery("(max-width:1337px)");
  const [successMessage, setSuccessMessage] = useState({});
  const [operationId, setOperationId] = useState(null);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const lastScannedRef = useRef(null);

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

  const cmoField = ProductionSubUnitName === "PCB-VVPAT-LOGIC" ? true : false;
  // const cmoField = true;

  const {
    setSelectedPcbNo,
    mcid,
    loadingStatus,
    clearMcid,
    serialError,
    isSerialCompleted,
    unitVersion,
  } = useSerialPort();

  const currentOperation = stepperOptions.STEPS[activeStep];
  const prvOperationType = stepperOptions[currentOperation].PrevProcess;
  const currentOperationType = stepperOptions[currentOperation].Process;
  const nextOperationType = stepperOptions[currentOperation].NextProcess;

  const formMethods = useForm({
    resolver: yupResolver(PCBTS_OPR3_Schema),
    defaultValues: {
      pcbNo: "",
      pcbType: ProductionSubUnitName,
      operationType: currentOperationType,
      comPort: cmoField ? "Port" : "NA",
      operationStatus: "",
      operation: cmoField ? " " : "NA",
      operatorId: staffNo,
      inwardReason: "NA",
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    formState: { errors, isValid },
    watch,
    getValues,
    reset,
    resetField,
    setValue,
    setError,
    trigger,
  } = formMethods;

  useEffect(() => {
    if (!mcid) return;
    setValue("operation", mcid.replace(/ff+$/, ""));
  }, [mcid, setValue]);

  const pcbNo = watch("pcbNo");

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
    }
  }

  useEffect(() => {
    if (cmoField) {
      setValue("operation", " ");
      setSelectedPcbNo("");
    }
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
        } else {
          checkAllprocessCompleted();
        }
      }
    }

    validatePcbNo();
  }, [pcbNo]);

  useEffect(() => {
    if (!cmoField) return;
    if (!mcid) return;
    // const lastTwoDigit = watch("operation").includes("ff");
    const validMcid = /[0-9]/.test(watch("operation"));
    if (validMcid) {
      setValue("operationStatus", "P");
    } else {
      setValue("operationStatus", "F");
    }
    trigger();
  }, [watch("operation")]);

  useEffect(() => {
    if (!pcbNo) return;
    onSubmit();
  }, [watch("operationStatus")]);

  useEffect(() => {
    if (!pcbNo) return;

    modal.show({
      header: "SERIAL PORT ERROR",
      msg: serialError,
      status: "error",
      footer: <GetButtons btnCode={0} />,
    });
    resetField("pcbNo");
    if (cmoField) {
      setValue("operation", " ");
    }
  }, [serialError]);

  const onSubmit = async () => {
    if (!watch("operation")) {
      modal.show({
        header: "PCBTS-OPR-2",
        msg: "Mcid is null",
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
      return;
    }

    const time = await getDatabaseServerTime();

    const osdFormat = cmoField
      ? {
          uver: unitVersion,
          mcid: watch("operation"),
          oprId: String(staffNo),
          status: watch("operationStatus"),
          dt: time,
        }
      : null;

    const payload = {
      uniqueItemId: pcbNo,
      processId: Number(processId),
      prodId: Number(activeProcessDetails),
      operatorId: Number(staffNo),
      operationId: Number(operationId),
      status: getValues().operationStatus,
      osdObj: operationStatus === "P" ? null : osdFormat,
      processCode: activeProcessCode,
      curProcessName: currentOperationType,
      prevProcessName: prvOperationType,
      nextProcessName: nextOperationType,
      pcbType: ProductionSubUnitName,
    };

    // console.log("final payload", payload);

    try {
      const resp = await axios.post(insert_pcbts_opr_3, payload);
      if (resp.data.Status == "OK") {
        lastScannedRef.current = pcbNo;
        setSuccessMessage({ msg: "PCBTS-OPR-2 Completed Successfully" });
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
      reset();
      if (cmoField) setValue("operation", " ");
      clearMcid();
    }
  };

  useEffect(() => {
    trackingRef?.current?.focus();
  }, []);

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
      {cmoField ? (
        <div className="flex flex-row items-center justify-between w-full relative mb-10 ml-4">
          <h2 variant="h6" className="text-xl">
            {stepperOptions.STEPS[activeStep]}
          </h2>

          <div>
            <h2 variant="h5" className="text-2xl font-bold go-left">
              FACILITY OPERATION LOG
            </h2>
          </div>
          <div>
            <Button
              variant="contained"
              color="info"
              onClick={() => setSelectedPcbNo(watch("pcbNo"))}
              disabled={
                !pcbNo || errors.pcbNo || loadingStatus || isSerialCompleted
              }
            >
              {loadingStatus ? (
                <Loader className="animate-spin mr-3" size={18} />
              ) : (
                "Start "
              )}
              Set Serial No
            </Button>
          </div>
        </div>
      ) : (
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
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
        <FormLayout cols={3} rows={2} gap={3}>
          <FormProvider {...formMethods}>
            <FormTextField
              name="pcbNo"
              label="Enter PCB No"
              ref={trackingRef}
              needCapital={true}
            />
            <FormTextField
              name="operationType"
              label="Operation Type"
              disabled
              InputProps={{
                style: {
                  fontSize: isHd ? "0.8rem" : "0.9rem",
                },
              }}
            />
            <FormTextArea
              name="operation"
              label="Enter Operation"
              itemProps={{ gridColumn: "3 / 4", gridRow: "1 / 3" }}
              rows={5.5}
              // disabled
              // disabled={cmoField ? true : !pcbNo || errors?.pcbNo}
            />

            <FormTextField name="pcbType" label="Type" disabled />
            <FormSelect
              name="operationStatus"
              label="Operation Status"
              options={operationStatus}
              disabled={
                cmoField ? watch("operation") == " " : !pcbNo || errors?.pcbNo
              }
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

export default VPCBTSOPR2;
