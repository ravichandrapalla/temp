import Card from "@mui/material/Card";
import { Button } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { insert_fp_in, isValidSMFIGRefNoByPcbNo } from "../../../utils/url";
import { useSelector } from "react-redux";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { FP_IN_Schema } from "../../Schema/finalSchema";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextField from "../../MuiComponents/FormTextField";

const FPIN = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });

  const [successMessage, setSuccessMessage] = useState({});
  const [submitEnabled, setSubmitEnabled] = useState(false);
  const lastScannedRef = useRef(null);

  const { productionType } = useSelector(
    (state) => state?.productionDetails?.productionDetails
  );

  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );
  const {
    productionSubType,
    productionType: { UnitName },
  } = productionDetails;
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const processId = useSelector((state) => state.productionDetails?.processId);

  const formMethods = useForm({
    resolver: yupResolver(FP_IN_Schema),
    defaultValues: {
      smfigRefNo: "",
      qty: 0,
      facilityName: stepperOptions.STEPS[activeStep],
      pcbType: productionSubType.UnitName,
      operatorId: staffNo,
      inwardReason: "N/A",
      inwardRemarks: "Qty:",
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    getValues,
    setValue,
    reset,
    watch,
    setError,
    trigger,
    resetField,
  } = formMethods;

  const watchQty = watch("qty");
  const { smfigRefNo } = watch();
  const getPayload = () => {
    const { smfigRefNo, operatorId } = getValues();
    const currentOperation = stepperOptions.STEPS[activeStep];
    const {
      Process: currProcessName,
      NextProcess: nextProcessName,
      MainProcess: processCode,
    } = stepperOptions[currentOperation];
    const data = {
      uniqueItemId: smfigRefNo.trim(),
      processId: processId,
      prodId: productionDetails.activeProcessDetails,
      inwardInchargeId: Number(operatorId),
      inwardStatus: "P",
      inwardRemarks: `QTY:${String(watchQty)}`,
      processCode: processCode,
      curProcessName: currProcessName,
      prevProcessName: "",
      nextProcessName: nextProcessName,
      config: {
        unitType: productionType?.UnitName,
        pcbType: productionSubType?.UnitName,
        // stateCode: stateCode,
        // unitPcbType: productionSubType?.UnitNameincludes("-")
        //   ? productionSubType?.UnitName?.split("-")[1].charAt(0)
        //   : productionSubType?.UnitName.charAt(0),
      },
    };
    return data;
  };
  const watchSmfigRef = watch("smfigRefNo");

  useEffect(() => {
    setSubmitEnabled(false);

    // if (!watchSmfigRef || errors.smfigRefNo?.message) return;
    // const processes = Object.keys(
    //   getMenuOptions(UnitName, productionSubType?.UnitName || "")
    // );

    // const isSingleProcess = processes.length === 1 && processes.includes("SMT");
    resetField("qty");
    resetField("inwardRemarks");
    if (!smfigRefNo) return;
    const currentOperation = stepperOptions.STEPS[activeStep];
    const { MainProcess: processCode } = stepperOptions[currentOperation];

    async function validatePcbNo() {
      const isValid = await trigger("smfigRefNo");
      if (smfigRefNo && isValid) {
        try {
          const payload = {
            smfIgRefNo: smfigRefNo,
            prodId: productionDetails.activeProcessDetails,
            unitType: UnitName,
            pcbType: productionSubType?.UnitName?.split("-")[2],
            processCode: processCode,
          };
          const resp = await axios.post(isValidSMFIGRefNoByPcbNo, payload);

          const { valid, qty } = resp.data;
          if (valid) {
            if (qty < 1) {
              const newState = {
                message: {
                  header: "FP-IN",
                  body: "Quantity is lesser than 1",
                  buttonCode: 0,
                },
              };
              setPopupMsg(newState);
              setModalOpen(true);
              reset();
            }
            setValue("qty", qty);
            setValue("inwardRemarks", `Qty: ${qty}`);
            setSubmitEnabled(true);
            // handleSubmit(initializSubmit());
          }
        } catch (error) {
          setError("smfigRefNo", {
            type: "custom",
            message: error.response.data.ShowMessage.msg,
          });
          setSubmitEnabled(false);
        }
      } else {
        resetField("qty");
        resetField("inwardRemarks");
      }
    }

    // if (validateLogic(watchSmfigRef)) {
    //   validatePcbNo();
    // } else {
    //   setValue("qty", 0);
    // }
    validatePcbNo();
  }, [smfigRefNo]);

  useEffect(() => {
    trackingRef?.current?.focus();
  }, []);

  const initializSubmit = () => {
    const { smfigRefNo } = getValues();
    if (!smfigRefNo) return;
    async function postData() {
      const payload = getPayload();
      try {
        const resp = await axios.post(insert_fp_in, payload);
        if (resp.data.Status == "OK") {
          lastScannedRef.current = watchSmfigRef.trim();
          // const { msgHeader, msg, msgType } = resp.data.ShowMessage;

          setSuccessMessage({ msg: "FP-IN Completed Sucessfully" });

          // setModalOpen(true);
        }
      } catch (error) {
        const { msgHeader, msg, msgType } = error.response.data.ShowMessage;

        // setErrorMessage({ msgHeader, msg, msgType });
        const newState = {
          message: {
            header: msgHeader,
            body: msg,
            buttonCode: msgType,
          },
        };
        setPopupMsg(newState);
        setModalOpen(true);
        // setValue("smfigRefNo", "");
        // setValue("qty", 0);
        return;
      } finally {
        reset();
        // setValue("inwardRemarks", `Qty: ${updatedQty}`);
      }
    }
    postData();
  };

  const onSubmit = () => {
    initializSubmit();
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
            <h2 variant="h5" className="text-2xl font-bold go-left">
              FACILITY INWARD LOG
            </h2>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
        <FormLayout cols={3} rows={3} gap={3}>
          <FormProvider {...formMethods}>
            <FormTextField
              name="smfigRefNo"
              label="SMFIG Ref No"
              ref={trackingRef}
            />

            <FormTextField name="qty" label="Quantity" disabled />

            <FormTextField name="facilityName" label="Facility Name" disabled />

            <FormTextField name="pcbType" label="Type" disabled />

            <FormTextField name="operatorId" label="Operator Id" disabled />

            <FormTextField name="inwardReason" label="Inward Reason" disabled />

            <FormTextField
              name="inwardRemarks"
              label="Inward Remarks"
              disabled
              itemProps={{ gridColumn: "2 / 3", gridRow: "3 / 4" }}
            />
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
            onClick={() => initializSubmit()}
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
    </Card>
  );
};
export default FPIN;
