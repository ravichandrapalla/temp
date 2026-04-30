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
import { WS_CE_Schema } from "../../Schema/finalSchema";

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

const lineOptions = [
  { label: " ", value: "" },
  { label: "Line 1", value: 1 },
  { label: "Line 2", value: 2 },
  { label: "Line 3", value: 3 },
  { label: "Line 4", value: 4 },
  { label: "Line 5", value: 5 },
  { label: "Line 6", value: 6 },
];

const tableHeader = [
  { header: "Facility Line No", accessorKey: "FacilityLineNo" },
  { header: "Loc No", accessorKey: "ItemNo" },
  { header: "Sequence ID", accessorKey: "Seqid" },
  { header: "Part No.", accessorKey: "BELPartNo" },
  { header: "Description", accessorKey: "Description" },
  { header: "Qty On Board", accessorKey: "QtyonBoard" },
  { header: "Quantity", accessorKey: "Qty" },
  { header: "Remaining", accessorKey: "Remaining" },
  { header: "Status", accessorKey: "Status" },
  { header: "SMFigRefNo.", accessorKey: "SMFMainRefNo" },
  { header: "BatchOrLotNo", accessorKey: "BatchOrLotNo" },
  { header: "DateCode", accessorKey: "DateCode" },
  { header: "OEM", accessorKey: "OEM" },
  {
    header: "Supplier_DistributionName",
    accessorKey: "Supplier_DistributionName",
  },
];

const MACE = ({ stepperOptions, activeStep }) => {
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

  const {
    handleSubmit,
    register,
    formState: { errors },
    getValues,
    setValue,
    trigger,
    watch,
    resetField,
    control,
  } = useForm({
    resolver: yupResolver(WS_CE_Schema),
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
    },
    mode: "onChange",
  });
  const pcbSide = watch("pcbSide");
  const smfigRef = watch("smfigRefNo");
  const lineNo = watch("lineNo");
  const updatedQty = watch("qty");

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
        // resetField("smfigRefNo");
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

  async function getSmfigRefData() {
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

  async function getSmfIgDetials() {
    try {
      const payload = {
        sbuId,
        prodId: productionDetails.activeProcessDetails,
        processId,
        lineNo,
        pcbSide,
      };
      const configResp = await axios.post(getConfigDetials, payload);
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
  }

  useEffect(() => {
    if (!lineNo) return;
    getSmfigRefData();
  }, [currTableTabKey, configIdentifier.seqId]);

  useEffect(() => {
    setValue("smfigRefNo", "");
    setTableData({ data: null, columns: null });
    if (!lineNo.toString().trim()) return;
    if (!pcbSide.trim() || !lineNo.toString().trim()) return;

    getSmfIgDetials();

    setActiveTabIndex(0);
  }, [lineNo]);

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
        setSuccessMessage({ msg: "Data Updated Sucessfully" });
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
                MA CONFIGURATION
              </h2>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(handleUpdateConfig)}
          className="flex flex-col gap-6"
        >
          <GridContainer>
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

        {pcbSide && lineNo && (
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
export default MACE;
