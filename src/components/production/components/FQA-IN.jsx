import "../utils/MechanicalAssm.css";
import React, { useEffect, useRef, useState } from "react";
import { Button, Card } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useSelector } from "react-redux";

import axios from "axios";
import { insert_fqa, validPcbNumber } from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { FQA_IN_Schema } from "../../Schema/finalSchema";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextField from "../../MuiComponents/FormTextField";

const FQAIN = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState({});
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const lastScannedRef = useRef(null);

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

  const formMethods = useForm({
    resolver: yupResolver(FQA_IN_Schema),
    defaultValues: {
      pcbNo: "",
      qty: 1,
      facilityName: stepperOptions.STEPS[activeStep],
      pcbType: ProductionSubUnitName,
      operatorId: staffNo,
      inwardReason: "NA",
      inwardRemarks: "NA",
      operationStatus: "P",
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    formState: { isValid },
    getValues,
    setError,
    trigger,
    resetField,
    watch,
  } = formMethods;

  const pcbNo = watch("pcbNo");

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
          onSubmit();
        }
      }
    }

    validatePcbNo();
  }, [pcbNo]);

  const onSubmit = async () => {
    const payload = {
      uniqueItemId: pcbNo,
      processId: Number(processId),
      prodId: Number(activeProcessDetails),
      inwardInchId: Number(staffNo),
      inwardStatus: getValues().operationStatus,
      inwardRemarks: getValues().inwardRemarks,
      processCode: activeProcessCode,
      curProcessName: stepperOptions.STEPS[activeStep],
      prevProcessName: "FT-OUT",
      nextProcessName: "FQA-OPR-1:INSPECTION",
    };

    console.log("FQA-IN final payload", payload);

    try {
      const resp = await axios.post(insert_fqa, payload);
      if (resp.data.Status == "OK") {
        lastScannedRef.current = pcbNo;
        setSuccessMessage({ msg: "FQA-IN Completed Successfully" });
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
      resetField("pcbNo");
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
      <div className="flex items-center justify-between w-full relative mb-12 ml-4 mt-4">
        <div className="w-[100px] absolute left-0 ">
          <h2 variant="h6" className="text-xl self-start">
            {stepperOptions.STEPS[activeStep]}
          </h2>
        </div>
        <div className="text-center flex-1">
          <div>
            <h2 variant="h5" className="text-2xl font-bold go-left">
              FACILITY INWARD LOG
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
            <FormTextField name="qty" label="Inward Quantity" disabled />
            <FormTextField name="facilityName" label="Facility Name" disabled />
            <FormTextField name="pcbType" label="Type" disabled />
            <FormTextField name="operatorId" label="Operator ID" disabled />
            <FormTextField
              name="inwardRemarks"
              label="Inward Remarks"
              disabled
            />
            <FormTextField name="inwardReason" label="Inward Reason" disabled />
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

export default FQAIN;
