import React, { useEffect, useRef, useState } from "react";
import { Card } from "@mui/material";
import Button from "@mui/material/Button";
import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useSelector } from "react-redux";
import axios from "axios";
import { insertDscOUT, validPcbNumber } from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { DSC_OUT_Schema } from "../../Schema/finalSchema";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextField from "../../MuiComponents/FormTextField";

const DSCOUT = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const lastScannedRef = useRef(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState({});
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const { processId, activeProcessCode } = useSelector(
    (state) => state.productionDetails
  );
  const { stateCode, sbuId } = useSelector((state) => state.login?.login);
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
  } = useSelector((state) => state?.productionDetails?.productionDetails);
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );

  const currentOperation = stepperOptions.STEPS[activeStep];
  const prvOperationType = stepperOptions[currentOperation].PrevProcess;
  const nextOperationType = stepperOptions[currentOperation].NextProcess;

  const formMethods = useForm({
    resolver: yupResolver(DSC_OUT_Schema),
    defaultValues: {
      pcbNo: "",
      facilityName: stepperOptions.STEPS[activeStep],
      operatorId: staffNo,
      outwardRemarks: "NA",
      outwardReason: "NA",
      pcbType: ProductionSubUnitName,
      operationStatus: "P",
      operation: "",
      qty: 1,
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    formState: { isValid },
    setError,
    watch,
    trigger,
    reset,
  } = formMethods;

  const { pcbNo, operatorId, operationStatus } = watch();

  useEffect(() => {
    if (!pcbNo) return;
    async function validatePcbNo() {
      const isValid = await trigger("pcbNo");
      if (pcbNo && isValid) {
        const unit = ProductionUnitName.split("-")[1].charAt(0);
        const payload = {
          reqno: pcbNo,
          prodId: productionDetails.activeProcessDetails,
          stateCode: stateCode,
          unitType: unit,
          sbuId: sbuId,
          processId: processId,
        };
        const resp = await axios.post(validPcbNumber, payload);

        if (!resp.data.valid) {
          setError("pcbNo", { type: "custom", message: resp.data.message });
        } else {
          onSubmit();
        }
      }
    }

    validatePcbNo();
  }, [pcbNo]);

  const onSubmit = async () => {
    const payload = {
      UniqueItemId: pcbNo,
      prodId: productionDetails.activeProcessDetails,
      processId: processId,
      outwardInchId: Number(operatorId),
      outWardStatus: operationStatus,
      outWardRemarks: watch("outwardRemarks"),
      processCode: activeProcessCode,
      prevProcessName: prvOperationType,
      curProcessName: stepperOptions.STEPS[activeStep],
      nextProcessName: nextOperationType,
    };
    console.log("Payload :", payload);
    try {
      const resp = await axios.post(insertDscOUT, payload);
      if (resp.data.Status == "OK") {
        lastScannedRef.current = pcbNo;
        setSuccessMessage({ msg: "DSC-OUT Completed Sucessfully" });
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
              FACILITY OUTWARD LOG
            </h2>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
        <FormLayout cols={4} rows={2} gap={3}>
          <FormProvider {...formMethods}>
            <FormTextField
              name="pcbNo"
              label="Enter Unit No"
              ref={trackingRef}
              needCapital={true}
            />

            <FormTextField name="qty" label="Outward Quantity" disabled />
            <FormTextField name="facilityName" label="Facility Name" disabled />
            <FormTextField name="pcbType" label="Type" disabled />
            <FormTextField name="operatorId" label="Operator ID" disabled />
            <FormTextField
              name="outwardReason"
              label="Outward Reason"
              disabled
            />
            <FormTextField
              name="outwardRemarks"
              label="Outward Remarks"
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

export default DSCOUT;
