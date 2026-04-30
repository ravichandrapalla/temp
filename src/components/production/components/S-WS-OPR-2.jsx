import { yupResolver } from "@hookform/resolvers/yup";
import { Button, Card } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import FormLayout from "../../MuiComponents/FormLayout";
import FormSelect from "../../MuiComponents/FormSelect";
import FormTextField from "../../MuiComponents/FormTextField";
import { S_WS_OPR2_Schema } from "../../Schema/finalSchema";
import { useSelector } from "react-redux";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import axios from "axios";
import {
  getBundleIdDetails,
  getisAllPartNoConfigured,
  getOperationDetails,
  getProcessDetails,
  insertSensorOpr1,
} from "../../../utils/url";
import GetButtons from "../../common/ModalButtons";

const SWSOPR2 = ({ stepperOptions, activeStep }) => {
  // REDUX DECLERATION
  const { sbuId, prodYear, StaffNo } = useSelector(
    (state) => state?.login?.login
  );

  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails: prodId,
  } = useSelector((state) => state.productionDetails.productionDetails);

  // STEPS VARIABLES
  const currentOpr = stepperOptions.STEPS[activeStep];
  const currentOperation = stepperOptions[currentOpr]?.Process;
  const prvOperation = stepperOptions[currentOpr].PrevProcess;
  const nxtOperation = stepperOptions[currentOpr].NextProcess;

  // MODEL DECLERATION
  const [successMessage, setSuccessMessage] = useState({});

  // STATE VARIABLES
  const lastScannedRef = useRef(null);
  const [operationId, setOperationId] = useState(null);
  const [clid, setClid] = useState();
  const [clidValue, setClidValue] = useState("");
  const [processId, setProcessId] = useState(null);
  const [prvProcessOprnId, setPrvProcessOprnId] = useState(null);
  const [maxQuantity, setMaxQuantity] = useState(0);

  //-------------------------- Memoized options ----------------------------------------------------------------

  const lineOptions = useMemo(
    () => [
      { label: "Line 1", value: 1 },
      { label: "Line 2", value: 2 },
      { label: "Line 3", value: 3 },
      { label: "Line 4", value: 4 },
    ],
    []
  );

  const operationStatusOptions = useMemo(
    () => [
      { label: "Pass", value: "P" },
      { label: "Fail", value: "F" },
    ],
    []
  );

  // GET PROCESS NAME
  const process = useMemo(() => {
    return currentOperation
      .substring(currentOperation.indexOf(":") + 1)
      .trim()
      .split(" ")[0];
  }, [currentOperation]);

  // USE FORM
  const formMethods = useForm({
    defaultValues: {
      pcbSide: "T",
      lineNo: "",
      operationType: currentOperation,
      type: ProductionSubUnitName,
      bundleId: "",
      qty: "",
      operation: `CID: QTY: PY:${prodYear}`,
      operationStatus: "P",
    },
    resolver: yupResolver(S_WS_OPR2_Schema),
    mode: "onChange",
  });

  const {
    handleSubmit,
    watch,
    setValue,
    resetField,
    formState: { isValid, errors },
    reset,
    trigger,
  } = formMethods;

  // VARIABLE DECLERATION
  const { lineNo, pcbSide, bundleId, qty, operation, operationStatus } =
    watch();

  // GET PROCESS ID
  const getProcessID = useCallback(async () => {
    const payload = {
      processCode: process,
    };
    try {
      const { data } = await axios.post(getProcessDetails, payload);
      setProcessId(data.data[0].ProcessId);
    } catch (error) {
      console.error(error);
    }
  }, [process, setProcessId]);

  useEffect(() => {
    setValue("lineNo", "");
    setValue("smfigRefNo", "");
    if (!process) return;
    getProcessID();
  }, [process, getProcessID]);

  // GET OPERATION ID
  const getProcessId = useCallback(async () => {
    if (!currentOperation) return;
    try {
      const payload = { operationName: currentOperation };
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
  }, [currentOperation]);

  const getPrvProcessId = useCallback(async () => {
    if (!prvOperation && !currentOperation) return;
    try {
      const payload = { operationName: prvOperation };
      const respOperationDetails = await axios.post(
        getOperationDetails,
        payload
      );
      const { id } = respOperationDetails.data.data[0];
      setPrvProcessOprnId(id);
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
    }
  }, [prvOperation, currentOperation]);

  useEffect(() => {
    getPrvProcessId();
  }, [getPrvProcessId]);

  // WHEN OPERATION NAME CHANGE IT WILL RUN
  useEffect(() => {
    getProcessId();
  }, [getProcessId]);

  // FUNCTION ALL PARTNO CONFIGRATION API WHEN LINE NO CHNAGE
  const getAllPartNoConfigured = useCallback(async () => {
    if (!lineNo) return;
    setClid(null);
    const payload = {
      lineNo,
      prodId,
      processId,
      processCode: process,
      pcbSide,
      sbuId,
      curProcessName: currentOperation,
      oprnId: operationId,
    };
    try {
      const { data } = await axios.post(getisAllPartNoConfigured, payload);
      const { valid, clReqNo } = data;
      if (valid) {
        setClid(Number(clReqNo.split("_")[4].slice(1)));
        setClidValue(clReqNo);
      }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
      resetField("lineNo");
      resetField("bundleId");
    } finally {
      resetField("bundleId");
      resetField("operation");
      resetField("qty");
    }
  }, [
    lineNo,
    prodId,
    processId,
    process,
    pcbSide,
    sbuId,
    currentOperation,
    resetField,
  ]);

  // CALL ALL PARTNO CONFIGRATION API WHEN LINE NO CHNAGE
  useEffect(() => {
    getAllPartNoConfigured();
  }, [getAllPartNoConfigured]);

  // CHNAGE OSD DINAMICALLY
  useEffect(() => {
    if (!clidValue) {
      setValue("operation", `CID:${"NA"} QTY:${0} PY:${prodYear}`);
      return;
    } else if (qty <= 0) {
      setValue("operation", `CID:${clidValue} QTY:${0} PY:${prodYear}`);
      return;
    } else {
      setValue("operation", `CID:${clidValue} QTY:${qty} PY:${prodYear}`);
      return;
    }
  }, [qty, clidValue, prodYear, setValue]);

  // FUNCTION TO CHECK VALID BUNDLE ID OR NOT
  const getBundleIdDetail = useCallback(async () => {
    if (!bundleId) return;
    const vaild = await trigger("bundleId");
    if (!vaild) {
      resetField("qty");
      return;
    }
    const payload = {
      smfIgRefNo: bundleId,
      processId: processId,
      currOprnId: operationId,
      prodId: prodId,
      prevOprnId: prvProcessOprnId,
      header: currentOpr,
      lineNum: lineNo,
    };
    try {
      const { data } = await axios.post(getBundleIdDetails, payload);
      if (data.Status == "OK") {
        setValue("qty", data?.data?.qty);
        setMaxQuantity(data?.data?.qty);
        await trigger();
      }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
      resetField("bundleId");
    }
  }, [bundleId]);

  // API CALL TO VALIDATED BUNDLE ID
  useEffect(() => {
    getBundleIdDetail();
  }, [getBundleIdDetail]);

  // FORM SUBMIT API CALL
  const onSubmit = useCallback(async () => {
    const payload = {
      prodId,
      sbuId,
      processId,
      processCode: process,
      operatorId: Number(StaffNo),
      operationId,
      operationStatus: operationStatus,
      lineNo: Number(lineNo),
      pcbSide,
      itemId: bundleId,
      qty: Number(qty),
      osd: operation,
      curProcessName: currentOperation,
      prevProcessName: prvOperation,
      nextProcessName: nxtOperation,
    };
    try {
      const { data } = await axios.post(insertSensorOpr1, payload);
      if (data.Status == "OK") {
        lastScannedRef.current = bundleId;
        setSuccessMessage({ msg: "WS-OPR-2 Completed Sucessfully" });
      }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
    } finally {
      reset();
    }
  }, [
    prodId,
    sbuId,
    processId,
    process,
    StaffNo,
    operationId,
    operationStatus,
    lineNo,
    pcbSide,
    bundleId,
    qty,
    operation,
    currentOperation,
    prvOperation,
    nxtOperation,
    reset,
  ]);

  // RENDER PHASE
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
      <div className="flex flex-col items-center justify-between w-full relative mb-6 ml-4">
        <div className="w-[200px] absolute left-0 ">
          <h2 variant="h6" className="text-xl self-start">
            {currentOpr}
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

      <form onSubmit={handleSubmit(onSubmit)}>
        <FormLayout cols={3} rows={2} gap={3} className="p-6">
          <FormProvider {...formMethods}>
            <FormSelect
              name="lineNo"
              label="Select Line"
              options={lineOptions}
            />

            <FormTextField
              name="operationType"
              label="Operation Type"
              disabled={true}
            />

            <FormTextField name="type" label="Type" disabled />

            <FormTextField
              name="bundleId"
              label="Enter Bundle ID"
              disabled={!lineNo || errors.lineNo}
            />
            <FormTextField
              name="qty"
              label="Enter Quantity"
              type="number"
              disabled={!bundleId || errors.bundleId}
              max={maxQuantity}
            />
            <FormTextField name="operation" label="Osd" disabled={true} />
            <FormSelect
              name="operationStatus"
              label="Operation Status"
              options={operationStatusOptions}
              itemProps={{ gridColumn: "2 / 3", gridRow: "3 / 4" }}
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
          <Button variant="contained" type="submit" disabled={!isValid}>
            Submit
          </Button>
        </div>
      </form>

      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}
    </Card>
  );
};

export default SWSOPR2;
