import { yupResolver } from "@hookform/resolvers/yup";
import { Button, Card } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import FormLayout from "../../MuiComponents/FormLayout";
import FormSelect from "../../MuiComponents/FormSelect";
import FormTextField from "../../MuiComponents/FormTextField";
import { S_MA_OPR2_Schema } from "../../Schema/finalSchema";
import { useSelector } from "react-redux";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import GetButtons from "../../common/ModalButtons";
import axios from "axios";
import {
  getBundleIdDetails,
  getOperationDetails,
  getSensorNumbers,
  insertSensorOpr2,
} from "../../../utils/url";

const SMAOPR2 = ({ stepperOptions, activeStep }) => {
  // REDUX DECLERATION
  const { sbuId, StaffNo, prodYear } = useSelector(
    (state) => state?.login?.login
  );
  const { activeProcessCode, processId } = useSelector(
    (state) => state.productionDetails
  );

  const {
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails: prodId,
  } = useSelector((state) => state.productionDetails.productionDetails);

  // STEPS
  const currentOpr = stepperOptions.STEPS[activeStep];
  const currentOperation = stepperOptions[currentOpr]?.Process;
  const prvOperation = stepperOptions[currentOpr]?.PrevProcess;

  // STATE VARIABLES
  const lastScannedRef = useRef(null);
  const [operationId, setOperationId] = useState(null);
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

  const sensorTypeOption = useMemo(() => [{ label: "LS", value: "LS" }], []);

  //---------------------- USE FORM ----------------------
  const formMethods = useForm({
    defaultValues: {
      sensorType: "LS",
      lineNo: "",
      bundleId: "",
      operationType: currentOperation,
      qty: 0,
      fromPartNo: "",
      toPartNo: "",
    },
    resolver: yupResolver(S_MA_OPR2_Schema),
    mode: "onChange",
  });

  const {
    handleSubmit,
    watch,
    formState: { isValid, errors },
    resetField,
    trigger,
    setValue,
    reset,
  } = formMethods;

  // FORM VARIABLE DECLERATION
  const { lineNo, bundleId, qty, fromPartNo, toPartNo } = watch();

  //--------------- API CALLS ----------------------

  // FUNCTION FOR GETTING CURRENT OPERATION ID
  const getCurrentOperationId = useCallback(async () => {
    if (!currentOperation) return;
    const payload = {
      operationName: currentOperation,
    };
    try {
      const { data } = await axios.post(getOperationDetails, payload);
      const { id } = data.data[0];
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
    if (!currentOperation) return;
    getCurrentOperationId();
  }, [currentOperation, getCurrentOperationId]);

  // FUNCTION FOR GETTING PRV PROCESS OPERATION ID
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

  // API CALL TO GET PRV PROCESS OPERATION ID
  useEffect(() => {
    if (!prvOperation) return;
    getPrvProcessId();
  }, [getPrvProcessId, prvOperation]);

  // FUNCTION TO CHECK & VALIDATE BUNDLE ID
  const getBundleIdDetail = useCallback(async () => {
    if (!bundleId) {
      resetField("qty");
      return;
    }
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
  }, [
    trigger,
    bundleId,
    processId,
    operationId,
    prodId,
    prvProcessOprnId,
    currentOpr,
    resetField,
    setValue,
  ]);

  // API CALL WHEN BUNDLE ID CHNAGES
  useEffect(() => {
    getBundleIdDetail();
  }, [getBundleIdDetail]);

  // FUNCTION TO GET START & END SENSOR NUMBER
  const getStartEndSensorNumber = useCallback(async () => {
    if (!qty || qty <= 0) {
      resetField("fromPartNo");
      resetField("toPartNo");
      return;
    }

    try {
      const payload = {
        operationId,
        qty: Number(qty),
        sbuId,
        processId,
        prodId,
      };
      const { data } = await axios.post(getSensorNumbers, payload);
      if (data.Status === "OK") {
        setValue("fromPartNo", data.Data.startFrom);
        setValue("toPartNo", data.Data.endTo);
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
      await trigger("qty");
    }
  }, [
    qty,
    operationId,
    processId,
    prodId,
    resetField,
    sbuId,
    setValue,
    trigger,
  ]);

  // API CALL WHEN QTY CHANGE
  useEffect(() => {
    getStartEndSensorNumber();
  }, [getStartEndSensorNumber]);

  // RESET WHEN LINE NO CHANGE
  useEffect(() => {
    if (!lineNo) return;
    resetField("bundleId");
  }, [lineNo, resetField]);

  // FORM SUBMIT API
  const onSubmit = async () => {
    try {
      const payload = {
        itemId: bundleId,
        prodId,
        sbuId,
        operatorId: Number(StaffNo),
        operationId,
        operationStatus: "P",
        processCode: activeProcessCode,
        curProcessName: currentOperation,
        prevProcessName: prvOperation,
        processId,
        osd: `FROM:${fromPartNo} TO:${toPartNo} QTY:${qty} PY:${prodYear}`,
      };
      const { data } = await axios.post(insertSensorOpr2, payload);
      if (data.Status === "OK") {
        setSuccessMessage({ msg: "MA-OPR-2 Completed Successfully" });
        lastScannedRef.current = bundleId;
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
  };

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
            {ProductionSubUnitName == "SENSOR-LS" && (
              <FormSelect
                name="sensorType"
                label="Sensor Type"
                options={sensorTypeOption}
                disabled
              />
            )}

            <FormSelect
              name="lineNo"
              label="Select Line"
              options={lineOptions}
            />

            <FormTextField
              name="bundleId"
              label="Enter Bundle ID"
              disabled={!lineNo}
            />

            <FormTextField
              name="operationType"
              label="Operation Type"
              disabled
            />

            <FormTextField
              name="qty"
              label="Enter Quantity"
              type="number"
              disabled={!bundleId || errors.bundleId}
              max={maxQuantity}
            />

            <FormTextField name="fromPartNo" label="From Part No" disabled />

            <FormTextField name="toPartNo" label="To Part No" disabled />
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
            disabled={!isValid}
            onClick={() => onSubmit()}
          >
            Submit
          </Button>
        </div>
      </form>

      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}
    </Card>
  );
};

export default SMAOPR2;
