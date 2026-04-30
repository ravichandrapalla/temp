import { yupResolver } from "@hookform/resolvers/yup";
import { Card, useMediaQuery } from "@mui/material";
import Button from "@mui/material/Button";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import * as yup from "yup";
import {
  getOperationDetails,
  getReworkOptionsApi,
  insert_pcbts_opr_2,
  insert_pcbts_opr_3,
  isAllprocessCompleted,
  validPcbNumber,
} from "../../../utils/url";
import AppModal from "../../common/AppModal";
import FaultObservationTable from "../../common/FaultObservationTable";
import FaultSelectionModal from "../../common/FaultSelectionModel";
import getDatabaseServerTime from "../../common/GetServerTimeDataBaseFormate";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import FormLayout from "../../MuiComponents/FormLayout";
import FormSelect from "../../MuiComponents/FormSelect";
import FormTextArea from "../../MuiComponents/FormTextArea";
import FormTextField from "../../MuiComponents/FormTextField";
import "../utils/Pcb.css";
import GetButtons from "../../common/ModalButtons";

// NEW: Table component

const operationStatusOption = [
  { label: "Pass", value: "P" },
  { label: "Fail", value: "F" },
];

const formSchema = yup.object({
  pcbNo: yup
    .string()
    .required("This field is required")
    .matches(/^([A-Z]{5}[0-9]{5})$/, "Invalid format")
    .test("first-char", "Invalid Unit Code", function (value) {
      if (!value) return false;
      const { options } = this;
      const firstChar = value[0];
      const unitCode = options.context?.productionUnitName.split("-")[1][0];
      return firstChar === unitCode;
    })
    .test("second-and-third-chars", "Invalid State Code", function (value) {
      if (!value) return false;
      const { options } = this;
      const secondAndThirdChars = value.substring(1, 3);
      return secondAndThirdChars === options.context?.stateCode;
    })
    .test("fourth-and-fifth-chars", "Invalid PCB No Series", (value) => {
      if (!value) return false;
      const fourthAndFifthChars = value.substring(3, 5);
      return /^[A-Z]+$/.test(fourthAndFifthChars);
    }),
  pcbType: yup.string().required("This field is required"),
  operationType: yup.string().required("This field is required"),
  operationStatus: yup
    .string()
    .oneOf(["P", "F"])
    .required("Operation Status is required"),
  operation: yup.string().required("This field is required"),
  faultCode: yup
    .array()
    .of(yup.string())
    .test(
      "fault-required-on-fail",
      "At least one fault must be selected",
      function (value) {
        const { operationStatus } = this.parent;

        // Pass → no validation
        if (operationStatus === "P") return true;

        // Fail → at least one fault
        return Array.isArray(value) && value.length > 0;
      },
    ),
});

const VPCBTSOPR3 = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState({});
  const [operationId, setOperationId] = useState(null);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const lastScannedRef = useRef(null);
  const isHd = useMediaQuery("(max-width:1337px)");

  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails,
  } = useSelector((state) => state?.productionDetails?.productionDetails);
  const processId = useSelector((state) => state.productionDetails?.processId);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode,
  );
  const { stateCode, sbuId } = useSelector((state) => state.login?.login);

  const currentOperation = stepperOptions.STEPS[activeStep];
  const prvOperationType = stepperOptions[currentOperation].PrevProcess;
  const currentOperationType = stepperOptions[currentOperation].Process;
  const nextOperationType = stepperOptions[currentOperation].NextProcess;

  const [faultMap, setFaultMap] = useState({});
  const [faultRows, setFaultRows] = useState([]);
  const [openFaultModal, setOpenFaultModal] = useState(false);

  const formMethods = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      pcbNo: "",
      operationType: currentOperationType,
      operatorId: staffNo,
      pcbType: ProductionSubUnitName,
      operationStatus: "P",
      operation: "NA",
      faultCode: [],
    },
    mode: "onChange",
    context: {
      prodId: activeProcessDetails,
      processId,
      sbuId,
      productionUnitName: ProductionUnitName,
      stateCode,
    },
  });

  const {
    handleSubmit,
    formState: { errors, isValid },
    watch,
    getValues,
    setValue,
    setError,
    resetField,
    trigger,
  } = formMethods;

  const pcbNo = watch("pcbNo");
  const { operationStatus } = watch();
  const selectedFaults = watch("faultCode");

  // ---------------- EFFECTS ----------------

  // Get operation ID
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
          payload,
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

  async function checkAllprocessCompleted() {
    try {
      const payload = {
        uniqueItemId: pcbNo,
        prodId: activeProcessDetails,
        prevProcessName: prvOperationType,
        curProcessName: currentOperationType,
        nextProcessName: nextOperationType,
        processCode: activeProcessCode,
        processId: Number(processId),
      };
      const isValid = await trigger("pcbNo");
      if (pcbNo && isValid) {
        await axios.post(isAllprocessCompleted, payload);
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
      resetField("pcbNo");
    }
  }

  // Validate PCB number
  useEffect(() => {
    if (!pcbNo) {
      resetField("operation");
      setValue("operationStatus", "P");
      return;
    }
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
          checkAllprocessCompleted();
        }
      }
    }
    validatePcbNo();
  }, [pcbNo]);

  // Get Fault Codes
  useEffect(() => {
    const getFaultCode = async () => {
      const unitname = ProductionUnitName.split("-")[1];
      try {
        const payload = {
          unitType: unitname,
        };

        // Fetch fault descriptions
        const faultResp = await axios.post(`${getReworkOptionsApi}`, payload);
        const faultMap = Object.fromEntries(
          faultResp?.data?.data?.map((f) => [f.FaultId, f.FaultDescription]),
        );
        setFaultMap(faultMap);
      } catch (error) {
        console.log(error);
      }
    };
    getFaultCode();
  }, []);

  // ---------------- SYNC FAULTS → TABLE ----------------
  useEffect(() => {
    if (operationStatus == "P") {
      return;
    }

    setFaultRows((prev) => {
      const prevMap = Object.fromEntries(prev.map((r) => [r.FC, r]));

      return selectedFaults.map((FC) => ({
        FC: FC,
        desp: faultMap[FC],
        observation: prevMap[FC]?.observation || "",
      }));
    });
  }, [selectedFaults, faultMap, operationStatus]);

  // Reset on Pass
  useEffect(() => {
    if (operationStatus === "P") {
      setFaultRows([]);
      setValue("faultCode", []);
    }
  }, [operationStatus]);

  // Autofocus
  useEffect(() => {
    trackingRef?.current?.focus();
  }, []);

  const isObservationValid =
    operationStatus === "P" ||
    (faultRows.length > 0 &&
      faultRows.every((r) => r.observation && r.observation.trim() !== ""));

  // ---------------- HANDLERS ----------------

  // Handle fault selection → maintain observation

  const handleObservationChange = (FC, value) => {
    setFaultRows((prev) =>
      prev.map((r) => (r.FC === FC ? { ...r, observation: value } : r)),
    );
  };

  const handleDeleteFault = (FC) => {
    const updated = selectedFaults.filter((fid) => fid !== FC);
    setValue("faultCode", updated);
  };

  // ---------------- SUBMIT ----------------
  const onSubmit = async () => {
    const timee = await getDatabaseServerTime();

    const osdFormat = {
      observations: faultRows,
      status: operationStatus,
      oprId: String(staffNo),
      dt: timee,
    };

    const payload = {
      uniqueItemId: pcbNo,
      processId: Number(processId),
      prodId: Number(activeProcessDetails),
      operatorId: Number(staffNo),
      operationId: Number(operationId),
      status: getValues().operationStatus,
      osdObj: osdFormat,
      processCode: activeProcessCode,
      curProcessName: currentOperationType,
      prevProcessName: prvOperationType,
      nextProcessName: nextOperationType,
      pcbType: ProductionSubUnitName,
    };

    try {
      const resp = await axios.post(insert_pcbts_opr_3, payload);
      if (resp.data.Status === "OK") {
        lastScannedRef.current = pcbNo;
        setSuccessMessage({ msg: "PCBTS-OPR-3 Completed Successfully" });
      }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      setPopupMsg({
        message: { header: msgHeader, body: msg, buttonCode: msgType },
      });
      setModalOpen(true);
    } finally {
      resetField("pcbNo");
      resetField("operation");
    }
  };

  // ---------------- UI ----------------
  return (
    <Card
      variant="outlined"
      className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780]"
      style={{
        marginTop: "1rem",
        padding: "35px",
        width: "100%",
        position: "relative",
        borderRadius: "8px",
      }}
    >
      <div className="flex flex-col items-center justify-between w-full relative mb-10 ml-4">
        <div className="absolute left-0 ">
          <h2 variant="h6" className="text-xl self-start">
            {stepperOptions.STEPS[activeStep]}
          </h2>
        </div>
        <div className="text-center flex-1">
          <h2 variant="h5" className="text-2xl font-bold go-left">
            FACILITY OPERATION LOG
          </h2>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
        <FormProvider {...formMethods}>
          <FormLayout cols={3} rows={2} gap={2}>
            <FormTextField
              name="pcbNo"
              label="Enter PCB No"
              ref={trackingRef}
              needCapital={true}
            />
            <FormTextField
              name="operationType"
              label="Operation Type"
              disabled
              InputProps={{
                style: { fontSize: isHd ? "0.8rem" : "0.9rem" },
              }}
            />
            <FormTextArea
              name="operation"
              label="Enter Operation"
              itemProps={{ gridColumn: "3 / 4", gridRow: "1 / 3" }}
              rows={5.5}
              disabled
            />
            <FormTextField name="pcbType" label="Type" disabled />

            <FormSelect
              name="operationStatus"
              label="Operation Status"
              options={operationStatusOption}
              // disabled={!pcbNo || errors?.pcbNo}
            />
          </FormLayout>
        </FormProvider>

        {/* -------- Table for Observations -------- */}
        {operationStatus === "F" && (
          <>
            <div className=" flex justify-end">
              <Button
                variant="contained"
                onClick={() => setOpenFaultModal(true)}
              >
                Add Fault
              </Button>
            </div>

            <FaultObservationTable
              rows={faultRows}
              onObservationChange={handleObservationChange}
              onDelete={handleDeleteFault}
            />

            <FaultSelectionModal
              open={openFaultModal}
              onClose={() => setOpenFaultModal(false)}
              faultMap={faultMap}
              selectedFaults={selectedFaults}
              onSave={(faults) => setValue("faultCode", faults)}
            />
          </>
        )}

        <div className="flex justify-between items-center w-full mt-5">
          <div></div>
          <div className="flex justify-center ">
            <Button
              variant="contained"
              type="submit"
              disabled={
                operationStatus == "P"
                  ? !pcbNo || errors.pcbNo
                  : !isObservationValid
              }
            >
              Submit
            </Button>
          </div>
          <div className="flex justify-end ">
            <p>
              Last Scanned:
              <span className="font-semibold">{lastScannedRef.current}</span>
            </p>
          </div>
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

export default VPCBTSOPR3;
