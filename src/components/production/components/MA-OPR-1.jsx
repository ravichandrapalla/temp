import Card from "@mui/material/Card";

import { Button } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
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
import { MA_OPR1_Schema } from "../../Schema/finalSchema";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextField from "../../MuiComponents/FormTextField";
import FormSelect from "../../MuiComponents/FormSelect";
import FormTextArea from "../../MuiComponents/FormTextArea";

const statusOptions = [
  { label: "Completed", value: "C" },
  { label: "Rejected", value: "R" },
  { label: "Failed", value: "F" },
  { label: "Pass", value: "P" },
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

const MAOPR1 = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const [successMessage, setSuccessMessage] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [operationId, setOperationId] = useState(null);
  const stateCode = useSelector((state) => state?.login?.login?.stateCode);
  const lastScannedRef = useRef(null);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );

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
  const currentOperation = stepperOptions.STEPS[activeStep];
  const { Process: currProcessName } = stepperOptions[currentOperation];

  const formMethods = useForm({
    resolver: yupResolver(MA_OPR1_Schema),
    defaultValues: {
      uadmNo: "",
      operationType: currProcessName,
      pcbType: productionSubType,
      pcbSide: "T",
      operationStatus: "C",
      operation: " ",
      lineNo: "",
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    setError,
    resetField,
    trigger,
  } = formMethods;

  const { pcbSide, lineNo, uadmNo } = watch();

  useEffect(() => {
    if (!pcbSide.toString().trim()) return;
    async function getProcessId() {
      const params = {
        operationName: watch("operationType"),
      };
      try {
        const respOperationDetails = await axios.post(
          getOperationDetails,
          params
        );
        const { id } = respOperationDetails.data.data[0];
        setOperationId(id);
      } catch (error) {
        console.log(error);
      }
    }
    getProcessId();
  }, [pcbSide]);

  useEffect(() => {
    if (!uadmNo) return;

    async function validatePcbNo() {
      const isValid = await trigger("uadmNo");
      if (uadmNo && isValid) {
        const unit = productionSubType.split("-")[1].charAt(0);
        const payload = {
          reqno: uadmNo,
          prodId: productionDetails.activeProcessDetails,
          stateCode: stateCode,
          unitType: unit,
          sbuId,
        };
        const resp = await axios.post(validPcbNumber, payload);

        if (!resp.data.valid) {
          setError("uadmNo", { type: "custom", message: resp.data.message });
        } else {
          handleSubmit(handleOnSubmit)();
        }
      }
    }

    validatePcbNo();
  }, [uadmNo]);

  useEffect(() => {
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
    const { pcbNo, lineNo, pcbSide, operationStatus, operation } = watch();

    const currentOperation = stepperOptions.STEPS[activeStep];
    const {
      Process: currProcessName,
      PrevProcess: prevProcessName,
      NextProcess: nextProcessName,
      MainProcess: processCode,
    } = stepperOptions[currentOperation];

    const payload = {
      uniqueItemId: uadmNo,
      processId: processId,
      sbuId,
      prodId: productionDetails.activeProcessDetails,
      operationId: operationId,
      operatorId: Number(staffNo),
      operationStatus: operationStatus,
      osd: operation,
      processCode: activeProcessCode,
      curProcessName: currProcessName,
      prevProcessName: prevProcessName,
      nextProcessName: nextProcessName,
      pcbSide: pcbSide,
      lineNo: lineNo,
      isSingleBoard: true,
      isSingleProcess: false,
      config: {
        unitType: productionType?.UnitName?.split("-")[1],
        pcbType:
          productionSubType?.split("-")[2] || productionSubType?.split("-")[1],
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
        lastScannedRef.current = uadmNo;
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
      resetField("uadmNo");
      // reset();
    }
  };

  useEffect(() => {
    trackingRef?.current?.focus();
  }, [lineNo]);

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
        <FormLayout cols={3} rows={3} gap={3}>
          <FormProvider {...formMethods}>
            <FormSelect
              name="pcbSide"
              label="Select Pcb Side"
              options={pcbOptions}
              disabled
              defaultValue={productionSubType?.includes("LOGIC") ? null : "T"}
            />

            <FormSelect
              name="lineNo"
              label="Select Line No"
              value={lineNo}
              options={lineOptions}
              disabled={!pcbSide}
            />

            <FormTextArea
              name="operation"
              label="Operation"
              itemProps={{ gridColumn: "3 / 4", gridRow: "1 / 3" }}
              rows={5.5}
              disabled
            />

            <FormTextField
              name="uadmNo"
              label={
                productionSubType.includes("LOGIC")
                  ? "Enter UADM No"
                  : "Enter Unit No"
              }
              ref={trackingRef}
              needCapital={true}
              disabled={!lineNo || errors?.lineNo}
            />

            <FormTextField name="pcbType" label="Type" disabled />

            <FormTextField
              name="operationType"
              label="Operation Type"
              disabled
            />

            <FormSelect
              name="operationStatus"
              label="Operation Status"
              options={statusOptions}
              defaultValue="C"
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
            disabled={!lineNo || !uadmNo || errors?.uadmNo}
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
export default MAOPR1;
