import axios from "axios";
import { yupResolver } from "@hookform/resolvers/yup";
import { Button, Card } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import FormLayout from "../../MuiComponents/FormLayout";
import FormSelect from "../../MuiComponents/FormSelect";
import FormTextField from "../../MuiComponents/FormTextField";
import { S_MA_OPR3_Schema } from "../../Schema/finalSchema";
import { useSelector } from "react-redux";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getOperationDetails,
  insertSensorOpr3,
  validSensorNumber,
} from "../../../utils/url";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import GetButtons from "../../common/ModalButtons";

const SMAOPR3 = ({ stepperOptions, activeStep }) => {
  // REDUX DECLERATION
  const { sbuId, StaffNo, stateCode } = useSelector(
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

  // MODEL
  const [successMessage, setSuccessMessage] = useState({});

  //-------------------------- Memoized options --------------
  const operationStatusOptions = useMemo(
    () => [
      { label: "Pass", value: "P" },
      { label: "Fail", value: "F" },
    ],
    []
  );

  const sensorTypeOption = useMemo(() => [{ label: "LS", value: "LS" }], []);

  //---------------------- USE FORM ----------------------
  const formMethods = useForm({
    defaultValues: {
      sensorType: "LS",
      partNo: "",
      operationType: currentOperation,
      operationStatus: "",
    },
    resolver: yupResolver(S_MA_OPR3_Schema),
    mode: "onChange",
  });

  const {
    handleSubmit,
    watch,
    formState: { isValid, errors },
    reset,
    trigger,
    resetField,
  } = formMethods;

  // FORM VARIABLE DECLERATION
  const { partNo, operationStatus } = watch();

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
    getCurrentOperationId();
  }, [getCurrentOperationId]);

  // FUNCTION FOR GETTING PRV PROCESS OPERATION ID
  const getPrvProcessOprnId = useCallback(async () => {
    if (!prvOperation) return;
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

  useEffect(() => {
    getPrvProcessOprnId();
  }, [getPrvProcessOprnId]);

  // FUNCTION TO VALIDATE SENSOR NUMBER
  const ValidatePartNo = useCallback(async () => {
    if (!partNo) return;
    try {
      const valid = await trigger("partNo");
      if (valid) {
        const unit = ProductionSubUnitName.split("-")[1].charAt(0);
        const payload = {
          reqno: partNo,
          sbuId,
          prodId,
          stateCode,
          unitType: unit,
          currentProcess: currentOperation,
          operationType: currentOperation,
          processId,
          header: currentOperation,
        };

        const { data } = await axios.post(validSensorNumber, payload);
        if (!data.valid) {
          modal.show({
            header: "Validate Sensor No",
            msg: data.message,
            status: "error",
            footer: <GetButtons btnCode={0} />,
          });
          resetField("partNo");
        }
      }
    } catch (error) {
      modal.show({
        header: "ERROR",
        msg: error,
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
      resetField("partNo");
    }
  }, [
    ProductionSubUnitName,
    currentOperation,
    partNo,
    processId,
    prodId,
    resetField,
    sbuId,
    stateCode,
    trigger,
  ]);

  // API CALL FOR VALIDATE SENSOR NUMBER
  useEffect(() => {
    ValidatePartNo();
  }, [ValidatePartNo]);

  // FORM SUBMIT API CALL
  const onSubmit = async () => {
    try {
      const payload = {
        itemId: partNo,
        prodId,
        sbuId,
        operatorId: Number(StaffNo),
        operationId,
        operationStatus: operationStatus,
        processCode: activeProcessCode,
        curProcessName: currentOperation,
        prevProcessName: prvOperation,
        processId,
        prevOperationId: prvProcessOprnId,
        osd: "NA",
        header: currentOpr,
      };
      const { data } = await axios.post(insertSensorOpr3, payload);
      if (data.Status === "OK") {
        setSuccessMessage({ msg: "MA-OPR-3 Completed Successfully" });
        lastScannedRef.current = partNo;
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

  //-------------- RENDER ---------------------------------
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

            <FormTextField name="partNo" label="Enter Part No" />

            <FormTextField
              name="operationType"
              label="Operation Type"
              disabled={true}
            />

            <FormSelect
              name="operationStatus"
              label="Operation Status"
              options={operationStatusOptions}
              disabled={!partNo || errors?.partNo}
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

export default SMAOPR3;
