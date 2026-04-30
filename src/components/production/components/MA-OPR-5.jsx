import { yupResolver } from "@hookform/resolvers/yup";
import { Button, Card } from "@mui/material";
import { useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import FormLayout from "../../MuiComponents/FormLayout";
import FormSelect from "../../MuiComponents/FormSelect";
import FormTextField from "../../MuiComponents/FormTextField";
import { MA_OPR5_Schema } from "../../Schema/finalSchema";
import FormTextArea from "../../MuiComponents/FormTextArea";
import axios from "axios";
import {
  getOperationDetails,
  insertMAOperations,
  validPcbNumber,
} from "../../../utils/url";
import GetButtons from "../../common/ModalButtons";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";

const MAOPR5 = ({ stepperOptions, activeStep }) => {
  // STEPS
  const currentOpr = stepperOptions.STEPS[activeStep];
  const currentOperation = stepperOptions[currentOpr]?.Process;
  const prvOperation = stepperOptions[currentOpr]?.PrevProcess;
  const nextOperation = stepperOptions[currentOpr].NextProcess;

  // REDUX DECLERATION
  const { sbuId, StaffNo, stateCode } = useSelector(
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

  // STATE VARIABLES
  const trackingRef = useRef();
  const lastScannedRef = useRef(null);
  const [operationId, setOperationId] = useState(null);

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

  //----------- USE FORM
  const formMethods = useForm({
    defaultValues: {
      pcbNo: "",
      operationType: currentOperation,
      pcbType: ProductionSubUnitName,
      operationStatus: "",
      operation: "NA",
    },
    resolver: yupResolver(MA_OPR5_Schema),
    mode: "onChange",
  });

  const {
    handleSubmit,
    watch,
    trigger,
    resetField,
    reset,
    formState: { errors, isValid },
  } = formMethods;

  // FORM VARIABLE DECLERATION
  const { pcbNo, pcbType, operationType, operationStatus, operation } = watch();

  //--------------- API CALLS ----------------------

  // TO MAKE AUTO FOCUS
  useEffect(() => {
    trackingRef?.current?.focus();
  }, []);

  // API CALL TO GET CURRENT OPERATION ID
  useEffect(() => {
    if (!currentOperation) return;
    const getOperationId = async () => {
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
    };
    getOperationId();
  }, [currentOperation]);

  //  VALIDATE UNIT NO
  useEffect(() => {
    if (!pcbNo) return;
    const validatePcbNo = async () => {
      const isValid = await trigger("pcbNo");
      if (isValid) {
        const unit = ProductionUnitName.split("-")[1].charAt(0);
        const payload = {
          reqno: pcbNo,
          prodId: prodId,
          stateCode: stateCode,
          unitType: unit,
          sbuId,
        };
        const resp = await axios.post(validPcbNumber, payload);

        if (!resp.data.valid) {
          resetField("pcbNo"),
            modal.show({
              header: "INVALID UNIT NO",
              msg: resp.data.message,
              status: "error",
              footer: <GetButtons btnCode={0} />,
            });
        }
      }
    };

    validatePcbNo();
  }, [pcbNo]);

  // FORM SUBMIT API CALL
  const onSubmit = async () => {
    const payload = {
      UniqueItemId: pcbNo,
      processId,
      prodId,
      inwardInchId: Number(StaffNo),
      operationStatus: operationStatus,
      prevProcessName: prvOperation,
      curProcessName: operationType,
      nextProcessName: nextOperation,
      processCode: activeProcessCode,
      oprnId: operationId,
      header: currentOpr,
      osd: operation,
    };
    try {
      const { data } = await axios.post(insertMAOperations, payload);
      if (data.Status === "OK") {
        setSuccessMessage({ msg: "MA-OPR-5 Completed Successfully" });
        lastScannedRef.current = pcbNo;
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
        <FormLayout cols={3} rows={3} gap={3} className="p-6">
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
            />

            <FormTextArea
              name="operation"
              label="Operation"
              itemProps={{ gridColumn: "3 / 4", gridRow: "1 / 3" }}
              rows={5.5}
              disabled
            />

            <FormTextField name="pcbType" label="Type" disabled />

            <FormSelect
              name="operationStatus"
              label="Operation Status"
              options={operationStatusOptions}
              disabled={!pcbNo || errors?.pcbNo}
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

export default MAOPR5;
