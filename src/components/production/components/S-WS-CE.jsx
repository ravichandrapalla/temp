import Card from "@mui/material/Card";
import {
  Button,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  styled,
  useMediaQuery,
} from "@mui/material";
import TextField from "@mui/material/TextField";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import Table from "../../common/Table";
import { useSelector } from "react-redux";
import {
  getMeterialAndSensorFacilityTransDetails,
  getOperationDetails,
  getProcessDetails,
  getProdIdForFRXOrFTX,
  getSensorConfigRefNonDetails,
  getSMFIGRefOrBundleIdDetails,
  updateSensorConfiguration,
} from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { Loader } from "lucide-react";
import clsx from "clsx";
import { S_WS_CE_SCHEMA } from "../../Schema/finalSchema";
import GetButtons from "../../common/ModalButtons";

const GridContainer = styled("div")({
  display: "grid",
  columnGap: "25px",
  rowGap: "35px",
});

const SWSCE = ({ stepperOptions, activeStep }) => {
  // STEPS
  const currentOperation = stepperOptions.STEPS[activeStep];
  const nextOperationType = stepperOptions[currentOperation].NextProcess;

  // REDUX
  const { sbuId, StaffNo } = useSelector((state) => state?.login?.login);
  const { activeProcessCode, processId: maProcess } = useSelector(
    (state) => state.productionDetails
  );
  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails: prodId,
  } = useSelector((state) => state.productionDetails.productionDetails);

  // STATE VARIBALE
  const [configDropDownValues, setConfigDropDownValues] = useState([]);
  const [currTableTabKey, setCurrTableTabKey] = useState("RUNNING");
  const [maxQuantity, setMaxQuantity] = useState(0);
  const [configIdentifier, setConfigIdentifier] = useState({
    clid: null,
    seqId: null,
  });
  const [tableData, setTableData] = useState({ data: null, columns: null });
  const [areEditable, setAreEditable] = useState(false);
  const [submitEnable, setSubmitEnable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [processId, setProcessId] = useState(null);
  const [faProdId, setFaProdId] = useState(null);
  const [operationId, setOperationId] = useState(null);

  // MODELS
  const [successMessage, setSuccessMessage] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });

  const facilityNameDefaultValue = useCallback(() => {
    if (activeProcessCode == "MA") return;
    if (ProductionSubUnitName.includes("DET")) {
      return "MS";
    } else if (ProductionSubUnitName.includes("FS")) {
      return "WS";
    } else {
      return "";
    }
  }, [ProductionSubUnitName, activeProcessCode]);

  // USE FORM
  const {
    handleSubmit,
    register,
    formState: { errors },
    getValues,
    setValue,
    trigger,
    watch,
    resetField,
  } = useForm({
    defaultValues: {
      smfigRefNo: "",
      pcbSide: "T",
      lineNo: "",
      grNo: " ",
      partNo: " ",
      batchNo: " ",
      description: " ",
      dataCode: " ",
      qty: 0,
      oem: " ",
      authDistributor: " ",
      bombId: "",
      igstoreId: "",
      igMainId: "",
      facilityName: "",
      fallSensor: "",
    },
    mode: "onChange",
    resolver: yupResolver(S_WS_CE_SCHEMA),
  });

  // LOCAL VARIABLES
  const isHd = useMediaQuery("(max-width:1337px)");
  const smfigRef = watch("smfigRefNo");
  const updatedQty = watch("qty");
  const { pcbSide, lineNo, facilityName, fallSensor } = watch();

  //-------------------------- Memoized options ---------------

  const facilityDropdown = useMemo(
    () => ["CS", "LS"].some((str) => ProductionSubUnitName.includes(str)),
    [ProductionSubUnitName]
  );

  const facilityNameOptions = useMemo(
    () => [
      { label: "WS", value: "WS" },
      { label: "MS", value: "MS" },
    ],
    []
  );

  const pcbOptions = useMemo(
    () => [
      { label: "Top", value: "T" },
      { label: "Bottom", value: "B" },
    ],
    []
  );

  const fsSensorOptions = useMemo(
    () => [
      { label: "SENSOR-FRX", value: "FRX" },
      { label: "SENSOR-FTX", value: "FTX" },
    ],
    []
  );

  const lineOptions = useMemo(
    () => [
      { label: "Line 1", value: 1 },
      { label: "Line 2", value: 2 },
      { label: "Line 3", value: 3 },
      { label: "Line 4", value: 4 },
    ],
    []
  );

  const tableHeader = useMemo(
    () => [
      { header: "SbuId", accessorKey: "SbuId" },
      { header: "Facility Line No", accessorKey: "FacilityLineNo" },
      { header: "Loc No", accessorKey: "ItemNo" },
      { header: "Part No.", accessorKey: "BELPartNo" },
      { header: "Description", accessorKey: "Description" },
      { header: "Qty On Board", accessorKey: "QtyonBoard" },
      { header: "SMFigRefNo.", accessorKey: "SMFMainRefNo" },
      { header: "Quantity", accessorKey: "Qty" },
      { header: "Remaining", accessorKey: "Remaining" },
      { header: "Sequence ID", accessorKey: "Seqid" },
      // { header: "ConfigId", accessorKey: "configId" },
      { header: "Status", accessorKey: "Status" },
      { header: "PCBSide", accessorKey: "PCBSide" },
      { header: "ProdYear", accessorKey: "ProductionYear" },
    ],
    []
  );

  //--------------------- API CALLS -------------------

  // TO SET facilityName VALUE
  useEffect(() => {
    if (activeProcessCode === "MA") {
      setValue("facilityName", "MA");
      return;
    } else {
      const value = facilityNameDefaultValue();
      setValue("facilityName", value);
    }
  }, [activeProcessCode, setValue, facilityNameDefaultValue]);

  // FUNCTION GET PROCESS ID
  const getProcessID = useCallback(async () => {
    if (!facilityName) return;
    const payload = {
      processCode: facilityName,
    };
    try {
      const { data } = await axios.post(getProcessDetails, payload);
      setProcessId(data.data[0].ProcessId);
    } catch (error) {
      console.error(error);
    }
  }, [facilityName]);

  // API CALL FOR GET PROCESS ID
  useEffect(() => {
    if (activeProcessCode !== "MA") {
      setValue("lineNo", "");
      setValue("smfigRefNo", "");
      if (!facilityName) return;
      getProcessID();
    } else {
      return;
    }
  }, [getProcessID]);

  // FUNCTION TO GET PROD IF FOR SENSOR
  const getProdId = useCallback(async () => {
    if (!fallSensor || ProductionSubUnitName !== "SENSOR-FS") return;

    const payload = {
      unitName: `SENSOR-${fallSensor}`,
    };

    try {
      const { data } = await axios.post(getProdIdForFRXOrFTX, payload);
      if (data.Status == "OK") {
        setFaProdId(data.Data.prodId);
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
    }
  }, [fallSensor]);

  // API CALL TO GET PROD ID
  useEffect(() => {
    getProdId();
  }, [getProdId]);

  // FUNCTION TO GET NEXT OPERATION ID
  const getNextOperationId = useCallback(async () => {
    if (!facilityName) return;

    const payload = {
      operationName:
        facilityName !== "MA"
          ? ProductionSubUnitName.includes("DET")
            ? nextOperationType
            : `WS-OPR-${facilityName == "WS" ? 1 : 2}:${facilityName} ASSEMBLY`
          : nextOperationType,
    };
    try {
      const { data } = await axios.post(getOperationDetails, payload);
      const { id } = data.data[0];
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
  }, [nextOperationType, facilityName]);

  // API CALL TO GET NEXT OPERATION ID
  useEffect(() => {
    getNextOperationId();
  }, [getNextOperationId]);

  // FUNCTION GET CONFIG REFNO DETAILS
  const getConfigDetails = useCallback(async () => {
    try {
      const payload = {
        sbuId,
        prodId:
          ProductionSubUnitName === "SENSOR-FS" && activeProcessCode === "WS"
            ? faProdId
            : prodId,
        processId: activeProcessCode != "MA" ? processId : maProcess,
        lineNo,
        pcbSide,
        nextOprnId: operationId,
      };
      const configResp = await axios.post(
        getSensorConfigRefNonDetails,
        payload
      );
      setConfigDropDownValues(configResp?.data?.data);
      setConfigIdentifier({
        clid: configResp?.data?.data?.[0]?.clid,
        seqId: configResp?.data?.data?.[0]?.data,
      });
      setCurrTableTabKey("Running");
    } catch (error) {
      setTableData({ data: null, columns: null });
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
  }, [
    sbuId,
    ProductionSubUnitName,
    activeProcessCode,
    faProdId,
    prodId,
    processId,
    maProcess,
    lineNo,
    pcbSide,
    operationId,
  ]);

  // API CALL TO GET CONFIG REFNO DETAILS
  useEffect(() => {
    setValue("smfigRefNo", "");
    setTableData({ data: null, columns: null });
    if (!lineNo.toString().trim()) return;
    getConfigDetails();
    setActiveTabIndex(0);
  }, [lineNo, getConfigDetails, setValue]);

  // FUNCTION GET MATERIAL FACILITY TRANS DETAILS
  const getMaterialAndSensorFacilityTransDetails = useCallback(async () => {
    if (!configIdentifier.clid) return;
    const payload = {
      prodId:
        ProductionSubUnitName === "SENSOR-FS" && activeProcessCode === "WS"
          ? faProdId
          : prodId,
      pcbSide: pcbSide,
      processId: activeProcessCode != "MA" ? processId : maProcess,
      sbuId,
      lineNo: lineNo,
      key: currTableTabKey,
      clId: Number(configIdentifier.clid),
    };
    try {
      const resp = await axios.post(
        getMeterialAndSensorFacilityTransDetails,
        payload
      );
      setTableData(resp?.data?.data);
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
    }
  }, [
    configIdentifier.clid,
    prodId,
    pcbSide,
    activeProcessCode,
    processId,
    maProcess,
    sbuId,
    lineNo,
    currTableTabKey,
    ProductionSubUnitName,
    faProdId,
  ]);

  // API CALL FOR MATERIAL FACILITY TRANS DETAILS
  useEffect(() => {
    if (!lineNo || !configIdentifier.seqId) return;
    getMaterialAndSensorFacilityTransDetails();
  }, [
    lineNo,
    currTableTabKey,
    configIdentifier.seqId,
    getMaterialAndSensorFacilityTransDetails,
  ]);

  // VALIDATE SMF AND GET FORM DATA
  async function getFormData() {
    if (!smfigRef) return;
    const isValid = await trigger("smfigRefNo");
    if (!isValid) return;
    if (smfigRef && isValid) {
      const payload = {
        smfIgRefNo: smfigRef,
        processId: activeProcessCode != "MA" ? processId : maProcess,
        prodId:
          ProductionSubUnitName === "SENSOR-FS" && activeProcessCode === "WS"
            ? faProdId
            : prodId,
        pcbSide: pcbSide,
        lineNo,
        unitType: ProductionUnitName,
        sbuId,
      };

      try {
        const resp = await axios.post(getSMFIGRefOrBundleIdDetails, payload);
        const {
          authDistributor,
          batchNo,
          igstoreId,
          oem,
          qty,
          active,
          description,
          dataCode,
          grNo,
          smfIgRefNo,
          partNo,
          bomId,
          igMainId,
        } = resp.data.data[0];
        setMaxQuantity(qty);
        Object.entries({
          authDistributor,
          batchNo,
          igstoreId,
          oem,
          qty,
          active,
          description,
          dataCode,
          grNo,
          smfIgRefNo,
          partNo,
          bomId,
          igMainId,
        }).forEach(([key, value]) => setValue(key, value));
        setSubmitEnable(true);
      } catch (error) {
        setSubmitEnable(false);
        const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
        const newState = {
          message: {
            header: msgHeader,
            body: msg,
            buttonCode: msgType,
          },
        };
        setValue("smfigRefNo", "");
        setPopupMsg(newState);
        setModalOpen(true);
      }
    }
  }

  // CALL VALIDATE SMF NO API
  useEffect(() => {
    setAreEditable(false);
    if (!smfigRef) {
      [
        "authDistributor",
        "batchNo",
        "igstoreId",
        "oem",
        "qty",
        "active",
        "description",
        "dataCode",
        "grNo",
        "smfIgRefNo",
        "partNo",
        "bomId",
        "igMainId",
      ].forEach((key) => setValue(key, " "));
      resetField("qty");
      setSubmitEnable(false);
      return;
    }

    getFormData();
  }, [smfigRef]);

  // UPDATE FORM API
  const handleUpdateConfig = async () => {
    const data = getValues();

    const payload = {
      smfIgRefNo: data.smfigRefNo,
      bomUnitDetId: data.bomId || 0,
      subMasterId: sbuId,
      igstoreDataId: data.igstoreId || 0,
      igMainId: data.igMainId || 0,
      facilityLineNo: data.lineNo || "",
      partNo: watch("partNo") || 0,
      clId: Number(configIdentifier.clid),
      seqId: 1,
      qty: Number(updatedQty),
      remaining: Number(updatedQty),
      status: "RUNNING",
      crtdUsr: Number(StaffNo),
      processId: activeProcessCode != "MA" ? processId : maProcess,
      prodId:
        ProductionSubUnitName === "SENSOR-FS" && activeProcessCode === "WS"
          ? faProdId
          : prodId,
      pcbSide: pcbSide,
      processCode: facilityName,
      qrCodeQty: 0,
      fallSensor: fallSensor,
      pcbType: ProductionSubUnitName,
    };
    setLoading(true);

    try {
      const resp = await axios.post(updateSensorConfiguration, payload);
      if (resp.data.Status == "OK") {
        setSuccessMessage({ msg: "Data Updated Sucessfully" });
        getConfigDetails();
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
      return;
    } finally {
      [
        "grNo",
        "partNo",
        "batchNo",
        "description",
        "dataCode",
        "oem",
        "authDistributor",
        "bombId",
        "igstoreId",
        "igMainId",
      ].forEach((field) => setValue(field, " "));

      resetField("smfigRefNo");
      resetField("qty");
      getMaterialAndSensorFacilityTransDetails();
      setLoading(false);
    }
  };

  // RESET WHEN FALL SENSOR CHANGE
  useEffect(() => {
    if (!fallSensor) return;
    resetField("lineNo");
  }, [fallSensor, resetField]);

  const resetDropdown = () => {};

  // RENDER PHASE
  return (
    <>
      <Card
        variant="outlined"
        className={`shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780] w-full`}
        style={{
          padding: isHd ? "12px" : "34px",
          width: "100%",
          position: "relative",
          border: "1px solid #367f5780",
          borderRadius: "8px",
          overflow: "visible",
        }}
      >
        <div
          className={clsx(
            "flex flex-col items-center justify-between w-full relative  ml-4",
            isHd ? "mb-4" : "mb-10"
          )}
        >
          <div className="w-[100px] absolute left-0 ">
            <h2 variant="h6" className="text-xl self-start">
              {stepperOptions.STEPS[activeStep]}
            </h2>
          </div>
          <div className="text-center flex-1 mb-2">
            <div>
              <h2 variant="h5" className="text-2xl font-bold go-left">
                {configIdentifier.seqId
                  ? configIdentifier.seqId
                  : `${activeProcessCode} CONFIGURATION`}
              </h2>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(handleUpdateConfig)}
          className="flex flex-col gap-6"
        >
          <GridContainer
            sx={{
              gridTemplateColumns: clsx(
                activeProcessCode == "MA"
                  ? "1fr 1fr 1fr 1fr"
                  : ProductionSubUnitName == "SENSOR-FS" &&
                    activeProcessCode != "MA"
                  ? "1fr 1fr 1fr 1fr 1fr 1fr"
                  : "1fr 1fr 1fr 1fr 1fr"
              ),
            }}
          >
            {activeProcessCode != "MA" && (
              <Grid item xs={2}>
                <FormControl
                  variant="outlined"
                  fullWidth
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 45,
                    },
                    "& .MuiFormLabel-root": {
                      top: isHd ? "-6px" : "-4px",
                      fontSize: isHd ? "0.9rem" : "1rem",
                    },
                  }}
                >
                  <InputLabel id="status-id">Select Facility Name</InputLabel>
                  <Select
                    label="Select an option"
                    {...register("facilityName")}
                    value={facilityName}
                    labelId="status-id"
                    id="id-status"
                    disabled={!facilityDropdown}
                  >
                    {facilityNameOptions.map((o) => (
                      <MenuItem key={o.label} value={o.value}>
                        {o.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {errors?.facilityName?.message && (
                  <p className="text-red-600">{errors.facilityName.message}</p>
                )}
              </Grid>
            )}

            {activeProcessCode != "MA" &&
              ProductionSubUnitName == "SENSOR-FS" && (
                <Grid item xs={2}>
                  <FormControl
                    variant="outlined"
                    fullWidth
                    sx={{
                      "& .MuiInputBase-root": {
                        height: isHd ? 40 : 45,
                      },
                      "& .MuiFormLabel-root": {
                        top: isHd ? "-6px" : "-4px",
                        fontSize: isHd ? "0.9rem" : "1rem",
                      },
                    }}
                  >
                    <InputLabel id="status-id">Select Fall Sensor</InputLabel>
                    <Select
                      label="Select an option"
                      {...register("fallSensor")}
                      value={fallSensor}
                      labelId="status-id"
                      id="id-status"
                    >
                      {fsSensorOptions.map((o) => (
                        <MenuItem key={o.label} value={o.value}>
                          {o.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  {errors?.facilityName?.message && (
                    <p className="text-red-600">
                      {errors.facilityName.message}
                    </p>
                  )}
                </Grid>
              )}

            <Grid item xs={2}>
              <FormControl
                variant="outlined"
                fullWidth
                sx={{
                  "& .MuiInputBase-root": {
                    height: isHd ? 40 : 45,
                  },
                  "& .MuiFormLabel-root": {
                    top: isHd ? "-6px" : "-4px",
                    fontSize: isHd ? "0.9rem" : "1rem",
                  },
                }}
              >
                <InputLabel id="status-id">Select Pcb Side</InputLabel>
                <Select
                  label="Select an option"
                  {...register("pcbSide")}
                  value={pcbSide}
                  labelId="status-id"
                  id="id-status"
                  disabled
                >
                  {pcbOptions.map((o) => (
                    <MenuItem key={o.label} value={o.value}>
                      {o.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {errors?.pcbSide?.message && (
                <p className="text-red-600">{errors.pcbSide.message}</p>
              )}
            </Grid>

            <Grid item xs={12}>
              <FormControl
                variant="outlined"
                fullWidth
                sx={{
                  "& .MuiInputBase-root": {
                    height: isHd ? 40 : 45,
                  },
                  "& .MuiFormLabel-root": {
                    top: isHd ? "-6px" : "-4px",
                    fontSize: isHd ? "0.9rem" : "1rem",
                  },
                }}
              >
                <InputLabel id="status-id-line">Select Line No</InputLabel>
                <Select
                  label="Select an option"
                  {...register("lineNo")}
                  labelId="status-id-line"
                  id="id-status-line"
                  disabled={
                    activeProcessCode == "MA"
                      ? false
                      : ProductionSubUnitName == "SENSOR-FS"
                      ? !fallSensor
                      : !facilityName
                  }
                  value={watch("lineNo")}
                  defaultValue={""}
                >
                  {lineOptions.map((o) => (
                    <MenuItem key={o.label} value={o.value}>
                      {o.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {errors?.lineNo?.message && (
                <p className="text-red-600">{errors.lineNo.message}</p>
              )}
            </Grid>

            <Grid
              item
              xs={12}
              sx={{
                "& .MuiInputBase-root": {
                  height: isHd ? 40 : 45,
                },
                "& .MuiFormLabel-root": {
                  top: isHd ? "-6px" : "-4px",
                  fontSize: isHd ? "0.9rem" : "1rem",
                },
                "& .css-16wblaj-MuiInputBase-input-MuiOutlinedInput-input": {
                  height: "-webkit-fill-available",
                },
                "& .MuiInputBase-input": {
                  fontSize: "0.8rem",
                },
              }}
            >
              <TextField
                label="SMFIGREFNO"
                {...register("smfigRefNo")}
                className="px-0 py-0 focus:outline-none"
                fullWidth
                error={!!errors?.smfigRefNo}
                helperText={errors.smfigRefNo?.message}
                disabled={
                  !(
                    watch("lineNo").toString().trim() &&
                    watch("pcbSide").toString().trim()
                  )
                }
                onChange={(e) => setValue("smfigRefNo", e.target.value.trim())}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Gr No"
                {...register("grNo")}
                className="px-0 py-0 focus:outline-none"
                fullWidth
                disabled
                error={!!errors?.grNo}
                helperText={errors.grNo?.message}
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
              />
            </Grid>
          </GridContainer>

          <GridContainer
            sx={{
              gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr 1fr 1fr",
            }}
          >
            <Grid item xs={12}>
              <TextField
                label="Part No"
                {...register("partNo")}
                className="px-0 py-0 focus:outline-none"
                fullWidth
                disabled
                error={!!errors?.partNo}
                helperText={errors.partNo?.message}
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
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Batch No"
                {...register("batchNo")}
                className="px-0 py-0 focus:outline-none"
                fullWidth
                disabled
                error={!!errors?.batchNo}
                helperText={errors.batchNo?.message}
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
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Description"
                {...register("description")}
                className="px-0 py-0 focus:outline-none"
                fullWidth
                disabled
                error={!!errors?.description}
                helperText={errors.description?.message}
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
                  "& .MuiInputBase-input": {
                    fontSize: "0.8rem",
                  },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Data Code"
                {...register("dataCode")}
                className="px-0 py-0 focus:outline-none"
                fullWidth
                disabled
                error={!!errors?.dataCode}
                helperText={errors.dataCode?.message}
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
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Quantity"
                {...register("qty")}
                className="px-0 py-0 focus:outline-none"
                onInput={(e) => {
                  let val = e.target.value;
                  if (val < 0 || val == "") {
                    return (e.target.value = 0);
                  } else {
                    return (e.target.value = val);
                  }
                }}
                type="number"
                fullWidth
                disabled={!areEditable}
                error={updatedQty > maxQuantity || errors?.qty}
                helperText={
                  (updatedQty > maxQuantity && "Exceeding Original Quantity") ||
                  errors?.qty?.message
                }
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
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="OEM"
                {...register("oem")}
                className="px-0 py-0 focus:outline-none"
                fullWidth
                disabled
                error={!!errors?.oem}
                helperText={errors.oem?.message}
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
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Auth Distributor"
                {...register("authDistributor")}
                className="px-0 py-0 focus:outline-none"
                fullWidth
                disabled
                error={!!errors?.authDistributor}
                helperText={errors.authDistributor?.message}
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
                  "& .MuiInputBase-input": {
                    fontSize: "0.8rem",
                  },
                }}
              />
            </Grid>
          </GridContainer>

          <div className="flex justify-between items-center mt-2">
            <Button
              variant="outlined"
              type="button"
              onClick={() => setAreEditable((prev) => !prev)}
              className="hover:text-white"
              disabled={
                !smfigRef || errors?.smfigRefNo || !smfigRef.includes("_")
              }
            >
              Edit Configuration
            </Button>
            {
              <div>
                <Button
                  sx={{ width: "14rem" }}
                  variant="contained"
                  type="submit"
                  className="disabled:bg-gray-400"
                  disabled={
                    updatedQty > maxQuantity ||
                    !submitEnable ||
                    loading ||
                    errors?.qty
                  }
                >
                  {loading ? (
                    <Loader className="animate-spin" />
                  ) : (
                    "Update Configuration"
                  )}
                </Button>
              </div>
            }
          </div>
        </form>

        {lineNo && (
          <div
            className={clsx(
              "mt-5  overflow-hidden",
              isHd ? "h-[calc(100vh-65vh)]" : "h-[calc(100vh-62vh)]"
            )}
          >
            <Table
              tableData={tableData}
              tableHeader={tableHeader}
              setCurrTableTabKey={setCurrTableTabKey}
              configDropDownValues={configDropDownValues}
              setConfigIdentifier={setConfigIdentifier}
              resetDropdown={resetDropdown}
              activeTabIndex={activeTabIndex}
              setActiveTabIndex={setActiveTabIndex}
            />
          </div>
        )}
      </Card>

      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}
      <AppModal
        message={popupMsg}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
};
export default SWSCE;
