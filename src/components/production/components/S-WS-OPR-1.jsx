import { yupResolver } from "@hookform/resolvers/yup";
import { Button, Card } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import FormLayout from "../../MuiComponents/FormLayout";
import FormSelect from "../../MuiComponents/FormSelect";
import FormTextField from "../../MuiComponents/FormTextField";
import { S_WS_OPR1_Schema } from "../../Schema/finalSchema";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  getBundleId,
  getisAllPartNoConfigured,
  getOperationDetails,
  getProcessDetails,
  getProdIdForFRXOrFTX,
  insertSensorOpr1,
} from "../../../utils/url";
import GetButtons from "../../common/ModalButtons";
import { sensorValues } from "../../../constants/SensorValues";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { useMemo } from "react";
import { useCallback } from "react";
import { QrCode } from "lucide-react";
import { GenerateSensorQr } from "../../common/GenerateSensorQr";

const SWSOPR1 = ({ stepperOptions, activeStep }) => {
  // REDUX DECLERATION
  const { sbuId, prodYear, StaffNo } = useSelector(
    (state) => state?.login?.login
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
  const [processId, setProcessId] = useState(null);
  const [fallSensorProdId, setFallSensorProdId] = useState(null);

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

  const sensorOptions = useMemo(
    () => [
      { label: "SENSOR-FRX", value: "FRX" },
      { label: "SENSOR-FTX", value: "FTX" },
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

  // ------------ USE FORM DECLERATION ------------------------

  const formMethods = useForm({
    defaultValues: {
      sensorType: "",
      lineNo: "",
      pcbSide: "T",
      operationType: currentOperation,
      bundleId: "",
      qty: 0,
      operation: `CID: QTY: PY:${prodYear}`,
    },
    resolver: yupResolver(S_WS_OPR1_Schema),
    mode: "onChange",
  });

  const {
    handleSubmit,
    watch,
    setValue,
    resetField,
    formState: { isValid },
    reset,
  } = formMethods;

  // VARIABLE DECLERATION
  const { lineNo, pcbSide, bundleId, qty, operation, sensorType } = watch();

  //--------------------- API CALLS -----------------------

  // FUNCTION TO GET CURRENT PROCESS ID
  const getProcessID = useCallback(async () => {
    setValue("lineNo", "");
    setValue("smfigRefNo", "");
    if (!process) return;
    const payload = {
      processCode: process,
    };
    try {
      const { data } = await axios.post(getProcessDetails, payload);
      setProcessId(data.data[0].ProcessId);
    } catch (error) {
      modal.show({
        header: "ERROR",
        msg: "ERROR WHILE FETCHING PROCESS DETAILS",
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
    }
  }, [process, setValue]);

  // API CALL TO GET PROCESS ID
  useEffect(() => {
    getProcessID();
  }, [getProcessID]);

  // FUNCTION FOR GETTING CURRENT OPERATION ID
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

  // API CALL TO GET CURRENT OPERATION ID
  useEffect(() => {
    getProcessId();
  }, [getProcessId]);

  // FUNCTION TO GET PROD IF FOR SENSOR
  const getProdId = useCallback(async () => {
    if (!sensorType || ProductionSubUnitName !== "SENSOR-FS") return;

    const payload = {
      unitName: `SENSOR-${sensorType}`,
    };

    try {
      const { data } = await axios.post(getProdIdForFRXOrFTX, payload);
      if (data.Status == "OK") {
        setFallSensorProdId(data.Data.prodId);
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
      resetField("lineNo");
      resetField("bundleId");
      resetField("qty");
    }
  }, [ProductionSubUnitName, sensorType, resetField]);

  // API CALL TO GET PROD ID
  useEffect(() => {
    getProdId();
  }, [getProdId]);

  // FUNCTION TO CHECK ALL PARTNO CONFIGRATION DETAILS
  const getAllPartNoConfigured = useCallback(async () => {
    if (!lineNo) return;
    setClid(null);
    const payload = {
      lineNo,
      prodId: ProductionSubUnitName !== "SENSOR-FS" ? prodId : fallSensorProdId,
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
    } finally {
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
    ProductionSubUnitName,
    fallSensorProdId,
    operationId,
  ]);

  // API CALL WHEN LINE NO CHANGES
  useEffect(() => {
    getAllPartNoConfigured();
  }, [getAllPartNoConfigured]);

  // FUNCTION TO GET BUNDLE ID
  const getBundleIdValue = useCallback(async () => {
    if (!clid || !lineNo) {
      resetField("bundleId");
      return;
    }

    const sensorNumber =
      ProductionSubUnitName !== "SENSOR-FS"
        ? sensorValues[ProductionUnitName][ProductionSubUnitName]
        : sensorValues[ProductionUnitName][`SENSOR-${sensorType}`];
    const payload = {
      sensorNum: sensorNumber,
      prodId: ProductionSubUnitName !== "SENSOR-FS" ? prodId : fallSensorProdId,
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

  // OSD CHANGE AUTOMATICALLY BASED ON FILEDS
  useEffect(() => {
    if (clid && qty > 0) {
      setValue("operation", `CID:${clidValue} QTY:${qty} PY:${prodYear}`);
      return;
    } else {
      setValue("operation", `CID: QTY: PY:${prodYear}`);
      return;
    }
  }, [qty, prodYear, setValue]);

  // GENRATE PDF FUNCTION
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
      prodId: ProductionSubUnitName !== "SENSOR-FS" ? prodId : fallSensorProdId,
      sbuId,
      processId,
      processCode: process,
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
      if (data.Status === "OK") {
        lastScannedRef.current = bundleId;
        setSuccessMessage({ msg: "WS-OPR-1 Completed Sucessfully" });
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
    }
  }, [
    ProductionSubUnitName,
    prodId,
    fallSensorProdId,
    sbuId,
    processId,
    process,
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
    printQR,
    reset,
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
            {ProductionSubUnitName == "SENSOR-FS" && (
              <FormSelect
                name="sensorType"
                label="Sensor FS Sensor Type"
                options={sensorOptions}
              />
            )}

            <FormSelect
              name="lineNo"
              label="Select Line"
              options={lineOptions}
              disabled={
                ProductionSubUnitName === "SENSOR-FS" ? !sensorType : false
              }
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

            <FormTextField name="bundleId" label="Bundle ID" disabled />
            <FormTextField
              name="qty"
              label="Enter Quantity"
              type="number"
              disabled={!bundleId}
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
          <Button variant="contained" type="submit" disabled={!isValid}>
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

export default SWSOPR1;
