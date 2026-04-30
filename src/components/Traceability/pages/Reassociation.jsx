import { yupResolver } from "@hookform/resolvers/yup";
import { Box, Button, Card } from "@mui/material";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextField from "../../MuiComponents/FormTextField";
import FormSelect from "../../MuiComponents/FormSelect";
import { REASSOCITION_SCHEMA } from "../../Schema/finalSchema";
import FormTextArea from "../../MuiComponents/FormTextArea";
import axios from "axios";
import {
  reAssociationOperation,
  validatePcbNoForReAssociation,
} from "../../../utils/url";
import { useSelector } from "react-redux";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import getDatabaseServerTime from "../../common/GetServerTimeDataBaseFormate";

const Reassociation = () => {
  const trackingRef = useRef(null);

  const [selectedLabel, setSelectedLabel] = useState("");
  const [oldPcbDetails, setOldPcbDetails] = useState({});

  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState({});
  const [popupMsg, setPopupMsg] = useState({ message: {} });

  const { stateCode, sbuId } = useSelector((state) => state.login?.login);
  const prodYear = useSelector((state) => state?.login?.login?.prodYear);
  const staffNo = useSelector((state) => state?.login?.StaffNo);

  const operationOptions = useMemo(
    () => [
      { label: "TG", value: "TG" },
      { label: "BG", value: "BG" },
      { label: "UADM", value: "UADM" },
      { label: "INTERFACE", value: "INTERFACE" },
      { label: "PM", value: "PM" },
    ],
    [],
  );

  const formMethods = useForm({
    resolver: yupResolver(REASSOCITION_SCHEMA),
    defaultValues: {
      board: "",
      oldNo: "",
      parentNo: "",
      newNo: "",
      remark: "",
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    formState: { errors, isValid },
    control,
    setValue,
    resetField,
    reset,
    trigger,
  } = formMethods;

  const board = useWatch({ control, name: "board" });
  const oldNo = useWatch({ control, name: "oldNo" });
  const newNo = useWatch({ control, name: "newNo" });
  const remark = useWatch({ control, name: "remark" });
  const parentNo = useWatch({ control, name: "parentNo" });

  const oldLabel = useMemo(
    () => `Enter ${selectedLabel ? `Old ${selectedLabel}` : "Board"} No`,
    [selectedLabel],
  );

  const parentLabel = useMemo(
    () => `Parent of ${selectedLabel ? selectedLabel : "Board"} No`,
    [selectedLabel],
  );

  const newLabel = useMemo(
    () => `New ${selectedLabel ? selectedLabel : "Board"} No`,
    [selectedLabel],
  );

  useEffect(() => {
    trackingRef?.current?.focus();
  }, []);

  useEffect(() => {
    if (!board) {
      setSelectedLabel("");
      reset();
      return;
    }
    resetField("oldNo");
    resetField("newNo");
    resetField("remark");
    setSelectedLabel(board);
  }, [board]);

  const validatePcbNo = useCallback(
    async (pcbNo, key, pcbStatus, unit) => {
      try {
        const validpcb = await trigger(pcbStatus);
        if (!validpcb) {
          if (pcbStatus === "oldNo") {
            resetField("parentNo");
            resetField("newNo");
            resetField("remark");
          }
          return;
        }
        const payload = {
          reqno: pcbNo,
          sbuId: Number(sbuId),
          stateCode,
          key,
          prodYear: Number(prodYear),
          selectedUnitType: board == "UADM" ? "LOGIC" : board,
          unitType: pcbStatus === "oldNo" ? "null" : unit,
        };

        const { data } = await axios.post(
          validatePcbNoForReAssociation,
          payload,
        );

        if (data?.Status === "OK") {
          if (pcbStatus === "oldNo") {
            setValue("parentNo", data?.parentId);
            setOldPcbDetails(data);
          }
        } else {
          const { msgHeader, msg, msgType } = data.ShowMessage;
          setPopupMsg({
            message: {
              header: msgHeader,
              body: msg,
              buttonCode: msgType,
            },
          });
          setModalOpen(true);

          if (pcbStatus === "oldNo") {
            resetField("oldNo");
            resetField("parentNo");
            resetField("newNo");
            resetField("remark");
          } else {
            resetField("newNo");
          }
        }
      } catch (error) {
        console.log("Error", error);
      }
    },
    [trigger, resetField, setValue, sbuId, stateCode, prodYear, board],
  );

  useEffect(() => {
    if (!oldNo) {
      resetField("parentNo");
      resetField("newNo");
      resetField("remark");
      return;
    }
    validatePcbNo(oldNo, "old", "oldNo", oldPcbDetails.unitType);
  }, [oldNo, validatePcbNo, resetField]);

  useEffect(() => {
    if (!newNo) return;
    validatePcbNo(newNo, "new", "newNo", oldPcbDetails.unitType);
  }, [newNo, validatePcbNo]);

  const reAssociation = useCallback(async () => {
    const timee = await getDatabaseServerTime();

    const payload = {
      oldPcbNO: oldNo,
      prodDetId: Number(oldPcbDetails?.prodId),
      oldOprId: oldPcbDetails?.oldOperatorId,
      oldCrtDt: oldPcbDetails?.oldCrtDt,
      newPcbNo: newNo,
      newOprId: Number(staffNo),
      newCrtDate: timee,
      remarks: remark,
      oldOsd: oldPcbDetails?.oldOsd,
      key: board,
      operationsVsunitmapId: Number(oldPcbDetails?.operationsVsunitmapId),
      parentPcbNo: parentNo,
    };

    try {
      const res = await axios.post(reAssociationOperation, payload);
      if (res.status === 200) {
        setSuccessMessage({
          msg: "Re Association Completed Successfully",
        });
      }
    } catch (error) {
      console.log(error);
    } finally {
      reset();
      setOldPcbDetails({});
    }
  }, [oldNo, newNo, remark, board, parentNo, oldPcbDetails, staffNo, reset]);

  const formSubmit = useCallback(() => {
    reAssociation();
  }, [reAssociation]);

  return (
    <Card
      variant="outlined"
      className="shadow-[0_0_5px_5px_#367f5780]"
      style={{
        marginTop: "4rem",
        padding: "30px",
        width: "100%",
        position: "relative",
        border: "1px solid #367f5780",
        borderRadius: "8px",
        overflow: "visible",
      }}
    >
      <Box className="text-center font-bold text-2xl">
        REASSOCIATION DETAILS
      </Box>

      <Box>
        <form
          onSubmit={handleSubmit(formSubmit)}
          className="flex flex-col mt-16"
        >
          <FormLayout cols={3} rows={3} gap={3}>
            <FormProvider {...formMethods}>
              <FormSelect
                name="board"
                label="Select Board"
                options={operationOptions}
              />

              <FormTextField
                name="oldNo"
                label={oldLabel}
                needCapital
                disabled={!board}
              />

              <FormTextField
                name="parentNo"
                label={parentLabel}
                needCapital
                disabled
              />

              <FormTextField
                name="newNo"
                label={newLabel}
                needCapital
                disabled={!oldNo || errors?.oldNo}
              />

              <FormTextArea
                name="remark"
                label="Enter Remark"
                itemProps={{
                  gridColumn: "2 / 4",
                  gridRow: "2 / 3",
                }}
                rows={1.2}
                disabled={!newNo || errors?.newNo}
              />
            </FormProvider>
          </FormLayout>

          <div className="flex justify-center items-center mt-6">
            <Button
              variant="contained"
              type="button"
              onClick={() => formSubmit()}
              disabled={!isValid}
            >
              Submit
            </Button>
          </div>
        </form>
      </Box>

      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}

      <AppModal
        message={popupMsg}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </Card>
  );
};

export default Reassociation;
