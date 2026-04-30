import { yupResolver } from "@hookform/resolvers/yup";
import { Button, Card } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import FormLayout from "../../MuiComponents/FormLayout";
import FormSelect from "../../MuiComponents/FormSelect";
import FormTextField from "../../MuiComponents/FormTextField";
import { S_MA_OPR1_Schema } from "../../Schema/finalSchema";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  getBundleId,
  getBundleIdDetails,
  getisAllPartNoConfigured,
  getOperationDetails,
  insertSensorOpr1,
} from "../../../utils/url";
import GetButtons from "../../common/ModalButtons";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { useMemo } from "react";
import { useCallback } from "react";
import { QrCode } from "lucide-react";
import { GenerateSensorQr } from "../../common/GenerateSensorQr";
import { sensorValues } from "../../../constants/SensorValues";

const SMAOPR1 = ({ stepperOptions, activeStep }) => {
  // REDUX DECLERATION
  const { sbuId, prodYear, StaffNo } = useSelector(
    (state) => state?.login?.login
  );
  const { activeProcessCode, processId } = useSelector(
    (state) => state.productionDetails
  );

  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails: prodId,
  } = useSelector((state) => state.productionDetails.productionDetails);

  // STEPS
  const currentOpr = stepperOptions.STEPS[activeStep];
  const currentOperation = stepperOptions[currentOpr]?.Process;
  const prvOperation = stepperOptions[currentOpr].PrevProcess;
  const nxtOperation = stepperOptions[currentOpr].NextProcess;

  // STATE VARIABLES
  const lastScannedRef = useRef(null);
  const [operationId, setOperationId] = useState(null);
  const [clid, setClid] = useState();
  const [clidValue, setClidValue] = useState("");
  const [prvProcessOprnId, setPrvProcessOprnId] = useState(null);
  const [maxQuantity, setMaxQuantity] = useState(0);

  // MODEL
  const [successMessage, setSuccessMessage] = useState({});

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

  const pcbSideOptions = useMemo(
    () => [
      { label: "TOP", value: "T" },
      { label: "BOTTOM", value: "B" },
    ],
    []
  );

  // ------------ USE FORM DECLERATION ------------------------

  const formMethods = useForm({
    defaultValues: {
      lineNo: "",
      pcbSide: "T",
      operationType: currentOperation,
      bundleId: "",
      qty: "",
      operation: `CID: QTY: PY:${prodYear}`,
    },
    resolver: yupResolver(S_MA_OPR1_Schema),
    mode: "onChange",
  });

  const {
    handleSubmit,
    watch,
    setValue,
    resetField,
    formState: { isValid },
    reset,
    trigger,
  } = formMethods;

  // VARIABLE DECLERATION
  const { lineNo, pcbSide, bundleId, qty, operation } = watch();

  //--------------------- API CALLS ---------------------------------------------------------------------

  // FUNCTION FOR GETTING CURRENT OPERATION ID
  const getOperationId = useCallback(async () => {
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

  // API CALL TO GET CURRENT OPERATION ID
  useEffect(() => {
    getOperationId();
  }, [getOperationId]);

  // FUNCTION FOR GETTING PRV PROCESS OPERATION ID
  const getPrvProcessId = useCallback(async () => {
    if (!prvOperation || ProductionSubUnitName === "SENSOR FS") return;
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
  }, [prvOperation]);

  // API CALL TO GET PRV PROCESS OPERATION ID
  useEffect(() => {
    getPrvProcessId();
  }, [getPrvProcessId]);

  // FUNCTION TO CHECK ALL PARTNO CONFIGRATION DETAILS
  const getAllPartNoConfigured = useCallback(async () => {
    if (!lineNo) return;
    setClid(null);
    setClidValue("");
    const payload = {
      lineNo,
      prodId,
      processId,
      processCode: activeProcessCode,
      pcbSide,
      sbuId,
      curProcessName: currentOperation,
      oprnId: operationId,
    };
    try {
      const { data } = await axios.post(getisAllPartNoConfigured, payload);
      const { valid, clReqNo } = data;
      if (valid) {
        setClidValue(clReqNo);
        setClid(Number(clReqNo.split("_")[4].slice(1)));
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
    activeProcessCode,
    pcbSide,
    sbuId,
    currentOperation,
    resetField,
  ]);

  // API CALL WHEN LINE NO CHANGES
  useEffect(() => {
    getAllPartNoConfigured();
  }, [getAllPartNoConfigured]);

  // FUNCTION TO CHECK & VALIDATE BUNDLE ID
  const getBundleIdDetail = useCallback(async () => {
    if (ProductionSubUnitName === "SENSOR-FS") return;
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
        setMaxQuantity(data?.data?.qty);
        setValue("qty", data?.data?.qty);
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

  // API CALL WHEN BUNDLE ID CHNAGES
  useEffect(() => {
    getBundleIdDetail();
  }, [getBundleIdDetail]);

  // FUNCTION TO GET BUNDLE ID
  const getBundleIdValue = useCallback(async () => {
    if (ProductionSubUnitName !== "SENSOR-FS") return;
    if (!clid || !lineNo) {
      resetField("bundleId");
      return;
    }

    const payload = {
      sensorNum: sensorValues[ProductionUnitName][ProductionSubUnitName],
      prodId: prodId,
      side: pcbSide,
      sbuId,
      lineNum: lineNo,
      clId: clid,
      unitType: ProductionUnitName,
    };
    try {
      const { data } = await axios.post(getBundleId, payload);
      if (data.Status === "OK") {
        setValue("bundleId", data?.data);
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
      resetField("operation");
      resetField("qty");
    }
  }, [clid]);

  // API CALL TO GET BUNDLE ID WHEN LINE NO CHANGE
  useEffect(() => {
    getBundleIdValue();
  }, [getBundleIdValue]);

  // CHNAGE OSD DINAMICALLY
  useEffect(() => {
    if (!clidValue) {
      setValue("operation", `CID:${"NA"} QTY:${0} PY:${prodYear}`);
      return;
    } else if (!qty || qty <= 0) {
      setValue("operation", `CID:${clidValue} QTY:${0} PY:${prodYear}`);
      return;
    } else {
      setValue("operation", `CID:${clidValue} QTY:${qty} PY:${prodYear}`);
      return;
    }
  }, [qty, clidValue]);

  // FUNCTION FOR QR PAYLOAD
  const printQR = useMemo(() => {
    if (!clidValue) return;
    return {
      CLID: clidValue,
      QTY: qty,
      title: "QR CODE FOR SENSOR",
    };
  }, [clidValue, qty]);

  // FORM SUBMIT API CALL
  const onSubmit = useCallback(async () => {
    const payload = {
      prodId,
      sbuId,
      processId,
      processCode: activeProcessCode,
      operatorId: Number(StaffNo),
      operationId,
      operationStatus: "P",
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
        GenerateSensorQr(printQR);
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
      setClidValue(null);
    }
  }, [
    prodId,
    sbuId,
    processId,
    activeProcessCode,
    StaffNo,
    operationId,
    lineNo,
    pcbSide,
    bundleId,
    qty,
    operation,
    currentOperation,
    prvOperation,
    nxtOperation,
    reset,
    printQR,
  ]);

  // RENDER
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

            <FormSelect
              name="pcbSide"
              label="Pcb side"
              options={pcbSideOptions}
              disabled
            />

            <FormTextField
              name="bundleId"
              label={
                ProductionSubUnitName !== "SENSOR-FS"
                  ? "Enter Bundle ID"
                  : "Bundle ID"
              }
              disabled={ProductionSubUnitName !== "SENSOR-FS" ? !lineNo : true}
            />
            <FormTextField
              name="qty"
              label="Enter Quantity"
              type="number"
              disabled={!bundleId}
              max={maxQuantity}
            />
            <FormTextField name="operation" label="Osd" disabled={true} />
          </FormProvider>
        </FormLayout>

        <div className="mt-5 flex justify-end">
          <p>
            Last Scanned :
            <span className="font-semibold"> {lastScannedRef.current}</span>
          </p>
        </div>

        <div className="flex justify-center items-center mt-6 gap-5">
          <Button
            variant="contained"
            type="button"
            disabled={!isValid}
            onClick={() => onSubmit()}
          >
            Submit
          </Button>
          <Button
            variant="contained"
            color="success"
            className="hover:bg-green-800"
            type="button"
            onClick={() => GenerateSensorQr(printQR)}
            disabled={!isValid}
          >
            <QrCode size={16} className="mr-2" />
            PRINT QR
          </Button>
        </div>
      </form>

      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}
    </Card>
  );
};

export default SMAOPR1;
