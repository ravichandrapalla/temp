import {
  Box,
  Button,
  Card,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import { Pencil, Save, Trash2 } from "lucide-react";

import { yupResolver } from "@hookform/resolvers/yup";
import { Grid, styled, useMediaQuery } from "@mui/system";
import axios from "axios";
import { Loader } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import * as yup from "yup";
import { setActiveProdDetails } from "../../redux/reducers/Production_Details_Reducer";
import {
  getAllLots,
  getProductionDetails,
  get_pcb_names,
  get_unit_names,
  insertOrUpdateLot,
  validPcbNumber,
} from "../../utils/url";
import AppModal from "../common/AppModal";
import MuiCustomSuccessModal from "../common/MuiCustomSuccessModal";
import GetButtons from "../common/ModalButtons";

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr 1fr 1fr",
  columnGap: "25px",
});

const facilityOption = [
  { label: "BEL", value: "B" },
  { label: "STQC", value: "S" },
];

const formSchema = yup.object({
  sbu: yup.string().required("This field is required"),
  model: yup.string().required("This field is required"),
  productionYear: yup.string().required("This field is required"),
  state: yup.string().required("This field is required"),
  testingFacility: yup.string().required("This field is required"),
  unitType: yup.string().required("This field is required"),
  pcbType: yup.string().required("This field is required"),
});

const LotSampleDetails = () => {
  const isHd = useMediaQuery("(max-width:1337px)");
  const [unitoption, setUnitoption] = useState([]);
  const [pcboption, setPcboption] = useState([]);
  const [formloading, setFormLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [successMessage, setSuccessMessage] = useState({});
  const [visibleForm, setVisibleForm] = useState(false);

  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const selectedModelId = useSelector((state) => state.login?.login?.modelId);
  const stateCode = useSelector((state) => state.login?.login?.stateCode);
  const sbuId = useSelector((state) => state.login?.login?.sbuId);
  const sbuName = useSelector((state) => state.login?.login?.sbuName);
  const prodYear = useSelector((state) => state.login?.login?.prodYear);
  const ModelId = useSelector(
    (state) => state.login?.login?.modelName?.ModelId
  );
  const ModelName = useSelector(
    (state) => state.login?.login?.modelName?.ModelName
  );

  const { activeProcessDetails } = useSelector(
    (state) => state?.productionDetails?.productionDetails
  );

  const [lots, setLots] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const dispatch = useDispatch();
  const stateId = useSelector((state) => state?.login?.login?.stateId);

  const {
    register,
    watch,
    resetField,
    setValue,
    reset,
    formState: { errors, isValid },
    handleSubmit,
  } = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      sbu: sbuName,
      model: ModelName,
      productionYear: prodYear,
      state: stateCode,
      testingFacility: "B",
      unitType: "",
      pcbType: "",
    },
  });

  const { testingFacility, unitType, pcbType } = watch();

  // to get all unit Options
  useEffect(() => {
    async function getUnitType() {
      try {
        const { data } = await axios.get(get_unit_names);
        if (data.data) {
          if (data.data) {
            const result = data.data.filter(
              (val) =>
                val.UnitName && val.UnitName.toLowerCase().includes("unit")
            );
            setUnitoption(result);
          }
        }
      } catch (error) {
        console.log("Error while fetching UnitType :", error);
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      }
    }
    getUnitType();
  }, []);

  useEffect(() => {
    resetField("unitType");
  }, [testingFacility]);

  // to get all pcb Type options
  useEffect(() => {
    resetField("pcbType");
    if (!unitType) return;
    const unitId = unitoption.find((val) => val.UnitName === unitType)?.UnitId;
    const payload = {
      unitId: unitId,
      unitName: unitType,
    };

    async function getPcbType() {
      try {
        const { data } = await axios.post(get_pcb_names, payload);

        if (data.Status == "OK") {
          const result = data.data.filter(
            (val) =>
              (val.UnitName && val.UnitName.toLowerCase().includes("unit")) ||
              val.UnitName.toLowerCase().includes("logic") ||
              val.UnitName.toLowerCase().includes("interface")
          );
          setPcboption(result);
        }
      } catch (error) {
        console.log("Error while fetching pcbType :", error);
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      }
    }
    getPcbType();
  }, [unitType]);

  // to get ids which we selected
  useEffect(() => {
    setLots([]);
    setVisibleForm(false);
    setFieldErrors({});
    setEditingIndex(null);
    if (!pcbType) return;
    const selectedPcbOption = pcboption.find(
      (unit) => unit.UnitName === pcbType
    );
    const unitId = selectedPcbOption?.UnitId;
    async function getProdId() {
      try {
        const payload = {
          unitModelMasterId: selectedModelId,
          unitMasterId: unitId,
          stateId: stateId,
          sbuId,
          prodYear,
        };
        const prodResp = await axios.post(getProductionDetails, payload);

        const prodId = prodResp.data.data[0].id;
        dispatch(setActiveProdDetails({ prodId: prodId }));
      } catch (error) {
        console.log("Error while fetching getProdId :", error);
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
      }
    }
    getProdId();
  }, [pcbType]);

  // submit form for card 1
  const handleSubmitForm = async (data) => {
    setFormLoading(true);
    const selectedPcbOption = pcboption.find(
      (unit) => unit.UnitName === pcbType
    );
    const unitId = selectedPcbOption?.UnitId;
    const payload = {
      prodId: Number(activeProcessDetails),
      unitId: Number(unitId),
      SbuId: Number(sbuId),
      modelId: Number(ModelId),
      testingFacility: watch("testingFacility"),
    };

    // console.log("form payload :", payload);

    async function getLotDetails() {
      try {
        const { data } = await axios.post(getAllLots, payload);
        if (data.Status === "OK") {
          setLots(data.data);
          setVisibleForm(true);
        }
      } catch (error) {
        if (error?.response?.data?.Status == "NOT_FOUND") {
          setVisibleForm(true);
        } else {
          setVisibleForm(false);
          setLots([]);
        }
      }
    }

    getLotDetails();

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
    } catch (error) {
      console.log(error);
    } finally {
      setFormLoading(false);
      // reset();
    }
  };

  // pcb backend validation
  const validatePcbNo = async (pcbNo) => {
    if (pcbNo) {
      const unit = unitType.split("-")[1].charAt(0);
      const payload = {
        reqno: pcbNo,
        prodId: activeProcessDetails,
        stateCode: stateCode,
        unitType: unit,
        sbuId: sbuId,
      };
      const resp = await axios.post(validPcbNumber, payload);
      if (!resp.data.valid) {
        return `${resp?.data?.message}`;
      } else {
        return null;
      }
    }
  };

  // genrate lot number automatically
  const buildNextLotNumber = () => {
    if (lots.length === 0) return "LOT1";
    const last = lots[lots.length - 1];
    const num = parseInt(String(last.LotNumber).replace("LOT", ""), 10) + 1;
    return `LOT${num}`;
  };

  // to auto fill start and end automatically
  const autoFillRangeFromPrevious = (previousEndValue, sizeValue, prefix) => {
    if (!sizeValue || !prefix) return { start: "", end: "" };
    let prevNumber = 0;
    if (previousEndValue) {
      const m = previousEndValue.match(/(\d+)$/);
      prevNumber = m ? parseInt(m[1], 10) : 0;
    }
    const startNumber = prevNumber + 1;
    const endNumber = startNumber + sizeValue - 1;
    return {
      start: `${prefix}${String(startNumber).padStart(5, "0")}`,
      end: `${prefix}${String(endNumber).padStart(5, "0")}`,
    };
  };

  // validate range is already there or not
  const checkRangeAndOverlapForRow = (rowIndex, lotArray) => {
    const row = lotArray[rowIndex];
    const startVal = row.StartFrom || "";
    const endVal = row.EndTo || "";
    const lotSize = parseInt(row.LotSize, 10) || 0;
    const errorsCopy = { ...fieldErrors };

    // Clear previous errors
    errorsCopy[rowIndex] = { start: null, end: null };

    if (!startVal || !endVal) {
      setFieldErrors(errorsCopy);
      return;
    }

    const startMatch = startVal.match(/^([A-Z]{5})(\d{5})$/);
    const endMatch = endVal.match(/^([A-Z]{5})(\d{5})$/);

    if (!startMatch || !endMatch) {
      // invalid format already handled in handleFieldChange
      setFieldErrors(errorsCopy);
      return;
    }

    const startPrefix = startMatch[1];
    const endPrefix = endMatch[1];
    const startNum = parseInt(startMatch[2], 10);
    const endNum = parseInt(endMatch[2], 10);

    // 1. Within same row: prefix must match
    if (startPrefix !== endPrefix) {
      errorsCopy[rowIndex].end =
        "Start and End prefix must be same in the same row";
      setFieldErrors(errorsCopy);
      return;
    }

    // 2. End number must be >= start
    if (endNum < startNum) {
      errorsCopy[rowIndex].end = "End number must be greater than Start number";
      setFieldErrors(errorsCopy);
      return;
    }

    // 3. End number should not exceed lot size
    if (lotSize && endNum - startNum + 1 > lotSize) {
      errorsCopy[rowIndex].end = `Range exceeds Lot Size of ${lotSize}`;
      setFieldErrors(errorsCopy);
      return;
    }

    // 4. Overlap check with other rows (only if same prefix)
    for (let i = 0; i < lotArray.length; i++) {
      if (i === rowIndex) continue;
      const otherRow = lotArray[i];
      const oStart = otherRow.StartFrom || "";
      const oEnd = otherRow.EndTo || "";
      const oMatchStart = oStart.match(/^([A-Z]{5})(\d{5})$/);
      const oMatchEnd = oEnd.match(/^([A-Z]{5})(\d{5})$/);
      if (!oMatchStart || !oMatchEnd) continue;

      const oPrefix = oMatchStart[1];
      const oStartNum = parseInt(oMatchStart[2], 10);
      const oEndNum = parseInt(oMatchEnd[2], 10);

      if (startPrefix !== oPrefix) continue; // different prefix, ignore

      // Check overlap
      if (startNum <= oEndNum && endNum >= oStartNum) {
        // Determine which cell gets error
        if (endNum <= oEndNum && startNum >= oStartNum) {
          errorsCopy[rowIndex].start = `Overlaps with ${otherRow.LotNumber}`;
        } else {
          errorsCopy[rowIndex].end = `Overlaps with ${otherRow.LotNumber}`;
        }
        break;
      }
    }

    setFieldErrors(errorsCopy);
  };

  const handleFieldChange = async (rowIndex, fieldName, rawValue) => {
    const updatedLots = [...lots];
    const workingRow = { ...(updatedLots[rowIndex] || {}) };
    let value = rawValue || "";

    const pcbPattern = /^[A-Z]{5}[0-9]{5}$/; // common pattern: 5 letters + 5 digits

    if (fieldName === "LotSize") {
      // allow empty for typing
      if (value === "") {
        workingRow.LotSize = "";
        updatedLots[rowIndex] = workingRow;
        setLots(updatedLots);
        setFieldErrors((prev) => ({
          ...prev,
          [rowIndex]: {
            ...(prev[rowIndex] || {}),
            lotSize: "Lot Size is Required",
          },
        }));
        return;
      }

      const numValue = parseInt(value, 10);

      // Validate if LotSize is less than 1000
      if (isNaN(numValue) || numValue < 1) {
        workingRow.LotSize = value; // keep typed value
        updatedLots[rowIndex] = workingRow;
        setLots(updatedLots);
        setFieldErrors((prev) => ({
          ...prev,
          [rowIndex]: {
            ...(prev[rowIndex] || {}),
            lotSize: "Lot size must be at least 1",
          },
        }));
        return; // stop further auto-fill or calculations
      }

      // if (isNaN(numValue) || numValue > 1000) {
      //   workingRow.LotSize = value; // keep typed value
      //   updatedLots[rowIndex] = workingRow;
      //   setLots(updatedLots);
      //   setFieldErrors((prev) => ({
      //     ...prev,
      //     [rowIndex]: {
      //       ...(prev[rowIndex] || {}),
      //       lotSize: "Lot size must be at less then 1000",
      //     },
      //   }));
      //   return; // stop further auto-fill or calculations
      // }

      // If valid
      workingRow.LotSize = numValue;
      if (!workingRow.isNew) {
        workingRow.isEdited = true;
      }
      updatedLots[rowIndex] = workingRow;
      setLots(updatedLots);

      // Clear any previous lotSize error
      setFieldErrors((prev) => ({
        ...prev,
        [rowIndex]: { ...(prev[rowIndex] || {}), lotSize: null },
      }));

      // Only calculate StartFrom/EndTo if StartFrom is empty
      if (!workingRow.StartFrom) {
        const lastRow = lots[rowIndex - 1] || {};
        const previousEnd = lastRow.EndTo || "";
        const prefix = previousEnd ? previousEnd.slice(0, 5) : ""; // default prefix if none

        const autoFilled = autoFillRangeFromPrevious(
          previousEnd,
          numValue,
          prefix
        );
        workingRow.StartFrom = autoFilled.start;
        workingRow.EndTo = autoFilled.end;
        updatedLots[rowIndex] = workingRow;
        setLots(updatedLots);
      } else if (pcbPattern.test(workingRow.StartFrom)) {
        // If StartFrom exists, just recalc EndTo
        const startNum = parseInt(workingRow.StartFrom.slice(5), 10) || 0;
        const endNum = startNum + numValue - 1;
        const prefix = workingRow.StartFrom.slice(0, 5);

        if (endNum > 99999) {
          modal.show({
            header: "Error",
            msg: "End Number Reached Max length, End Value should be less then < 99,999",
            status: "error",
            footer: <GetButtons btnCode={0} />,
          });
          workingRow.LotSize = 0;
        }
        workingRow.EndTo = `${prefix}${String(endNum).padStart(5, "0")}`;
        updatedLots[rowIndex] = workingRow;
        setLots(updatedLots);
      }

      // check overlap & validation
      checkRangeAndOverlapForRow(rowIndex, updatedLots);
      return;
    }

    if (fieldName === "StartFrom" || fieldName === "EndTo") {
      value = value.toUpperCase();
      workingRow[fieldName] = value;
      if (!workingRow.isNew) {
        workingRow.isEdited = true;
      }
      updatedLots[rowIndex] = workingRow;
      setLots(updatedLots);

      // validate length < 10
      if (value.length < 10) {
        setFieldErrors((prev) => ({
          ...prev,
          [rowIndex]: {
            ...(prev[rowIndex] || {}),
            [fieldName === "StartFrom" ? "start" : "end"]:
              "Invalid format: must be 5 letters + 5 digits",
          },
        }));
        return;
      }

      // validate pattern
      if (!pcbPattern.test(value)) {
        setFieldErrors((prev) => ({
          ...prev,
          [rowIndex]: {
            ...(prev[rowIndex] || {}),
            [fieldName === "StartFrom" ? "start" : "end"]:
              "Invalid PCB No: first 5 letters A-Z, last 5 digits 0-9",
          },
        }));
        return;
      }

      // clear error if pattern ok
      setFieldErrors((prev) => ({
        ...prev,
        [rowIndex]: {
          ...(prev[rowIndex] || {}),
          [fieldName === "StartFrom" ? "start" : "end"]: null,
        },
      }));

      // recalc EndTo if StartFrom changed and LotSize exists
      if (fieldName === "StartFrom" && workingRow.LotSize) {
        const startNum = parseInt(value.slice(5), 10) || 0;
        const endNum = startNum + parseInt(workingRow.LotSize, 10) - 1;

        if (endNum > 99999) {
          modal.show({
            header: "Error",
            msg: "End Number Reached Max length, End Value should be less then < 99,999",
            status: "error",
            footer: <GetButtons btnCode={0} />,
          });
          workingRow.LotSize = 0;
        }
        const prefix = value.slice(0, 5);
        workingRow.EndTo = `${prefix}${String(endNum).padStart(5, "0")}`;
        updatedLots[rowIndex] = workingRow;
        setLots(updatedLots);
      }

      // async PCB validation
      const validateResult = await validatePcbNo(value);
      if (validateResult) {
        setFieldErrors((prev) => ({
          ...prev,
          [rowIndex]: {
            ...(prev[rowIndex] || {}),
            [fieldName === "StartFrom" ? "start" : "end"]: validateResult,
          },
        }));
        return;
      }

      checkRangeAndOverlapForRow(rowIndex, updatedLots);
      return;
    }

    if (fieldName === "Stage") {
      workingRow.Stage = value;
      updatedLots[rowIndex] = workingRow;
      setLots(updatedLots);
      return;
    }
  };

  const handleAddRow = () => {
    const cleaned = lots.filter((r) => !(r.isNew && !r.LotSize));
    const newRow = {
      LotNumber: buildNextLotNumber(),
      LotSize: "",
      StartFrom: "",
      EndTo: "",
      Stage: "STABILISED",
      Status: "P",
      isNew: true,
    };
    setLots([...cleaned, newRow]);
    setEditingIndex(cleaned.length);
  };

  const handleEditRow = (index) => {
    const cleaned = lots.filter((r) => !(r.isNew && !r.LotSize));
    setLots(cleaned);
    setEditingIndex(index);
  };

  const handleRemoveNewRow = (index) => {
    const updated = [...lots];
    if (updated[index]?.isNew) {
      updated.splice(index, 1);
      setLots(updated);
      setEditingIndex(null);
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[index];
        return copy;
      });
    }
  };

  const handleSaveRow = async (index) => {
    const errors = fieldErrors[index] || {};
    if (errors.lotSize || errors.start || errors.end) {
      setSuccessMessage({ msg: "Fix validation errors before saving." });
      return;
    }

    const updated = [...lots];
    const row = updated[index];

    const payload = {
      Edit: !row.isNew,
      isNew: !!row.isNew,
      LotNumber: row.LotNumber,
      LotSize: Number(row.LotSize),
      OperatorId: Number(staffNo),
      Status: row.Status,
      SbuID: sbuId,
      Stage: row.Stage,
      StartFrom: row.StartFrom,
      EndTo: row.EndTo,
      prodId: activeProcessDetails,
    };

    try {
      const resp = await axios.post(insertOrUpdateLot, payload);
      if (resp.data.Status == "OK") {
        // setSuccessMessage({ msg: `${row.LotNumber} Added Successfully` });
        row.isNew = false;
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
      // updated[index] = row;
      // setLots(updated);
      setEditingIndex(null);
      // setSnack({ open: true, type: "success", msg: `Saved: ${row.LotNumber}` });
      console.log("SAVE PAYLOAD:", payload);
    }
  };

  const pendingCount = lots.filter((r) => r.Status === "P").length;
  const lastApprovedIndex = lots.map((r) => r.Status).lastIndexOf("A");

  const canEdit = (index) => {
    if (index < lastApprovedIndex) return false;
    return true;
  };

  return (
    <>
      <div className="w-full bg-[#f7fffb] min-h-screen flex flex-col px-5">
        <div className="w-full text-center text-2xl font-bold mt-5">
          LOT SAMPLE SIZE DETAILS
        </div>
        <Card
          variant="outlined"
          className="shadow-[0_0_5px_5px_#367f5780]"
          style={{
            marginTop: "2rem",
            padding: "35px",
            width: "100%",
            border: "1px solid #367f5780",
            borderRadius: "8px",
            overflow: "hidden",
          }}
        >
          <form onSubmit={handleSubmit(handleSubmitForm)}>
            <GridContainer>
              <Grid>
                <TextField
                  label="SBU"
                  {...register("sbu")}
                  fullWidth
                  disabled
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 45,
                    },
                    "& .MuiInputLabel-root": {
                      color: "gray",
                      "&.Mui-disabled": {
                        color: "gray !important",
                      },
                    },
                  }}
                  error={!!errors?.sbu}
                  helperText={errors.sbu?.message}
                />
              </Grid>

              <Grid>
                <TextField
                  label="Model"
                  {...register("model")}
                  fullWidth
                  disabled
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 45,
                    },
                    "& .MuiInputLabel-root": {
                      color: "gray",
                      "&.Mui-disabled": {
                        color: "gray !important",
                      },
                    },
                  }}
                  error={!!errors?.model}
                  helperText={errors.model?.message}
                />
              </Grid>

              <Grid>
                <TextField
                  label="Production Year"
                  {...register("productionYear")}
                  fullWidth
                  disabled
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 45,
                    },
                    "& .MuiInputLabel-root": {
                      color: "gray",
                      "&.Mui-disabled": {
                        color: "gray !important",
                      },
                    },
                  }}
                  error={!!errors?.productionYear}
                  helperText={errors.productionYear?.message}
                />
              </Grid>

              <Grid>
                <TextField
                  label="State"
                  {...register("state")}
                  fullWidth
                  disabled
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 45,
                    },
                    "& .MuiInputLabel-root": {
                      color: "gray",
                      "&.Mui-disabled": {
                        color: "gray !important",
                      },
                    },
                  }}
                  error={!!errors?.state}
                  helperText={errors.state?.message}
                />
              </Grid>

              <Grid>
                <FormControl
                  variant="outlined"
                  fullWidth
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 45,
                    },
                  }}
                >
                  <InputLabel>Testing Facility</InputLabel>
                  <Select
                    label="Select an option"
                    {...register("testingFacility")}
                    value={testingFacility}
                    defaultValue={"B"}
                    disabled
                  >
                    {facilityOption.map((o) => (
                      <MenuItem key={o.label} value={o.value}>
                        {o.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {errors?.testingFacility?.message && (
                  <p className="text-red-600">
                    {errors.testingFacility.message}
                  </p>
                )}
              </Grid>

              <Grid>
                <FormControl
                  variant="outlined"
                  fullWidth
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 45,
                    },
                    "& .MuiFormLabel-root": {
                      top: isHd ? "-6px" : "-4px",
                    },
                  }}
                >
                  <InputLabel>Select Unit Type</InputLabel>
                  <Select
                    label="Select an option"
                    {...register("unitType")}
                    value={unitType}
                  >
                    {unitoption?.map((val) => (
                      <MenuItem key={val.UnitId} value={val.UnitName}>
                        {val.UnitName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {errors?.unitType?.message && (
                  <p className="text-red-600">{errors.unitType.message}</p>
                )}
              </Grid>

              <Grid>
                <FormControl
                  variant="outlined"
                  fullWidth
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 45,
                    },
                    "& .MuiFormLabel-root": {
                      top: isHd ? "-6px" : "-4px",
                    },
                  }}
                >
                  <InputLabel>Select Pcb Type</InputLabel>
                  <Select
                    label="Select an option"
                    {...register("pcbType")}
                    value={pcbType}
                    disabled={!unitType}
                  >
                    {pcboption?.map((val) => (
                      <MenuItem key={val.UnitId} value={val.UnitName}>
                        {val.UnitName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {errors?.pcbType?.message && (
                  <p className="text-red-600">{errors.pcbType.message}</p>
                )}
              </Grid>
            </GridContainer>
            <div className="w-full flex justify-center mt-5">
              <Button
                variant="contained"
                type="submit"
                className="disabled:bg-gray-400"
                disabled={!isValid}
              >
                {formloading ? (
                  <Loader className="animate-spin mr-3" size={18} />
                ) : (
                  ""
                )}
                Submit
              </Button>
            </div>
          </form>
        </Card>

        {visibleForm && pcbType && (
          <Card
            variant="outlined"
            className="shadow-[0_0_5px_5px_#367f5780]"
            style={{
              marginTop: "2rem",
              padding: "35px",
              width: "100%",
              border: "1px solid #367f5780",
              borderRadius: "8px",
              overflow: "hidden",
            }}
          >
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
            >
              <Typography variant="h6" fontWeight="bold">
                Lot Details
              </Typography>

              <Box display="flex" gap={1}>
                <Button
                  variant="contained"
                  onClick={handleAddRow}
                  disabled={pendingCount >= 2 || lots.some((r) => r.isNew)}
                >
                  + Add Row
                </Button>
              </Box>
            </Box>

            <TableContainer
              component={Paper}
              sx={{
                maxHeight: 420,
                border: "1px solid #dcdcdc",
                overflow: "auto",
                whiteSpace: "nowrap",
              }}
            >
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell
                      className="p-1 border-r-[1px] tracking-wider whitespace-nowrap "
                      sx={{
                        padding: "1rem",
                        fontWeight: 700,
                        fontSize: "1rem",
                        textAlign: "center",
                        background: "#9bbfac",
                        color: "black",
                      }}
                    >
                      Lot Number
                    </TableCell>

                    <TableCell
                      className="p-1 border-r-[1px] tracking-wider whitespace-nowrap "
                      sx={{
                        padding: "1rem",
                        fontWeight: 700,
                        fontSize: "1rem",
                        textAlign: "center",
                        background: "#9bbfac",
                        color: "black",
                      }}
                    >
                      Lot Size
                    </TableCell>

                    {pcbType.toLowerCase().includes("unit") && (
                      <>
                        <TableCell
                          className="p-1 border-r-[1px] tracking-wider whitespace-nowrap "
                          sx={{
                            padding: "1rem",
                            fontWeight: 700,
                            fontSize: "1rem",
                            textAlign: "center",
                            background: "#9bbfac",
                            color: "black",
                          }}
                        >
                          Start From
                        </TableCell>

                        <TableCell
                          className="p-1 border-r-[1px] tracking-wider whitespace-nowrap "
                          sx={{
                            padding: "1rem",
                            fontWeight: 700,
                            fontSize: "1rem",
                            textAlign: "center",
                            background: "#9bbfac",
                            color: "black",
                          }}
                        >
                          End To
                        </TableCell>
                      </>
                    )}

                    <TableCell
                      className="p-1 border-r-[1px] tracking-wider whitespace-nowrap "
                      sx={{
                        padding: "1rem",
                        fontWeight: 700,
                        fontSize: "1rem",
                        textAlign: "center",
                        background: "#9bbfac",
                        color: "black",
                      }}
                    >
                      Stage
                    </TableCell>

                    <TableCell
                      className="p-1 border-r-[1px] tracking-wider whitespace-nowrap "
                      sx={{
                        padding: "1rem",
                        fontWeight: 700,
                        fontSize: "1rem",
                        textAlign: "center",
                        background: "#9bbfac",
                        color: "black",
                      }}
                    >
                      Status
                    </TableCell>

                    <TableCell
                      className="p-1  tracking-wider whitespace-nowrap "
                      sx={{
                        padding: "1rem",
                        fontWeight: 700,
                        fontSize: "1rem",
                        textAlign: "center",
                        background: "#9bbfac",
                        color: "black",
                      }}
                    >
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {lots.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={pcbType.toLowerCase().includes("unit") ? 7 : 5}
                        sx={{
                          textAlign: "center",
                          fontSize: "18px",
                        }}
                      >
                        No Lots Found for this PCB Type
                      </TableCell>
                    </TableRow>
                  ) : (
                    lots.map((row, idx) => {
                      const isAboveApproved = idx < lastApprovedIndex;
                      const isRowEditable =
                        editingIndex === idx &&
                        canEdit(idx) &&
                        row.Status !== "A";
                      const errorsForRow = fieldErrors[idx] || {};

                      return (
                        <TableRow
                          key={idx}
                          hover
                          sx={{
                            "&:hover": { backgroundColor: "#f6fbff" },
                            borderBottom: "1px solid #eee",
                            border: "hidden",
                          }}
                        >
                          <TableCell
                            sx={{
                              textAlign: "center",
                              overflow: "hidden",
                              "& .css-1n7hl04-MuiTableCell-root": {
                                padding: "0px",
                              },
                            }}
                            className="border-r-[1px] whitespace-nowrap"
                          >
                            {row.LotNumber}
                          </TableCell>

                          <TableCell
                            sx={{
                              textAlign: "center",
                              overflow: "hidden",
                              "& .css-1n7hl04-MuiTableCell-root": {
                                padding: "0px",
                              },
                            }}
                            className="border-r-[1px] whitespace-nowrap"
                          >
                            {isRowEditable ? (
                              <>
                                <TextField
                                  size="small"
                                  type="number"
                                  value={row.LotSize ?? ""}
                                  onChange={(e) =>
                                    handleFieldChange(
                                      idx,
                                      "LotSize",
                                      e.target.value
                                    )
                                  }
                                  inputProps={{ min: 0 }}
                                />
                                {errorsForRow.lotSize && (
                                  <FormHelperText
                                    error
                                    sx={{ marginTop: 0.5, textAlign: "center" }}
                                  >
                                    {errorsForRow.lotSize}
                                  </FormHelperText>
                                )}
                              </>
                            ) : (
                              row.LotSize
                            )}
                          </TableCell>

                          {pcbType.toLowerCase().includes("unit") && (
                            <>
                              <TableCell
                                sx={{
                                  textAlign: "center",
                                  overflow: "hidden",
                                  "& .css-1n7hl04-MuiTableCell-root": {
                                    padding: "0px",
                                  },
                                }}
                                className="border-r-[1px] whitespace-nowrap"
                              >
                                {isRowEditable ? (
                                  <>
                                    <TextField
                                      size="small"
                                      value={row.StartFrom ?? ""}
                                      onChange={(e) =>
                                        handleFieldChange(
                                          idx,
                                          "StartFrom",
                                          e.target.value
                                        )
                                      }
                                    />
                                    {errorsForRow.start && (
                                      <FormHelperText
                                        error
                                        sx={{
                                          marginTop: 0.5,
                                          textAlign: "center",
                                        }}
                                      >
                                        {errorsForRow.start}
                                      </FormHelperText>
                                    )}
                                  </>
                                ) : (
                                  row.StartFrom
                                )}
                              </TableCell>

                              <TableCell
                                sx={{
                                  textAlign: "center",
                                  overflow: "hidden",
                                  "& .css-1n7hl04-MuiTableCell-root": {
                                    padding: "0px",
                                  },
                                }}
                                className="border-r-[1px] whitespace-nowrap"
                              >
                                {isRowEditable ? (
                                  <>
                                    <TextField
                                      size="small"
                                      value={row.EndTo ?? ""}
                                      onChange={(e) =>
                                        handleFieldChange(
                                          idx,
                                          "EndTo",
                                          e.target.value
                                        )
                                      }
                                    />
                                    {errorsForRow.end && (
                                      <FormHelperText
                                        error
                                        sx={{
                                          marginTop: 0.5,
                                          textAlign: "center",
                                        }}
                                      >
                                        {errorsForRow.end}
                                      </FormHelperText>
                                    )}
                                  </>
                                ) : (
                                  row.EndTo
                                )}
                              </TableCell>
                            </>
                          )}

                          <TableCell
                            sx={{
                              textAlign: "center",
                              overflow: "hidden",
                            }}
                            className="border-r-[1px] whitespace-nowrap"
                          >
                            {isRowEditable ? (
                              <Select
                                size="small"
                                value={row.Stage}
                                onChange={(e) =>
                                  handleFieldChange(
                                    idx,
                                    "Stage",
                                    e.target.value
                                  )
                                }
                              >
                                {/* <MenuItem value="INITIAL">INITIAL</MenuItem> */}
                                <MenuItem value="STABILISED">
                                  STABILISED
                                </MenuItem>
                                <MenuItem value="STABILISING">
                                  STABILISING
                                </MenuItem>
                              </Select>
                            ) : (
                              row.Stage
                            )}
                          </TableCell>

                          <TableCell
                            sx={{
                              textAlign: "center",
                              overflow: "hidden",
                              "& .css-1n7hl04-MuiTableCell-root": {
                                padding: "0px",
                              },
                            }}
                            className="border-r-[1px] whitespace-nowrap"
                          >
                            {row.Status == "A"
                              ? "Approved"
                              : row.Status == "P"
                              ? "Pending"
                              : "Rejected"}
                          </TableCell>

                          <TableCell
                            sx={{
                              placeItems: "center",
                              overflow: "hidden",
                            }}
                            className="whitespace-nowrap"
                          >
                            {row.Status === "A" ||
                            row.Status === "R" ||
                            isAboveApproved ? (
                              <Pencil color="#ccc" size={20} />
                            ) : isRowEditable ? (
                              <Box display="flex" alignItems="center" gap={1}>
                                <Save
                                  size={20}
                                  color={
                                    !errorsForRow.start &&
                                    !errorsForRow.end &&
                                    !errorsForRow.lotSize &&
                                    row.LotSize
                                      ? "green"
                                      : "#ccc"
                                  }
                                  style={{
                                    cursor:
                                      !errorsForRow.start &&
                                      !errorsForRow.end &&
                                      !errorsForRow.lotSize &&
                                      row.LotSize
                                        ? "pointer"
                                        : "not-allowed",
                                  }}
                                  onClick={() => {
                                    const errs = fieldErrors[idx] || {};
                                    if (
                                      !errs.start &&
                                      !errs.end &&
                                      !errs.lotSize &&
                                      row.LotSize
                                    )
                                      handleSaveRow(idx);
                                  }}
                                />
                                {row.isNew && (
                                  <Trash2
                                    className="cursor-pointer text-red-500 ml-3"
                                    size={20}
                                    onClick={() => handleRemoveNewRow(idx)}
                                    sx={{
                                      color: "error.main",
                                      textTransform: "none",
                                    }}
                                  />
                                )}
                              </Box>
                            ) : (
                              <Pencil
                                color={canEdit(idx) ? "blue" : "#ccc"}
                                size={20}
                                style={{
                                  cursor: canEdit(idx)
                                    ? "pointer"
                                    : "not-allowed",
                                }}
                                onClick={() =>
                                  canEdit(idx) && handleEditRow(idx)
                                }
                              />
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        )}
      </div>
      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}

      <AppModal
        message={popupMsg}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
};

export default LotSampleDetails;
