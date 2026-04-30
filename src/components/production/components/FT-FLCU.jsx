import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "@mui/material";
import axios from "axios";
import { Loader } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import useFlcuPort from "../../../hooks/useFlcuPort";
import {
  insert_ft_opr_2,
  isAllprocessCompleted,
  validPcbNumber,
} from "../../../utils/url";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextField from "../../MuiComponents/FormTextField";
import { FT_OPR3_Schema } from "../../Schema/finalSchema";
import AppModal from "../../common/AppModal";
import GetButtons from "../../common/ModalButtons";

const FTFLCU = ({
  stepperOptions,
  activeStep,
  onClose,
  operationId,
  operationName,
  lotOsd,
  setFlcuSuccess,
}) => {
  const trackingRef = useRef();
  const errorHandledRef = useRef(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [finalOsdData, setFinalOsdData] = useState();

  const { stateCode, sbuId } = useSelector((state) => state.login?.login);
  const staffNo = useSelector((state) => state?.login?.StaffNo);

  const {
    productionType: { UnitName: ProductionUnitName },
    activeProcessDetails,
  } = useSelector((state) => state?.productionDetails?.productionDetails);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );
  const processId = useSelector((state) => state.productionDetails?.processId);

  const currentOperation = stepperOptions.STEPS[activeStep];
  const prvOperationType = stepperOptions[currentOperation].PrevProcess;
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

  // Check pcbno is complete all process
  async function checkAllprocessCompleted() {
    try {
      const payload = {
        uniqueItemId: pcbNo,
        prodId: activeProcessDetails,
        prevProcessName: prvOperationType,
        curProcessName: operationName,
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
    if (!osdData || !flcuNumber) return;
    const result = extractLastSequences(osdData);
    const prefix = `FlcuNumber,${flcuNumber},,,,UnitVersion,${unitVersion},,,,`;

    const flcufinalOsd = result.map((item) => prefix + item);

    const finalOsd = { LD: [lotOsd], FLCU: flcufinalOsd };

    setFinalOsdData(finalOsd);
  }, [osdData, flcuNumber, unitVersion, lotOsd]);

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
    if (!flcuError || errorHandledRef.current) return;

    errorHandledRef.current = true; // ✅ block future triggers

    reset();
    resetDiagnostics();

    modal.show({
      header: "FLCU DIAGNOSTICS ERROR",
      msg: flcuError,
      status: "error",
      footer: <GetButtons btnCode={0} />,
    });

    // allow next error after cleanup
    setTimeout(() => {
      errorHandledRef.current = false;
    }, 0);
  }, [flcuError]);

  const onSubmit = async () => {
    if (!unitStatus) return;

    const payload = {
      uniqueItemId: pcbNo,
      prodId: Number(activeProcessDetails),
      processId: processId,
      inwardInchId: Number(staffNo),
      oprnId: operationId,
      operationStatus: flcuStatus,
      osd: finalOsdData,
      processCode: activeProcessCode,
      prevProcessName: prvOperationType,
      curProcessName: operationName,
      nextProcessName: "FT-OUT",
      serialNo: unitNoFromFlcu,
    };

    try {
      const resp = await axios.post(insert_ft_opr_2, payload);

      if (resp.data.Status === "OK") {
        setFlcuSuccess(true);
        onClose();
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
    <div>
      <div className="overlay">
        <div className="dialog">
          <div className="flex flex-row items-center justify-between w-full mb-10 ml-4 pr-4">
            <h2 className="text-xl">{stepperOptions.STEPS[activeStep]}</h2>

            <h2 className="text-2xl font-bold">FLCU DIAGNOSTICS</h2>

            <div className="gap-4 flex">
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
              <Button
                onClick={onClose}
                variant="contained"
                color="error"
                className="hover:bg-red-800"
              >
                Close Model
              </Button>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-2">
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

            <div className="flex justify-center w-full mt-5">
              <Button variant="contained" type="submit" disabled={!isValid}>
                Submit
              </Button>
            </div>
          </form>

          <AppModal
            message={popupMsg}
            open={modalOpen}
            onClose={() => setModalOpen(false)}
          />
        </div>
      </div>
    </div>
  );
};

export default FTFLCU;
