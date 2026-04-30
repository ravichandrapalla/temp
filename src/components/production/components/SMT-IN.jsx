import { yupResolver } from "@hookform/resolvers/yup";
import { Button, Grid, useMediaQuery } from "@mui/material";
import Card from "@mui/material/Card";
import TextField from "@mui/material/TextField";
import { styled } from "@mui/system";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { getMenuOptions } from "../../../globals";
import {
  getpaletteCount,
  postInwardOperation,
  validPcbNumber,
} from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { SMT_IN_Schema } from "../../Schema/finalSchema";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextField from "../../MuiComponents/FormTextField";
import FormCheckbox from "../../MuiComponents/FormCheckbox";

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr 1fr",
  columnGap: "25px",
  rowGap: "35px",
});

const SMTIN = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const [successMessage, setSuccessMessage] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const lastScannedRef = useRef(null);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const currUserRoles = useSelector((state) => state?.login?.user?.Roles);

  const isHd = useMediaQuery("(max-width:1337px)");
  const stateCode = useSelector((state) => state?.login?.login?.stateCode);
  const processId = useSelector((state) => state.productionDetails?.processId);
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );
  const staffNo = useSelector((state) => state.login.StaffNo);
  const { productionType, unitType } = useSelector(
    (state) => state?.productionDetails?.productionDetails
  );

  const productionSubType = useSelector(
    (state) =>
      state?.productionDetails?.productionDetails?.productionSubType?.UnitName
  );

  const selectUnit = useSelector(
    (state) =>
      state?.productionDetails?.productionDetails?.productionType.UnitName
  );

  const currentOperation = stepperOptions.STEPS[activeStep];
  const {
    Process: currProcessName,
    PrevProcess: prevProcessName,
    NextProcess: nextProcessName,
    MainProcess: processCode,
  } = stepperOptions[currentOperation];

  const shouldHideGrid =
    (selectUnit === "UNIT-CU" &&
      (productionSubType === "PCB-CU-LOGIC" ||
        productionSubType === "PCB-CU-INTERFACE")) ||
    (selectUnit === "UNIT-BU" &&
      (productionSubType === "PCB-BU-LOGIC" ||
        productionSubType === "PCB-BU-INTERFACE")) ||
    (selectUnit === "UNIT-VVPAT" &&
      (productionSubType === "PCB-VVPAT-LOGIC" ||
        productionSubType === "PCB-VVPAT-INTERFACE"));
  const formMethods = useForm({
    resolver: yupResolver(SMT_IN_Schema),
    defaultValues: {
      pcbNo: "",
      singleBoard: false,
      qty: "",
      facilityName: stepperOptions.STEPS[activeStep],
      pcbType: productionSubType,
      inchargeId: staffNo,
      inwardReason: "PASS",
      inwardRemarks: "NA",
    },
    mode: "onChange",
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
    watch,
    reset,
    setError,
    setValue,
    trigger,
    resetField,
  } = formMethods;

  const currPcbNo = watch("pcbNo");

  const onSubmit = async (formData) => {
    // const {
    //   pcbNo,
    //   singleBoard,
    //   qty,
    //   facilityName,
    //   pcbType,
    //   inchargeId,
    //   inwardReason,
    //   inwardRemarks,
    // } = formData;
    const {
      pcbNo,
      singleBoard,
      qty,
      facilityName,
      pcbType,
      inchargeId,
      inwardReason,
      inwardRemarks,
    } = watch();

    const processes = Object.keys(
      getMenuOptions(productionType.UnitName, productionSubType, currUserRoles)
    );
    console.log("passing -->", productionType.UnitName, productionSubType);
    const isSingleProcess = processes.length === 1 && processes.includes("SMT");

    console.warn(
      "process->",
      processes,
      processes.length,
      processes.includes("SMT")
    );

    const payload = {
      uniqueItemId: pcbNo,
      processId: processId,
      prodId: productionDetails.activeProcessDetails,
      sbuId,
      inwardInchId: Number(staffNo),
      inwardStatus: "P",
      inwardRemarks: inwardRemarks,
      processCode: processCode,
      curProcessName: currProcessName,
      prevProcessName: prevProcessName,
      nextProcessName,
      isSingleBoard: shouldHideGrid ? singleBoard : true,
      isSingleProcess,
      config: {
        unitType: productionType?.UnitName?.split("-")[1],
        pcbType: productionSubType?.split("-")[2],
        stateCode: stateCode,
        unitPcbType: productionSubType?.includes("-")
          ? productionSubType?.split("-")[1].charAt(0)
          : productionSubType?.charAt(0),
      },
    };
    try {
      const resp = await axios.post(postInwardOperation, payload);
      if (resp.data.Status === "OK") {
        lastScannedRef.current = watch("pcbNo");
        setSuccessMessage({ msg: "Submitted Successfully" });
      }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      console.log("ee--->", msgHeader, msg, msgType);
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
      // resetField("singleBoard");
    }
  };
  const pcbNo = watch("pcbNo");
  // const validation = useCallback(() => {
  //   if (!currPcbNo) return;
  //   async function validatePcbNo() {
  //     if (currPcbNo) {
  //       const resp = await axios.get(
  //         `${validPcbNumber}?reqno=${currPcbNo}&prodId=${productionDetails.activeProcessDetails}&stateCode=${stateCode}&unitType=${unitType}`
  //       );

  //       if (!resp.data.valid) {
  //         setError("pcbNo", { type: "custom", message: resp.data.message });
  //       }
  //     }
  //   }

  //   validatePcbNo();
  // }, []);

  useEffect(() => {
    async function getPaletteCount() {
      try {
        const payload = {
          unitType: productionType?.UnitName?.split("-")[1],
          pcbType: productionSubType?.split("-")[2],
          processCode: processCode,
          single: shouldHideGrid ? watch("singleBoard") : true,
        };
        const { data } = await axios.post(getpaletteCount, payload);
        // const { data } = await axios.get(
        //   `${getpaletteCount}?unitType=${
        //     productionType?.UnitName?.split("-")[1]
        //   }&pcbType=${
        //     productionSubType?.split("-")[2]
        //   }&processCode=${processCode}&single=${
        //     shouldHideGrid ? watch("singleBoard") : true
        //   }`
        // );

        setValue("qty", data?.data?.paletteCount);
      } catch (error) {
        console.log(error);
      }
    }
    getPaletteCount();
  }, [watch("singleBoard")]);

  useEffect(() => {
    if (!pcbNo) return;
    async function validatePcbNo() {
      const isValid = await trigger("pcbNo");
      if (pcbNo && isValid) {
        const unit = selectUnit.split("-")[1].charAt(0);

        const payload = {
          reqno: pcbNo,
          prodId: productionDetails.activeProcessDetails,
          stateCode,
          unitType: unit,
          sbuId,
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

  // useEffect(() => {
  //   console.log("error -> ", errors);
  // }, [errors]);

  useEffect(() => {
    trackingRef?.current?.focus();
  }, []);

  return (
    <Card
      variant="outlined"
      className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780] w-full"
      style={{
        // marginTop: "1rem",
        padding: "20px",
        width: "100%",
        position: "relative",
        borderRadius: "8px",
        overflow: "visible",
      }}
    >
      <div className="flex flex-col items-center justify-between w-full relative mb-5 ml-4">
        <div className="w-[100px] absolute left-0 ">
          <h2 variant="h6" className="text-xl self-start">
            {stepperOptions.STEPS[activeStep]}
          </h2>
        </div>
        <div className="text-center flex-1 mb-2">
          <div>
            <h2 variant="h5" className="text-2xl font-bold go-left">
              FACILITY INWARD LOG
            </h2>
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
        <FormLayout cols={4} rows={2} gap={1}>
          <FormProvider {...formMethods}>
            {shouldHideGrid && (
              <FormCheckbox name="singleBoard" label="Single Board" />
            )}

            <FormTextField
              name="pcbNo"
              label="Enter PCB No"
              ref={trackingRef}
              needCapital={true}
            />

            <FormTextField
              type="number"
              name="qty"
              label="Inward Quantity"
              disabled
            />

            <FormTextField name="facilityName" label="Facility Name" disabled />

            <FormTextField name="pcbType" label="Type" disabled />

            <FormTextField name="inchargeId" label="Operator ID" disabled />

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
            <span className="font-semibold"> {lastScannedRef?.current}</span>
          </p>
        </div>

        <div className="w-full flex justify-center mt-4">
          <Button
            className="px-4 py-1"
            type="button"
            onClick={handleSubmit(onSubmit)}
            variant="contained"
            disabled={!pcbNo || errors?.pcbNo}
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

export default SMTIN;
