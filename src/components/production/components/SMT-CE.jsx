import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  Grid,
  Input,
  InputLabel,
  MenuItem,
  Select,
  styled,
  useMediaQuery,
} from "@mui/material";
import TextField from "@mui/material/TextField";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState } from "react";
import axios from "axios";
import Table from "../../common/Table";
import { useSelector } from "react-redux";
import {
  getConfigDetials,
  getMeterialAndFacilityTransDetails,
  getSMFIGRefNoDetails,
  updateConfiguration,
} from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { Loader } from "lucide-react";
import clsx from "clsx";
import { SMT_CE_Schema } from "../../Schema/finalSchema";
import { qty } from "../../Schema/baseSchemas";

const pcbOptions = [
  { label: " ", value: "" },
  { label: "Top", value: "T" },
  { label: "Bottom", value: "B" },
];

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr 1fr",
  columnGap: "25px",
  rowGap: "35px",
});

const SMTCE = ({ stepperOptions, activeStep }) => {
  const isHd = useMediaQuery("(max-width:1337px)");
  const [successMessage, setSuccessMessage] = useState({});
  const [configDropDownValues, setConfigDropDownValues] = useState([]);
  const [currTableTabKey, setCurrTableTabKey] = useState("RUNNING");
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [maxQuantity, setMaxQuantity] = useState(0);
  const [configIdentifier, setConfigIdentifier] = useState({
    clid: null,
    seqId: null,
  });

  const processId = useSelector((state) => state.productionDetails?.processId);
  const [tableData, setTableData] = useState({ data: null, columns: null });
  const [areEditable, setAreEditable] = useState(false);
  const sbuId = useSelector((state) => state.login.sbuId);
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const [submitEnable, setSubmitEnable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );

  const { productionType, productionSubType } = productionDetails;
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
  const {
    handleSubmit,
    register,
    formState: { errors },
    getValues,
    setValue,
    trigger,
    watch,
    reset,
    resetField,
    control,
  } = useForm({
    resolver: yupResolver(SMT_CE_Schema),
    defaultValues: {
      smfigRefNo: "",
      pcbSide: getDefaultValue(),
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
    },
    mode: "onChange",
  });
  const pcbSide = watch("pcbSide");
  const smfigRef = watch("smfigRefNo");
  const lineNo = watch("lineNo");
  const updatedQty = watch("qty");

  const vvpatCEScreen = ["DLED", "PLED"].some((str) =>
    productionSubType?.UnitName.includes(str)
  );

  const lineOptions = [
    { label: "Line 1", value: 1 },
    { label: "Line 2", value: 2 },
    { label: "Line 3", value: 3 },
    { label: "Line 4", value: 4 },
  ];

  if (!vvpatCEScreen) {
    lineOptions.push(
      { label: "Line 5", value: 5 },
      { label: "Line 6", value: 6 }
    );
  }

  const tableHeader = [
    { header: "Facility Line No", accessorKey: "FacilityLineNo" },
    { header: "Loc No", accessorKey: "ItemNo" },
    { header: "Part No.", accessorKey: "BELPartNo" },
    { header: "Description", accessorKey: "Description" },
    { header: "Qty On Board", accessorKey: "QtyonBoard" },
    { header: "SMFigRefNo.", accessorKey: "SMFMainRefNo" },
    { header: "Quantity", accessorKey: "Qty" },
    { header: "Remaining", accessorKey: "Remaining" },
  ];

  if (!vvpatCEScreen) {
    tableHeader.push(
      { header: "Sequence ID", accessorKey: "Seqid" },
      { header: "Status", accessorKey: "Status" },
      { header: "BatchOrLotNo", accessorKey: "BatchOrLotNo" },
      { header: "DateCode", accessorKey: "DateCode" },
      { header: "OEM", accessorKey: "OEM" },
      {
        header: "Supplier_DistributionName",
        accessorKey: "Supplier_DistributionName",
      }
    );
  }

  if (vvpatCEScreen) {
    tableHeader.unshift({
      header: "SbuId",
      accessorKey: "",
    });
    tableHeader.push(
      {
        header: "ConfigId",
        accessorKey: "",
      },
      {
        header: "PCBSide",
        accessorKey: "",
      },
      {
        header: "BOMId",
        accessorKey: "",
      },
      {
        header: "ProdYear",
        accessorKey: "",
      }
    );
  }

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

    const payload = {
      smfIgRefNo: smfigRef,
      processId: processId,
      prodId: productionDetails.activeProcessDetails,
      pcbSide: pcbSide,
      lineNo,
      unitType: productionType?.UnitName,
      sbuId,
    };

    async function getFormData() {
      if (!smfigRef) return;
      const isValid = await trigger("smfigRefNo");
      if (!isValid) {
        // resetField("qty");
        return;
      }

      if (smfigRef && isValid) {
        try {
          const resp = await axios.post(getSMFIGRefNoDetails, payload);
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
          // reset();

          console.log(error);
        }
      }
    }

    // if (validateSmfRefNo(smfigRef)) getFormData();
    getFormData();
  }, [smfigRef]);

  useEffect(() => {
    setValue("lineNo", "");
  }, [pcbSide]);

  async function getSmfigRefData(latestClid) {
    const payload = {
      prodId: productionDetails.activeProcessDetails,
      pcbSide: pcbSide,
      processId: processId,
      sbuId,
      lineNo: lineNo,
      key: currTableTabKey,
      clId: Number(configIdentifier.clid),
    };

    try {
      const resp = await axios.post(
        getMeterialAndFacilityTransDetails,
        payload
      );
      setTableData(resp?.data?.data);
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
    }
  }

  // useEffect(() => {
  //   console.log("called material data -->", clId);
  //   if (!clId) return;

  //   getSmfigRefData();
  // }, [clId]);

  async function getSmfIgDetials() {
    // const configPayload = {
    //   sbuId,
    //   bommId: 22,
    //   prodId: productionDetails.activeProcessDetails,
    //   processId,
    //   lineNo,
    //   pcbSide,
    // };
    // setLoading(true);
    const payload = {
      sbuId,
      prodId: productionDetails.activeProcessDetails,
      processId,
      lineNo,
      pcbSide,
    };

    try {
      const configResp = await axios.post(getConfigDetials, payload);
      // const configResp = await axios.get(
      //   `${getConfigDetials}?sbuId=${sbuId}&prodId=${productionDetails.activeProcessDetails}&processId=${processId}&lineNo=${lineNo}&pcbSide=${pcbSide}`
      // );
      console.log("ressss", configResp?.data);
      setConfigDropDownValues(configResp?.data?.data);
      setConfigIdentifier({
        clid: configResp?.data?.data?.[0]?.clid,
        seqId: configResp?.data?.data?.[0]?.data,
      });
      setCurrTableTabKey("Running");

      // setClId(configResp?.data?.data?.[0]?.clid ?? null);
      // const latestClid = configResp?.data?.data?.[0]?.clid ?? null;
      // getSmfigRefData(latestClid);
      // const seqIdArray = configResp?.data?.data?.[0]?.data.split("_");
      // const seqIdFormatted = Number(
      //   seqIdArray[seqIdArray.length - 1].substring(1)
      // );
      // console.log("seqId ,", seqIdFormatted);
      // setSeqId(seqIdFormatted ?? null);

      // console.log("cccc", configResp?.data.data.filter((val)=>val.data === ""));
    } catch (error) {
      setTableData({ data: null, columns: null });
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
    }
  }

  useEffect(() => {
    // console.log("conf", configDropDownValues);
    if (!lineNo) return;
    getSmfigRefData();
  }, [currTableTabKey, configIdentifier.seqId]);

  useEffect(() => {
    setValue("smfigRefNo", "");
    setTableData({ data: null, columns: null });
    if (!lineNo.toString().trim()) {
      // console.log("setting table data to null");
      //setTableData({ data: null, columns: null });
      return;
    }
    if (!pcbSide.trim() || !lineNo.toString().trim()) return;

    getSmfIgDetials();

    setActiveTabIndex(0);

    // getSmfigRefData();
  }, [lineNo]);

  // useEffect(() => {
  //   console.log(tableData, tableHeader);
  // }, [tableData, tableHeader]);

  const handleUpdateConfig = async () => {
    const data = getValues();
    const currentOperation = stepperOptions.STEPS[activeStep];
    const { MainProcess: processCode } = stepperOptions[currentOperation];

    const payload = {
      smfIgRefNo: data.smfigRefNo,
      bomUnitDetId: data.bomId,
      subMasterId: sbuId,
      igstoreDataId: data.igstoreId,
      igMainId: data.igMainId,
      facilityLineNo: data.lineNo,
      partNo: watch("partNo"),
      clId: configIdentifier.clid,
      seqId: 1,
      qty: Number(updatedQty),
      remaining: Number(updatedQty),
      status: "RUNNING",
      crtdUsr: Number(staffNo),
      processId: processId,
      prodId: productionDetails.activeProcessDetails,
      pcbSide: pcbSide,
      processCode,
    };
    setLoading(true);
    try {
      const resp = await axios.post(updateConfiguration, payload);
      if (resp.data.Status == "OK") {
        // const { msgHeader, msg, msgType } = resp.data.ShowMessage;
        // console.log("ok ok ok", msgHeader, msg, msgType);
        // setSuccessMessage({ msgHeader, msg, msgType });
        // console.log("setting success msg --> ", msg);
        setSuccessMessage({ msg: "Data Updated Sucessfully" });

        // setModalOpen(true);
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
      // reset();

      // setPopupOpen(true);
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
      getSmfigRefData();
      setLoading(false);
    }
  };
  const watchPcbSide = useWatch({ name: "pcbSide", control });

  useEffect(() => {
    if (watchPcbSide) {
      resetField("lineNo");
    }
  }, [watchPcbSide, setValue]);

  const resetDropdown = () => {
    // setConfigDropDownValues([]);
    // getSmfIgDetials();
  };

  return (
    <>
      <Card
        variant="outlined"
        className={`shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780] w-full`}
        style={{
          // padding: isHd ? "12px" : "34px",
          // padding: isHd ? "12px" : "34px",
          padding: "0.5rem",
          width: "100%",
          position: "relative",
          border: "1px solid #367f5780",
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        {/* <h1 className="bg-amber-500">Hello</h1> */}
        <div className="flex items-center justify-center relative pb-2">
          <h2 variant="h6" className="text-xl absolute left-0">
            {stepperOptions.STEPS[activeStep]}
          </h2>
          <div className="flex-1  flex justify-center">
            <h2 variant="h5" className="text-2xl font-bold">
              SMT CONFIGURATION
            </h2>
          </div>
        </div>
        {/* <div
          className={clsx(
            "flex flex-col items-center justify-between w-full relative  ml-4 bg-red-600",
            isHd ? "mb-2" : "mb-5"
          )}
        >
          <div className="w-[100px] absolute left-0 bg-cyan-500">
            <h2 variant="h6" className="text-xl self-start">
              {stepperOptions.STEPS[activeStep]}
            </h2>
          </div>
          <div className="text-center flex-1 mb-2 bg-slate-800">
            <div>
              <h2 variant="h5" className="text-2xl font-bold go-left">
                SMT CONFIGURATION
              </h2>
            </div>
          </div>
        </div> */}

        <form
          onSubmit={handleSubmit(handleUpdateConfig)}
          className="flex flex-col space-y-4"
        >
          <GridContainer>
            <Grid item xs={2}>
              <FormControl
                variant="outlined"
                fullWidth
                size="small"
                // sx={{
                //   "& .MuiInputBase-root": {
                //     height: isHd ? 30 : 35,
                //   },
                //   // "& .MuiFormLabel-root": {
                //   //   top: isHd ? "-10px" : "-8px",
                //   //   fontSize: isHd ? "0.9rem" : "1rem",
                //   // },
                // }}
              >
                <InputLabel id="status-id">Select Pcb Side</InputLabel>
                <Select
                  size="small"
                  label="Select an option"
                  {...register("pcbSide")}
                  value={pcbSide}
                  labelId="status-id"
                  id="id-status"
                  disabled={
                    !productionSubType?.UnitName.includes("LOGIC") ||
                    (productionSubType?.UnitName.includes("LOGIC") &&
                      productionType?.UnitName?.includes("BU"))
                  }
                  defaultValue={getDefaultValue()}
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
                size="small"
                // sx={{
                //   "& .MuiInputBase-root": {
                //     height: isHd ? 30 : 35,
                //   },
                //   // "& .MuiFormLabel-root": {
                //   //   top: isHd ? "-10px" : "-8px",
                //   //   fontSize: isHd ? "0.9rem" : "1rem",
                //   // },
                // }}
              >
                <InputLabel id="status-id-line">Select Line No</InputLabel>
                <Select
                  label="Select an option"
                  {...register("lineNo")}
                  labelId="status-id-line"
                  id="id-status-line"
                  disabled={!pcbSide}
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
              // sx={{
              //   "& .MuiInputBase-root": {
              //     height: isHd ? 30 : 35,
              //   },
              //   "& .MuiFormLabel-root": {
              //     top: isHd ? "-10px" : "-8px",
              //     fontSize: isHd ? "0.9rem" : "1rem",
              //   },
              //   "& .css-16wblaj-MuiInputBase-input-MuiOutlinedInput-input": {
              //     height: "-webkit-fill-available",
              //   },
              //   "& .MuiInputBase-input": {
              //     fontSize: "0.8rem",
              //   },
              // }}
            >
              <TextField
                label="SMFIGREFNO"
                {...register("smfigRefNo")}
                className="px-0 py-0 focus:outline-none"
                size="small"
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
                size="small"
                // sx={{
                //   "& .MuiInputBase-root": {
                //     height: isHd ? 30 : 35,
                //   },
                //   "& .MuiInputLabel-root": {
                //     color: "gray",
                //     "&.Mui-disabled": {
                //       color: "gray !important",
                //     },
                //   },
                // }}
              />
              {/* {errors?.grNo?.message && (
                <p className="text-red-600">{errors.grNo.message}</p>
              )} */}
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Part No"
                {...register("partNo")}
                className="px-0 py-0 focus:outline-none"
                size="small"
                fullWidth
                disabled
                error={!!errors?.partNo}
                helperText={errors.partNo?.message}
                // sx={{
                //   "& .MuiInputBase-root": {
                //     height: isHd ? 30 : 35,
                //   },
                //   "& .MuiInputLabel-root": {
                //     color: "gray",
                //     "&.Mui-disabled": {
                //       color: "gray !important",
                //     },
                //   },
                // }}
              />
              {/* {errors?.partNo?.message && (
                <p className="text-red-600">{errors.partNo.message}</p>
              )} */}
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Batch No"
                {...register("batchNo")}
                className="px-0 py-0 focus:outline-none"
                size="small"
                fullWidth
                disabled
                error={!!errors?.batchNo}
                helperText={errors.batchNo?.message}
                // sx={{
                //   "& .MuiInputBase-root": {
                //     height: isHd ? 30 : 35,
                //   },
                //   "& .MuiInputLabel-root": {
                //     color: "gray",
                //     "&.Mui-disabled": {
                //       color: "gray !important",
                //     },
                //   },
                // }}
              />
              {/* {errors?.batchNo?.message && (
                <p className="text-red-600">{errors.batchNo.message}</p>
              )} */}
            </Grid>
          </GridContainer>

          <GridContainer
            sx={{
              gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr",
            }}
          >
            <Grid item xs={12}>
              <TextField
                label="Description"
                {...register("description")}
                className="px-0 py-0 focus:outline-none"
                size="small"
                fullWidth
                disabled
                error={!!errors?.description}
                helperText={errors.description?.message}
                // sx={{
                //   "& .MuiInputBase-root": {
                //     height: isHd ? 30 : 35,
                //   },
                //   "& .MuiInputLabel-root": {
                //     color: "gray",
                //     "&.Mui-disabled": {
                //       color: "gray !important",
                //     },
                //   },
                //   "& .MuiInputBase-input": {
                //     fontSize: "0.8rem",
                //   },
                // }}
              />
              {/* {errors?.description?.message && (
                <p className="text-red-600">{errors.description.message}</p>
              )} */}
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
                size="small"
                // sx={{
                //   "& .MuiInputBase-root": {
                //     height: isHd ? 30 : 35,
                //   },
                //   "& .MuiInputLabel-root": {
                //     color: "gray",
                //     "&.Mui-disabled": {
                //       color: "gray !important",
                //     },
                //   },
                // }}
              />
              {/* {errors?.dataCode?.message && (
                <p className="text-red-600">{errors.dataCode.message}</p>
              )} */}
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
                defaultValue={0}
                error={updatedQty > maxQuantity || errors?.qty}
                helperText={
                  (updatedQty > maxQuantity && "Exceeding Original Quantity") ||
                  errors?.qty?.message
                }
                size="small"
                // sx={{
                //   "& .MuiInputBase-root": {
                //     height: isHd ? 30 : 35,
                //   },
                //   "& .MuiInputLabel-root": {
                //     color: "gray",
                //     "&.Mui-disabled": {
                //       color: "gray !important",
                //     },
                //   },
                // }}
              />
              {/* {errors?.qty?.message && (
                <p className="text-red-600">{errors.qty.message}</p>
              )} */}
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
                size="small"
                // sx={{
                //   "& .MuiInputBase-root": {
                //     height: isHd ? 30 : 35,
                //   },
                //   "& .MuiInputLabel-root": {
                //     color: "gray",
                //     "&.Mui-disabled": {
                //       color: "gray !important",
                //     },
                //   },
                // }}
              />
              {/* {errors?.oem?.message && (
                <p className="text-red-600">{errors.oem.message}</p>
              )} */}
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
                size="small"
                // sx={{
                //   "& .MuiInputBase-root": {
                //     height: isHd ? 30 : 35,
                //   },
                //   "& .MuiInputLabel-root": {
                //     color: "gray",
                //     "&.Mui-disabled": {
                //       color: "gray !important",
                //     },
                //   },
                //   "& .MuiInputBase-input": {
                //     fontSize: "0.8rem",
                //   },
                // }}
              />
              {/* {errors?.authDistributor?.message && (
                <p className="text-red-600">{errors.authDistributor.message}</p>
              )} */}
            </Grid>
          </GridContainer>

          <div className="flex justify-between items-center mt-1">
            <Button
              variant="outlined"
              type="button"
              onClick={() => setAreEditable((prev) => !prev)}
              className="hover:text-white"
              disabled={!smfigRef || errors?.smfigRefNo}
            >
              Edit Configuration
            </Button>
            {
              <div>
                <Button
                  sx={{ width: "14rem" }}
                  variant="contained"
                  type="submit"
                  // onClick={handleUpdateConfig}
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
      </Card>
      {pcbSide && lineNo && (
        <div
          className={clsx(
            "mt-5  overflow-hidden",
            isHd ? "h-[calc(100vh-45vh)]" : "h-[calc(100vh-49vh)]"
          )}
        >
          <Table
            tableData={tableData}
            tableHeader={tableHeader}
            setCurrTableTabKey={setCurrTableTabKey}
            configDropDownValues={configDropDownValues}
            // setActiveClid={setClId}
            setConfigIdentifier={setConfigIdentifier}
            // setSeqId={setSeqId}
            resetDropdown={resetDropdown}
            activeTabIndex={activeTabIndex}
            setActiveTabIndex={setActiveTabIndex}
          />
        </div>
      )}

      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}
      <AppModal
        message={popupMsg}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
};
export default SMTCE;
