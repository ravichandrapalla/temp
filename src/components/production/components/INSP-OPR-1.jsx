import { yupResolver } from "@hookform/resolvers/yup";
import { Card, useMediaQuery } from "@mui/material";
import Button from "@mui/material/Button";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import {
  getOperationDetails,
  insert_insp_opr_1,
  validPcbNumber,
} from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import FormLayout from "../../MuiComponents/FormLayout";
import FormSelect from "../../MuiComponents/FormSelect";
import FormTextField from "../../MuiComponents/FormTextField";
import { INSP_OPR1_Schema } from "../../Schema/finalSchema";
import "../utils/Inspection.css";
import GetButtons from "../../common/ModalButtons";

const operationStatus = [
  { label: "Pass", value: "P" },
  { label: "Fail", value: "F" },
];

const INSPOPR1 = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState({});
  const [operationId, setOperationId] = useState(null);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const lastScannedRef = useRef(null);
  const isHd = useMediaQuery("(max-width:1337px)");

  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails,
  } = useSelector((state) => state?.productionDetails?.productionDetails);

  const processId = useSelector((state) => state.productionDetails?.processId);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );
  const { stateCode, sbuId } = useSelector((state) => state.login?.login);

  const currentOperation = stepperOptions.STEPS[activeStep];
  const prvOperationType = stepperOptions[currentOperation].PrevProcess;
  const currentOperationType = stepperOptions[currentOperation].Process;

  const formMethods = useForm({
    resolver: yupResolver(INSP_OPR1_Schema),
    defaultValues: {
      pcbNo: "",
      operationType: currentOperationType,
      operatorId: staffNo,
      osd: "N/A",
      inwardReason: "NA",
      pcbType: ProductionSubUnitName,
      operationStatus: "P",
      operation: "NA",
      qty: 1,
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    watch,
    getValues,
    reset,
    setError,
    trigger,
    formState: { isValid },
  } = formMethods;

  const pcbNo = watch("pcbNo");
  const operationStatusRef = watch("operationStatus");

  useEffect(() => {
    async function getProcessId() {
      try {
        const payload = {
          operationName: currentOperationType,
        };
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

  useEffect(() => {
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
          if (operationStatusRef === "P") onSubmit();
        }
      }
    }

    validatePcbNo();
  }, [pcbNo]);

  const onSubmit = async () => {
    const payload = {
      UniqueItemId: getValues().pcbNo,
      prodId: activeProcessDetails,
      processId: processId,
      inwardInchId: Number(getValues().operatorId),
      oprnId: operationId,
      operationStatus: operationStatusRef,
      osd: getValues().operation,
      processCode: activeProcessCode,
      curProcessName: watch("operationType"),
      prevProcessName: prvOperationType,
      nextProcessName: "INSP-OPR-2",
    };

    try {
      const resp = await axios.post(insert_insp_opr_1, payload);
      if (resp.data.Status == "OK") {
        lastScannedRef.current = pcbNo;
        setSuccessMessage({ msg: "INSP-OPR-1 Completed Successfully" });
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

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
        <FormLayout cols={3} rows={3} gap={3}>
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
                  fontSize: isHd ? "0.8rem" : "1rem",
                },
              }}
            />
            <FormTextField name="pcbType" label="Type" disabled />

            <FormSelect
              name="operationStatus"
              label="Operation Status"
              options={operationStatus}
            />

            <FormTextField name="operation" label="Operation" disabled />
          </FormProvider>
        </FormLayout>

        <div className="mt-4 flex justify-end">
          <p>
            Last Scanned :
            <span className="font-semibold"> {lastScannedRef.current}</span>
          </p>
        </div>

        <div className="flex justify-center items-center mt-6">
          <Button
            variant="contained"
            type="button"
            onClick={() => onSubmit()}
            disabled={!isValid}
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

export default INSPOPR1;
