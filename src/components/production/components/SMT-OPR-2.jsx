import { yupResolver } from "@hookform/resolvers/yup";
import { Button, useMediaQuery } from "@mui/material";
import Card from "@mui/material/Card";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import {
  getOperationDetails,
  postOperationTwo,
  validPcbNumber,
} from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { SMT_OPR2_Schema } from "../../Schema/finalSchema";
import FormLayout from "../../MuiComponents/FormLayout";
import FormSelect from "../../MuiComponents/FormSelect";
import FormTextArea from "../../MuiComponents/FormTextArea";
import FormTextField from "../../MuiComponents/FormTextField";
import GetButtons from "../../common/ModalButtons";

const statusOptions = [
  { label: "Pass", value: "P" },
  { label: "Fail", value: "F" },
];

const pcbOptions = [
  { label: "Top", value: "T" },
  { label: "Bottom", value: "B" },
];

const SMTOPRTWO = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [successMessage, setSuccessMessage] = useState({});
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode,
  );
  const [operationId, setOperationId] = useState(null);
  const lastScannedRef = useRef(null);
  const stateCode = useSelector((state) => state.login?.login?.stateCode);
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails,
  );

  const selectUnit = useSelector(
    (state) =>
      state?.productionDetails?.productionDetails?.productionType.UnitName,
  );
  const { productionSubType, productionType } = productionDetails;
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const processId = useSelector((state) => state.productionDetails?.processId);
  const currentOperation = stepperOptions.STEPS[activeStep];
  const isHd = useMediaQuery("(max-width:1337px)");

  const getDefaultValue = () => {
    if (
      productionType?.UnitName.includes("BU") &&
      productionSubType?.UnitName.includes("LOGIC")
    ) {
      return "T";
    } else if (productionSubType?.UnitName.includes("LOGIC")) {
      return "";
    } else {
      return "T";
    }
  };
  const formMethods = useForm({
    resolver: yupResolver(SMT_OPR2_Schema),
    defaultValues: {
      pcbNo: "",
      pcbSide: getDefaultValue(),
      operationType: stepperOptions[currentOperation].Process,
      pcbType: productionSubType.UnitName,
      operationStatus: "P",
      operation: "NA",
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    formState: { isValid },
    watch,
    setError,
    reset,
    trigger,
    resetField,
  } = formMethods;

  const { pcbNo, pcbSide, operationStatus, operation } = watch();

  const applicableOperationType =
    pcbSide === "T"
      ? "SMT-OPR-2:SMT AOI-TOP"
      : pcbSide === "B"
        ? "SMT-OPR-2:SMT AOI-BOTTOM"
        : "";

  useEffect(() => {
    if (!pcbSide || !pcbNo) return;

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
          if (operationStatus === "P") postData();
        }
      }
    }

    validatePcbNo();
  }, [pcbSide, pcbNo]);

  const postData = async () => {
    const currentOperation = stepperOptions.STEPS[activeStep];
    const { PrevProcess: prevProcessName, NextProcess: nextProcessName } =
      stepperOptions[currentOperation];

    const payload = {
      uniqueItemId: pcbNo,
      processId: processId,
      prodId: productionDetails.activeProcessDetails,
      sbuId,
      operationId: operationId,
      operatorId: Number(staffNo),
      operationStatus: operationStatus,
      osd: operation,
      processCode: activeProcessCode,
      // prevProcessName: prevProcessName,
      prevProcessName:
        pcbSide === "T"
          ? "SMT-OPR-1:SMT ASSEMBLY-TOP"
          : "SMT-OPR-1:SMT ASSEMBLY-BOTTOM",
      curProcessName: applicableOperationType,
      nextProcessName: nextProcessName,
      pcbSide: pcbSide,
      config: {
        pcbType: productionSubType?.UnitName,
        unitType: productionType.UnitName,
        stateCode: stateCode,
        unitPcbType: productionSubType?.UnitName.includes("-")
          ? productionSubType?.UnitName.split("-")[1].charAt(0)
          : productionSubType?.UnitName.charAt(0),
      },
    };
    try {
      const resp = await axios.post(postOperationTwo, payload);
      if (resp.data.Status == "OK") {
        lastScannedRef.current = pcbNo;
        setSuccessMessage({ msg: "SMT-OPR-2 Sucessfully completed" });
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
      reset({
        pcbSide: watch("pcbSide"),
        pcbNo: "",
        operationType: stepperOptions[currentOperation].Process,
        pcbType: productionSubType.UnitName,
        operationStatus: "P",
        operation: "NA",
      });
      // // setValue("pcbNo");
      // resetField("pcbNo");
      // resetField("operationStatus");
      // resetField("operation");
      // // setValue("operationStatus", "");
    }
  };

  useEffect(() => {
    if (!pcbSide) return;
    async function getProcessId() {
      const params = {
        operationName: applicableOperationType,
      };
      try {
        const respOperationDetails = await axios.post(
          getOperationDetails,
          params,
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
  }, [pcbSide]);

  useEffect(() => {
    resetField("pcbNo");
  }, [operationStatus]);
  // const handleOnSubmit = (data) => {
  //   postData();
  // };
  // const pcbSideDefaultFill = productionSubType?.UnitName.includes("LOGIC")
  //   ? ""
  //   : "T";
  // useEffect(() => {
  //   if (pcbSideDefaultFill) {
  //     setValue("pcbSide", "T");
  //   } else {
  //     setValue("pcbSide", "");
  //   }
  // }, [pcbSideDefaultFill]);

  useEffect(() => {
    trackingRef?.current?.focus();
  }, [pcbSide]);

  return (
    <Card
      variant="outlined"
      className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780] w-full"
      style={{
        // marginTop: "4rem",
        padding: "20px",
        width: "100%",
        position: "relative",
        border: "1px solid #367f5780",
        borderRadius: "8px",
        overflow: "visible",
      }}
    >
      <div className="flex flex-col items-center justify-between w-full relative mb-5 ml-4">
        <div className="w-[200px] absolute left-0 ">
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

      <form onSubmit={handleSubmit(postData)} className="flex flex-col">
        <FormLayout cols={3} rows={2} gap={1}>
          <FormProvider {...formMethods}>
            <FormSelect
              name="pcbSide"
              label="Select Pcb Side"
              options={pcbOptions}
              value={watch("pcbSide")}
              disabled={
                !productionSubType?.UnitName.includes("LOGIC") ||
                (productionSubType?.UnitName.includes("LOGIC") &&
                  productionType?.UnitName?.includes("BU"))
              }
            />

            <FormTextField
              name="operationType"
              label="Operation Type"
              disabled
              value={applicableOperationType}
              InputProps={{
                style: {
                  fontSize: isHd ? "0.8rem" : "1rem",
                },
              }}
            />

            <FormTextField
              name="pcbNo"
              label="Enter PCB No"
              ref={trackingRef}
              needCapital={true}
              disabled={!pcbSide}
            />

            <FormSelect
              name="operationStatus"
              label="Operation Status"
              options={statusOptions}
              disabled={!pcbSide}
              value={watch("operationStatus")}
            />

            <FormTextField name="pcbType" label="Type" disabled />

            <FormTextArea
              name="operation"
              label="Operation"
              itemProps={{ gridColumn: "3 / 4", gridRow: "1 / 3" }}
              rows={5.5}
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
export default SMTOPRTWO;
