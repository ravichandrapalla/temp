import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "@mui/material";
import Card from "@mui/material/Card";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { postOutwardOperation, validPcbNumber } from "../../../utils/url";

import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { MA_OUT_Schema } from "../../Schema/finalSchema";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextField from "../../MuiComponents/FormTextField";

const MAOUT = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const [rejectedPcbStatus, setRejectedPcbStatus] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [successMessage, setSuccessMessage] = useState({});
  const lastScannedRef = useRef(null);
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );

  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );
  const { productionType, productionSubType } = productionDetails;
  const stateCode = useSelector((state) => state?.login?.login?.stateCode);
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const processId = useSelector((state) => state.productionDetails?.processId);
  const currentOperation = stepperOptions.STEPS[activeStep];

  const formMethods = useForm({
    resolver: yupResolver(MA_OUT_Schema),
    defaultValues: {
      uadmNo: "",
      qty: 1,
      facilityName: currentOperation,
      pcbType: productionDetails.productionSubType.UnitName,
      inchargeId: Number(staffNo),
      outwardReason: "NA",
      outwardRemarks: "NA",
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    formState: { errors },
    resetField,
    watch,
    setError,
    trigger,
  } = formMethods;

  const uadmNo = watch("uadmNo");

  useEffect(() => {
    if (!uadmNo) return;
    async function validatePcbNo() {
      const isValid = await trigger("uadmNo");
      if (uadmNo && isValid) {
        const unit = productionSubType.UnitName.split("-")[1].charAt(0);
        const payload = {
          reqno: uadmNo,
          prodId: productionDetails.activeProcessDetails,
          stateCode: stateCode,
          unitType: unit,
          sbuId,
          currentProcess: stepperOptions.STEPS[activeStep],
          processId,
        };
        const resp = await axios.post(validPcbNumber, payload);
        if (!resp.data.valid) {
          setError("uadmNo", { type: "custom", message: resp.data.message });
        } else {
          setRejectedPcbStatus(resp.data?.rejectedPcb ?? false);
        }
      }
    }

    validatePcbNo();
  }, [uadmNo]);

  const handleOnSubmit = async () => {
    const { uadmNo, outwardReason, outwardRemarks } = watch();
    const currentOperation = stepperOptions.STEPS[activeStep];
    const {
      Process: currProcessName,
      PrevProcess: prevProcessName,
      NextProcess: nextProcessName,
      MainProcess: processCode,
    } = stepperOptions[currentOperation];

    const payload = {
      uniqueItemId: uadmNo,
      prodId: productionDetails.activeProcessDetails,
      sbuId,
      processId: processId,
      outwardInchargeId: Number(staffNo),
      operationStatus: rejectedPcbStatus ? "R" : "P",
      outwardRemarks: outwardRemarks,
      processCode: activeProcessCode,
      curProcessName: currProcessName,
      prevProcessName: prevProcessName,
      nextProcessName: nextProcessName,
      config: {
        unitType: productionType?.UnitName,
        pcbType: productionSubType?.UnitName,
        stateCode: stateCode,
        unitPcbType: productionSubType?.UnitName.includes("-")
          ? productionSubType?.UnitName.split("-")[1].charAt(0)
          : productionSubType?.UnitName.charAt(0),
      },
    };

    try {
      const resp = await axios.post(postOutwardOperation, payload);
      if (resp.data.Status == "OK") {
        lastScannedRef.current = uadmNo;
        setSuccessMessage({ msg: "MA-OUT Successfull" });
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
    }
  };

  useEffect(() => {
    trackingRef?.current?.focus();
  }, []);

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
              FACILITY OUTWARD LOG
            </h2>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(handleOnSubmit)} className="flex flex-col">
        <FormLayout cols={4} rows={2} gap={3}>
          <FormProvider {...formMethods}>
            <FormTextField
              name="uadmNo"
              label={
                productionSubType?.UnitName.includes("LOGIC")
                  ? "Enter UADM No"
                  : "Enter Unit No"
              }
              ref={trackingRef}
              needCapital={true}
            />

            <FormTextField name="qty" label="Outward Quantity" disabled />
            <FormTextField name="facilityName" label="Facility Name" disabled />
            <FormTextField name="pcbType" label="Type" disabled />
            <FormTextField name="inchargeId" label="Operator ID" disabled />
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
            type="submit"
            disabled={!uadmNo || errors?.uadmNo}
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
export default MAOUT;
