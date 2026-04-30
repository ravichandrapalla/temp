import { yupResolver } from "@hookform/resolvers/yup";
import { Button, Card } from "@mui/material";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { getMenuOptions } from "../../../globals";
import { postInwardOperation, validPcbNumber } from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import "../utils/WaveSoldering.css";
import { MA_IN_Schema } from "../../Schema/finalSchema";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextField from "../../MuiComponents/FormTextField";

const MAIN = ({ stepperOptions, activeStep }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState({});
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const lastScannedRef = useRef(null);
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const processId = useSelector((state) => state.productionDetails?.processId);

  const trackingRef = useRef();
  const currUserRoles = useSelector((state) => state?.login?.user?.Roles);
  const stateCode = useSelector((state) => state.login?.login?.stateCode);
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );

  const { productionType } = useSelector(
    (state) => state?.productionDetails?.productionDetails
  );

  const productionSubType = useSelector(
    (state) =>
      state?.productionDetails?.productionDetails?.productionSubType?.UnitName
  );

  const formMethods = useForm({
    resolver: yupResolver(MA_IN_Schema),
    defaultValues: {
      uadmNo: "",
      facilityName: stepperOptions.STEPS[activeStep],
      qty: 1,
      inwardReason: "PASS",
      inwardRemarks: "NA",
      operatorId: staffNo,
      pcbType: productionSubType,
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    formState: { errors },
    reset,
    trigger,
    setError,
    watch,
    clearErrors,
  } = formMethods;

  const { uadmNo, inwardReason, inwardRemarks, operatorId } = watch();

  useEffect(() => {
    if (!uadmNo) {
      clearErrors();
      return;
    }
    async function validatePcbNo() {
      const isValid = await trigger("uadmNo");

      if (uadmNo && isValid) {
        const unit = productionSubType.split("-")[1].charAt(0);
        const payload = {
          reqno: uadmNo,
          prodId: productionDetails.activeProcessDetails,
          stateCode: stateCode,
          unitType: unit,
          sbuId,
        };
        const resp = await axios.post(validPcbNumber, payload);
        if (!resp.data.valid) {
          setError("uadmNo", { type: "custom", message: resp.data.message });
        } else {
          postData();
        }
      }
    }

    validatePcbNo();
  }, [uadmNo]);

  useEffect(() => {
    trackingRef?.current?.focus();
  }, []);

  const postData = async () => {
    const currentOperation = stepperOptions.STEPS[activeStep];
    const {
      Process: currProcessName,
      PrevProcess: prevProcessName,
      NextProcess: nextProcessName,
      MainProcess: processCode,
    } = stepperOptions[currentOperation];

    const payload = {
      uniqueItemId: uadmNo,
      processId: processId,
      sbuId,
      prodId: productionDetails.activeProcessDetails,
      inwardInchId: Number(operatorId),
      inwardStatus: "P",
      inwardRemarks,
      processCode: processCode,
      curProcessName: currProcessName,
      prevProcessName: prevProcessName || "NA",
      nextProcessName,
      isSingleBoard: true,
      isSingleProcess: false,
      config: {
        unitType: productionType?.UnitName?.split("-")[1],
        pcbType:
          productionSubType?.split("-")[2] || productionSubType?.split("-")[1],
        stateCode: stateCode,
        unitPcbType: productionSubType?.includes("-")
          ? productionSubType?.split("-")[1].charAt(0)
          : productionSubType?.charAt(0),
      },
    };

    try {
      const resp = await axios.post(postInwardOperation, payload);
      if (resp.data.Status == "OK") {
        lastScannedRef.current = uadmNo;
        setSuccessMessage({ msg: "Submitted Successfully" });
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
      <div className="flex items-center justify-between w-full relative mb-10 ml-4">
        <div className="w-[100px] absolute left-0 ">
          <h2 variant="h6" className="text-xl self-start">
            {stepperOptions.STEPS[activeStep]}
          </h2>
        </div>
        <div className="text-center flex-1">
          <div>
            <h2 variant="h5" className="text-2xl go-left font-bold">
              FACILITY INWARD LOG
            </h2>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(postData)} className="flex flex-col">
        <FormLayout cols={4} rows={2} gap={3}>
          <FormProvider {...formMethods}>
            <FormTextField
              name="uadmNo"
              label={
                productionSubType.includes("UNIT") ||
                productionSubType.includes("PM-VVPAT")
                  ? "Enter Unit No"
                  : "Enter UADM No"
              }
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
            onClick={() => postData()}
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

export default MAIN;
