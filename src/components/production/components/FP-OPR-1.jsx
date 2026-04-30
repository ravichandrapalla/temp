import { Button } from "@mui/material";
import Card from "@mui/material/Card";
import { FormProvider, useForm } from "react-hook-form";

import { yupResolver } from "@hookform/resolvers/yup";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  checkSumInfo,
  getOperationDetails,
  insert_fp_opr1,
  isValidSMFIGRefNoByPcbNo,
} from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextField from "../../MuiComponents/FormTextField";
import { FP_OPR1_Schema } from "../../Schema/finalSchema";
import GetButtons from "../../common/ModalButtons";

const FPOPRONE = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [operationId, setOperationId] = useState(null);
  const lastScannedRef = useRef(null);
  const [successMessage, setSuccessMessage] = useState({});
  const [submitEnabled, setSubmitEnabled] = useState(false);
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );

  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const processId = useSelector((state) => state.productionDetails?.processId);
  const currentOperation = stepperOptions.STEPS[activeStep];
  const [actualQty, setActualQty] = useState(0);
  const [disableField, setDisableField] = useState(null);
  const [checksum, setChecksum] = useState(null);

  const {
    productionSubType,
    productionType: { UnitName },
  } = productionDetails;

  const { MainProcess: processCode } = stepperOptions[currentOperation];

  const formMethods = useForm({
    resolver: yupResolver(FP_OPR1_Schema),
    defaultValues: {
      smfigRefNo: "",
      operationType: stepperOptions[currentOperation].Process,
      pcbType: productionSubType.UnitName,
      operationStatus: "COMPLETED",
      passedQty: 0,
      failedQuanity: 0,
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    getValues,
    setValue,
    trigger,
    reset,
    watch,
    resetField,
    setError,
  } = formMethods;

  const watchSmfigRef = watch("smfigRefNo");
  // const failed = watch("failedQuanity");
  // const passed = watch("passedQty");

  useEffect(() => {
    if (!watchSmfigRef) {
      setSubmitEnabled(false);
      resetField("passedQty");
      resetField("failedQuanity");
      return;
    }

    async function validateSmfRegNo() {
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

          const { valid, qty, passedQty } = resp.data;
          if (valid) {
            if (passedQty == null || passedQty == undefined || passedQty == 0) {
              setValue("passedQty", `${qty}`);
              setActualQty(qty);
              setDisableField(false);
              setSubmitEnabled(true);
            } else {
              const PQty = passedQty.split(":")[1];
              setValue("passedQty", `${PQty}`);
              setActualQty(PQty);
              setDisableField(true);
              setSubmitEnabled(true);
            }

            // trigger("passedQty");
          } else {
            setSubmitEnabled(false);
          }
        } catch (error) {
          setError("smfigRefNo", {
            type: "custom",
            message: error.response.data.ShowMessage.msg,
          });
          resetField("passedQty");
          resetField("failedQuanity");
          setActualQty(0);
          setSubmitEnabled(false);
        }
      } else {
        resetField("passedQty");
        setActualQty(0);
        setSubmitEnabled(false);
      }
    }
    validateSmfRegNo();

    // if (validateSmfRefNo(watchSmfigRef)) {
    //   validateSmfRegNo();
    // } else {
    //   setValue("passedQty", 0);
    //   setActualQty(0);
    // }
  }, [watchSmfigRef]);

  const passedQty = watch("passedQty");
  const failedQty = watchSmfigRef ? Math.abs(passedQty - actualQty) : 0;

  const handleChnageQuanity = (e) => {
    const { value } = e.target;

    if (value <= actualQty) {
      setValue("passedQty", value);
    }

    // if (value > actualQty) {
    //   // setError("passedQty", {
    //   //   message: "Passed quantity Cannot be greater than actual quantity.",
    //   // });
    // } else {
    //   setValue("passedQty", value);
    //   // setError("passedQty", {});
    // }
  };

  useEffect(() => {
    async function getProcessId() {
      const currentOperation = stepperOptions.STEPS[activeStep];
      const processName = stepperOptions[currentOperation].Process;

      try {
        const payload = {
          operationName: processName,
        };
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
    }
    getProcessId();
  }, []);

  useEffect(() => {
    async function getCheckSum() {
      try {
        const res = await axios.get(`${checkSumInfo}?unitType=${UnitName}`);
        if (res.status == 200) {
          setChecksum(res.data.checksum);
        }
      } catch (error) {
        console.log(error);
      }
    }
    trackingRef?.current?.focus();
    getCheckSum();
  }, []);

  const handleOnSubmit = async () => {
    const payload = {
      uniqueItemId: watchSmfigRef.trim(),
      processId: processId,
      prodId: productionDetails.activeProcessDetails,
      operatorId: Number(staffNo),
      operationId: operationId,
      operationStatus: "P",
      osd: `QTY:${String(getValues().passedQty)}`,
      processCode: "FP",
      oprnName: "FP-OPR-1:Flash Programming",
      prevProcessName: "FP-IN",
      curProcessName: "FP-OPR-1:Flash Programming",
      nextProcessName: "FP-OUT",
      config: {
        unitType: UnitName,
        pcbType: productionSubType?.UnitName,
      },
    };
    console.log("Payload -->", payload);

    try {
      const resp = await axios.post(insert_fp_opr1, payload);
      if (resp.data.Status == "OK") {
        lastScannedRef.current = watchSmfigRef.trim();
        setSuccessMessage({ msg: "FP-OPR-1 Completed Sucessfully" });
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
      <div className="flex flex-col items-center justify-between w-full relative mb-10 ml-4">
        <div className="w-[100px] absolute left-0 ">
          <h2 variant="h6" className="text-xl self-start">
            {stepperOptions.STEPS[activeStep]}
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

      <form onSubmit={handleSubmit(handleOnSubmit)} className="flex flex-col">
        <FormLayout cols={3} rows={2} gap={3}>
          <FormProvider {...formMethods}>
            <FormTextField
              name="smfigRefNo"
              label="SMFIG Ref No"
              ref={trackingRef}
            />

            <FormTextField name="pcbType" label="Type" disabled />
            <FormTextField
              name="operationType"
              label="Operation Type"
              disabled
            />

            <FormTextField
              name="operationStatus"
              label="Operation Status"
              disabled
            />

            <FormTextField
              name="passedQty"
              label="Passed Quantity"
              type="number"
              value={passedQty}
              defaultValue={passedQty}
              disabled={!watchSmfigRef || disableField}
              inputProps={{
                step: 1,
                min: 0,
                style: {
                  textAlign: "left",
                },
              }}
              onInput={(event) => {
                if (event.target.value < 0) event.target.value = 0;
                event.target.value = Math.floor(event.target.value);
              }}
              onChange={handleChnageQuanity}
            />

            <FormTextField
              name="failedQuanity"
              label="Failed Quantity"
              value={failedQty}
              defaultValue={failedQty}
              type="number"
              disabled
            />
          </FormProvider>
        </FormLayout>
        <div className="mt-10 flex justify-between">
          <p>
            CHECKSUM : <span className="font-semibold">{checksum}</span>
          </p>
          <p>
            Last Scanned :
            <span className="font-semibold"> {lastScannedRef.current}</span>
          </p>
        </div>
        <div className="flex justify-center items-center mt-6">
          <Button variant="contained" type="submit" disabled={!submitEnabled}>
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
export default FPOPRONE;
