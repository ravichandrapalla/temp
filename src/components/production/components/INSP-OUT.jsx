import "../utils/Inspection.css";
import { useEffect, useRef, useState } from "react";
import { Card } from "@mui/material";
import Button from "@mui/material/Button";
import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useSelector } from "react-redux";
import axios from "axios";
import { insert_insp_out, validPcbNumber } from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { INSP_OUT_Schema } from "../../Schema/finalSchema";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextField from "../../MuiComponents/FormTextField";
import { DownloadIcon } from "lucide-react";
import PdfModal from "../../common/pdfdownloadengine/PdfModal";

const INSPOUT = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const [successMessage, setSuccessMessage] = useState({});
  const lastScannedRef = useRef(null);
  const [submitEnabled, setSubmitEnabled] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [open, setOpen] = useState(false);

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

  const currentOperation = stepperOptions.STEPS[activeStep];
  const prvOperationType = stepperOptions[currentOperation].PrevProcess;
  const nextOperationType = stepperOptions[currentOperation].NextProcess;
  const { MainProcess: processCode } = stepperOptions[currentOperation];

  const formMethods = useForm({
    resolver: yupResolver(INSP_OUT_Schema),
    defaultValues: {
      pcbNo: "",
      qty: 1,
      facilityName: stepperOptions.STEPS[activeStep],
      pcbType: ProductionSubUnitName,
      operatorId: staffNo,
      outwardRemarks: "NA",
      outwardReason: "NA",
      outWardStatus: "P",
    },
    mode: "onChange",
  });

  const { handleSubmit, watch, trigger, getValues, setError, resetField } =
    formMethods;

  const pcbNo = watch("pcbNo");

  useEffect(() => {
    setSubmitEnabled(false);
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
          currentProcess: stepperOptions.STEPS[activeStep],
          processId: processId,
        };
        const resp = await axios.post(validPcbNumber, payload);
        if (!resp.data.valid) {
          setError("pcbNo", { type: "custom", message: resp.data.message });
          setSubmitEnabled(false);
        } else {
          setSubmitEnabled(true);
          onSubmit();
        }
      } else {
        setSubmitEnabled(false);
      }
    }

    validatePcbNo();
  }, [pcbNo]);

  const onSubmit = (data) => {
    const payload = {
      UniqueItemId: pcbNo,
      prodId: Number(activeProcessDetails),
      processId: Number(processId),
      outwardInchId: Number(staffNo),
      outWardStatus: getValues().outWardStatus,
      outWardRemarks: getValues().outwardRemarks,
      processCode: activeProcessCode,
      curProcessName: stepperOptions.STEPS[activeStep],
      prevProcessName: prvOperationType,
      nextProcessName: nextOperationType,
    };

    const postData = async () => {
      try {
        const resp = await axios.post(insert_insp_out, payload);
        if (resp.data.Status == "OK") {
          lastScannedRef.current = pcbNo;
          setSuccessMessage({ msg: "INSP-OUT Completed Successfully" });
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
        setSubmitEnabled(false);
      }
    };

    postData(data);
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
        <div className="w-[100px] absolute left-0 ">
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
              label="Enter PCB No"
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
        <div className="mt-5 flex justify-between">
          <Button onClick={() => setOpen((prev) => !prev)} variant="contained">
            <DownloadIcon />
          </Button>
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
            disabled={!submitEnabled}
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
      {open && (
        <PdfModal
          open={open}
          onClose={() => setOpen(false)}
          process="INSPECTION" // or "INSPECTION"
          processCode={processCode}
        />
      )}
    </Card>
  );
};

export default INSPOUT;
