import { yupResolver } from "@hookform/resolvers/yup";
import { Button, Card } from "@mui/material";
import { useMediaQuery } from "@mui/system";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import {
  getOperationDetails,
  insert_fqa_opr_1,
  validPcbNumber,
} from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import FormLayout from "../../MuiComponents/FormLayout";
import FormSelect from "../../MuiComponents/FormSelect";
import FormTextArea from "../../MuiComponents/FormTextArea";
import FormTextField from "../../MuiComponents/FormTextField";
import { FQA_OPR1_Schema } from "../../Schema/finalSchema";
import GetButtons from "../../common/ModalButtons";

const operationStatus = [
  { label: "Pass", value: "P" },
  { label: "Fail", value: "F" },
];

const FQAOPR1 = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState({});
  const [operationId, setOperationId] = useState(null);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const lastScannedRef = useRef(null);
  const isHd = useMediaQuery("(max-width:1337px)");

  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const { stateCode, sbuId } = useSelector((state) => state.login?.login);

  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails,
  } = useSelector((state) => state?.productionDetails?.productionDetails);
  const processId = useSelector((state) => state.productionDetails?.processId);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );

  const currentOperation = stepperOptions.STEPS[activeStep];
  const currentOperationType = stepperOptions[currentOperation].Process;
  const prvOperationType = stepperOptions[currentOperation].PrevProcess;

  const formMethods = useForm({
    resolver: yupResolver(FQA_OPR1_Schema),
    defaultValues: {
      pcbNo: "",
      operationType: currentOperationType,
      pcbType: ProductionSubUnitName,
      operationStatus: "P",
      operation: "N/A",
      operatorId: staffNo,
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    formState: { errors, isValid },
    watch,
    getValues,
    reset,
    setError,
    resetField,
    trigger,
  } = formMethods;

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
        }
      }
    }

    validatePcbNo();
  }, [pcbNo]);

  const onSubmit = async (data) => {
    const payload = {
      uniqueItemId: pcbNo,
      processId: Number(processId),
      prodId: Number(activeProcessDetails),
      inwardInchId: Number(staffNo),
      oprnId: operationId,
      operationStatus: getValues().operationStatus,
      osd: getValues().operation,
      processCode: activeProcessCode,
      curProcessName: currentOperationType,
      prevProcessName: prvOperationType,
      nextProcessName: "FQA-OPR-2",
    };

    // console.log("final payload FAQ-Opr-1 : ", payload);

    try {
      const resp = await axios.post(insert_fqa_opr_1, payload);
      if (resp.data.Status == "OK") {
        setSuccessMessage({ msg: "FQA-OPR-1 Completed Successfully" });
        lastScannedRef.current = data.pcbNo;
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
              label="Enter Unit No"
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
              disabled={!pcbNo || errors?.pcbNo}
            />

            <FormTextField name="pcbType" label="Type" disabled />

            <FormSelect
              name="operationStatus"
              label="Operation Status"
              options={operationStatus}
            />
          </FormProvider>
        </FormLayout>

        <div className="mt-4 flex justify-end">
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

export default FQAOPR1;
