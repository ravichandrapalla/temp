import Card from "@mui/material/Card";
import { Button } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { isValidSMFIGRefNoByPcbNo, outward_fp } from "../../../utils/url";
import { useSelector } from "react-redux";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { FP_OUT_Schema } from "../../Schema/finalSchema";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextField from "../../MuiComponents/FormTextField";

const FPOUT = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [successMessage, setSuccessMessage] = useState({});
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const lastScannedRef = useRef(null);
  const [submitEnabled, setSubmitEnabled] = useState(false);
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );

  const currentOperation = stepperOptions.STEPS[activeStep];

  const { MainProcess: processCode } = stepperOptions[currentOperation];

  const {
    productionSubType,
    productionType: { UnitName },
  } = productionDetails;

  const formMethods = useForm({
    resolver: yupResolver(FP_OUT_Schema),
    defaultValues: {
      smfigRefNo: "",
      qty: 0,
      facilityName: stepperOptions.STEPS[activeStep],
      pcbType: productionSubType.UnitName,
      operatorId: staffNo,
      outwardStatus: "COMPLETED",
      outwardRemarks: "NA",
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    getValues,
    setValue,
    reset,
    watch,
    trigger,
    setError,
    resetField,
    formState: { isValid },
  } = formMethods;

  const getPayload = () => {
    const data = {
      uniqueItemId: getValues().smfigRefNo.trim(),
      prodId: productionDetails.activeProcessDetails,
      outwardInchId: Number(getValues().operatorId),
      operationStatus: "P",
      outwardRemarks: getValues().outwardRemarks,
      processCode: activeProcessCode,
      curProcessName: stepperOptions.STEPS[activeStep],
      prevProcessName: "FP-OPR-1:Flash Programming",
      nextProcessName: "SMT-IN",
      osd: `QTY:${watch("qty")}`,
      config: {
        unitType: UnitName,
        pcbType: productionSubType?.UnitName,
      },
    };

    return data;
  };
  const watchSmfigRef = watch("smfigRefNo");

  useEffect(() => {
    if (!watchSmfigRef) {
      setSubmitEnabled(false);
      resetField("qty");
      return;
    }

    async function validateSmfRefNo() {
      const isValid = await trigger("smfigRefNo");

      if (watchSmfigRef && isValid) {
        try {
          const payload = {
            smfIgRefNo: watchSmfigRef,
            prodId: productionDetails.activeProcessDetails,
            unitType: UnitName,
            pcbType: productionSubType?.UnitName?.split("-")[2],
            processCode: processCode,
          };
          const resp = await axios.post(isValidSMFIGRefNoByPcbNo, payload);

          const { valid, passedQty, qty } = resp.data;
          if (valid) {
            if (!passedQty) {
              setValue("qty", qty);
            } else {
              const PQty = passedQty.split(":")[1];
              setValue("qty", PQty);
            }
            postData();
            setSubmitEnabled(true);
          } else {
            resetField("qty");
            setSubmitEnabled(false);
          }
        } catch (error) {
          resetField("qty");
          setError("smfigRefNo", {
            type: "custom",
            message: error.response.data.ShowMessage.msg,
          });
          setSubmitEnabled(false);
        }
      } else {
        resetField("qty");
        setSubmitEnabled(false);
      }
    }

    // if (validateSmfRefNo(watchSmfigRef)) {
    //   validatePcbNo();
    // } else {
    //   setValue("qty", 0);
    // }
    validateSmfRefNo();
  }, [watchSmfigRef]);

  useEffect(() => {
    trackingRef?.current?.focus();
  }, []);

  const postData = async () => {
    const { smfigRefNo } = getValues();
    if (!smfigRefNo) return;

    const payload = getPayload();
    try {
      const resp = await axios.post(outward_fp, payload);
      if (resp.data.Status == "OK") {
        // const { msgHeader, msg, msgType } = resp.data.ShowMessage;
        lastScannedRef.current = watchSmfigRef.trim();
        setSuccessMessage({ msg: "FP-OUT Completed Sucessfully" });
        // setModalOpen(true);
        reset();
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
      return;
    } finally {
      reset();
    }
  };

  const handleOnSubmit = () => {
    postData();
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

      <form onSubmit={handleSubmit(handleOnSubmit)} className="flex flex-col">
        <FormLayout cols={3} rows={2} gap={3}>
          <FormProvider {...formMethods}>
            <FormTextField
              name="smfigRefNo"
              label="SMFIG Ref No"
              ref={trackingRef}
            />

            <FormTextField name="qty" label="Quantity" type="number" disabled />

            <FormTextField name="facilityName" label="Facility Name" disabled />

            <FormTextField name="pcbType" label="Type" disabled />

            <FormTextField name="operatorId" label="Operator Id" disabled />
            <FormTextField
              name="outwardStatus"
              label="Outward Status"
              disabled
              itemProps={{ gridColumn: "2 / 3", gridRow: "3 / 4" }}
            />
            <FormTextField name="outwardRemarks" label="Remarks" disabled />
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
export default FPOUT;
