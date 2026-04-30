import { yupResolver } from "@hookform/resolvers/yup";
import { Button, Card } from "@mui/material";
import axios from "axios";
import { Loader } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import useFlcuPort from "../../../hooks/useFlcuPort";
import {
  getOperationDetails,
  insert_ft_opr_3,
  isAllprocessCompleted,
  validPcbNumber,
} from "../../../utils/url";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextField from "../../MuiComponents/FormTextField";
import { FT_OPR3_Schema } from "../../Schema/finalSchema";
import AppModal from "../../common/AppModal";
import GetButtons from "../../common/ModalButtons";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";

const FTOPR3 = ({ stepperOptions, activeStep }) => {
  const trackingRef = useRef();
  const [modalOpen, setModalOpen] = useState(false);
  const [operationId, setOperationId] = useState(null);
  const [successMessage, setSuccessMessage] = useState({});
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const lastScannedRef = useRef(null);
  const [finalOsdData, setFinalOsdData] = useState();

  const { stateCode, sbuId } = useSelector((state) => state.login?.login);
  const staffNo = useSelector((state) => state?.login?.StaffNo);

  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails,
  } = useSelector((state) => state?.productionDetails?.productionDetails);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );
  const processId = useSelector((state) => state.productionDetails?.processId);

  const currentOperation = stepperOptions.STEPS[activeStep];
  const prvOperationType = stepperOptions[currentOperation].PrevProcess;
  const currentOperationType = stepperOptions[currentOperation].Process;
  const nextOperationType = stepperOptions[currentOperation].NextProcess;

  const {
    setPcbNo,
    flcuNumber,
    osdData,
    unitFlcuNo,
    loading,
    error: flcuError,
    unitStatus,
    resetDiagnostics,
    resetSepficDiagnostics,
    unitVersion,
  } = useFlcuPort();

  const formMethods = useForm({
    resolver: yupResolver(FT_OPR3_Schema),
    defaultValues: {
      pcbNo: "",
      flcuNo: "",
      unitNoFromFlcu: "",
      flcuStatus: "",
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    watch,
    trigger,
    setError,
    setValue,
    reset,
    formState: { errors, isValid },
  } = formMethods;

  const { pcbNo, flcuStatus, unitNoFromFlcu } = watch();

  function extractLastSequences(logContent) {
    // Split by the block separator
    const blocks = logContent
      .split("$$")
      .map((b) => b.trim())
      .filter((b) => b.length > 0);

    // Use Map to keep insertion order while overwriting with latest block
    const seqMap = new Map();

    for (const block of blocks) {
      const lines = block
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l.length > 0);

      if (lines.length === 0) continue;

      // Extract SeqNumber from first line
      const firstLine = lines[0];
      const seqMatch = firstLine.match(/^SeqNumber,(\d+)/);
      if (!seqMatch) continue;

      const seqNumber = parseInt(seqMatch[1], 10);

      // Reconstruct the block as an array of parts first
      const reconstructedParts = [];
      reconstructedParts.push(`SeqNumber,${seqNumber},,,`);

      for (const line of lines) {
        if (line.startsWith("SeqNumber,")) continue;

        const parts = line.split(",").map((p) => p.trim());
        const key = parts[0];
        const status = parts[parts.length - 1];
        const values = parts.slice(1, parts.length - 1);

        // Pad to exactly 3 value slots
        const paddedValues = values.concat(["", "", ""]).slice(0, 3);
        const valuesStr = paddedValues.join(",");

        reconstructedParts.push(`${key},${valuesStr},${status}`);
      }

      // *** KEY CHANGE: Join all parts with comma into a single string ***
      const singleString = reconstructedParts.join(",");

      // Override with this latest block for this sequence
      seqMap.set(seqNumber, singleString);
    }

    // Return array of the single strings (preserves insertion order)
    return Array.from(seqMap.values());
  }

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

  // Check pcbno is complete all process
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
      reset();
    }
  }

  // validate pcbno
  useEffect(() => {
    if (!pcbNo) {
      resetDiagnostics();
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
      } else {
        resetSepficDiagnostics();
      }
    }

    validatePcbNo();
  }, [pcbNo]);

  // set flcuNumber
  useEffect(() => {
    if (!flcuNumber) return;
    setValue("flcuNo", flcuNumber);
  }, [flcuNumber]);

  // get osd and formate it
  useEffect(() => {
    const result = extractLastSequences(osdData);
    const prefix = `FlcuNumber,${flcuNumber},,,,UnitVersion,${unitVersion},,,,`;
    const finalOsd = result.map((item) => prefix + item);
    setFinalOsdData(finalOsd);
  }, [osdData]);

  // Set serialNo
  useEffect(() => {
    if (!unitFlcuNo) return;
    setValue("unitNoFromFlcu", unitFlcuNo);
  }, [unitFlcuNo]);

  // Set Status
  useEffect(() => {
    if (!unitStatus) return;
    setValue("flcuStatus", unitStatus);

    async function statusErrorUpdate() {
      await trigger("flcuStatus");
    }
    statusErrorUpdate();
  }, [unitStatus]);

  // Set Error
  useEffect(() => {
    if (!flcuError) return;

    reset();
    resetDiagnostics();
    modal.show({
      header: "FLCU DIAGNOSTICS ERROR",
      msg: flcuError,
      status: "error",
      footer: <GetButtons btnCode={0} />,
    });
  }, [flcuError]);

  const onSubmit = async () => {
    if (!unitStatus) return;

    const payload = {
      uniqueItemId: pcbNo,
      curProcessName: currentOperation,
      inwardInchId: Number(staffNo),
      oprnId: operationId,
      prodId: Number(activeProcessDetails),
      osd: finalOsdData,
      unitStatus: flcuStatus,
      serialNo: unitNoFromFlcu,
    };

    try {
      const resp = await axios.post(insert_ft_opr_3, payload);

      if (resp.data.Status === "OK") {
        lastScannedRef.current = pcbNo;
        setSuccessMessage({
          msg: `${pcbNo} FLCU DIAGNOSTICS Completed Successfully`,
        });
      }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      setPopupMsg({
        message: { header: msgHeader, body: msg, buttonCode: msgType },
      });
      setModalOpen(true);
    } finally {
      reset();
      resetDiagnostics();
    }
  };

  return (
    <Card
      variant="outlined"
      className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780]"
      style={{
        marginTop: "3rem",
        padding: "35px",
        width: "100%",
        position: "relative",
        borderRadius: "8px",
      }}
    >
      <div className="flex flex-row items-center justify-between w-full mb-10 ml-4">
        <h2 className="text-xl">{stepperOptions.STEPS[activeStep]}</h2>

        <h2 className="text-2xl font-bold">FLCU DIAGNOSTICS</h2>

        <Button
          variant="contained"
          color="info"
          onClick={() => setPcbNo(watch("pcbNo"))}
          disabled={
            !pcbNo || errors.pcbNo || loading
              ? true
              : !unitStatus
              ? false
              : true
          }
        >
          {loading ? (
            <>
              <Loader className="animate-spin mr-3" size={16} /> RUNNING
              DIAGNOSTICS..
            </>
          ) : !unitStatus ? (
            "START DIAGNOSTICS"
          ) : (
            "RECEVIED DIAGNOSTICS"
          )}
        </Button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <FormLayout cols={4} rows={3} gap={3}>
          <FormProvider {...formMethods}>
            <FormTextField
              name="pcbNo"
              label="Enter Unit No"
              ref={trackingRef}
              needCapital={true}
            />
            <FormTextField name="flcuNo" label="Flcu Number" disabled />
            <FormTextField
              name="unitNoFromFlcu"
              label="Unit No From Flcu"
              disabled
            />
            <FormTextField name="flcuStatus" label="Status" disabled />
          </FormProvider>
        </FormLayout>

        <div className="flex justify-between items-center w-full mt-5">
          <div></div>
          <div className="flex justify-center ">
            <Button variant="contained" type="submit" disabled={!isValid}>
              Submit
            </Button>
          </div>
          <div className="flex justify-end ">
            <p>
              Last Scanned:
              <span className="font-semibold"> {lastScannedRef.current}</span>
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

export default FTOPR3;
