import { yupResolver } from "@hookform/resolvers/yup";
import {
  Card,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  styled,
  useMediaQuery,
} from "@mui/material";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import {
  getAllLots,
  getLotOperations,
  getOperationDetails,
  getPcbNoBelongsToLot,
  insert_ft_opr_2,
  validPcbNumber,
} from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { FT_OPR2_Schema } from "../../Schema/finalSchema";
import FTFLCU from "./FT-FLCU";
import Portal from "../../common/PortalComponent";
import GetButtons from "../../common/ModalButtons";

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr 1fr",
  columnGap: "25px",
  rowGap: "35px",
});

const operationStatusOptions = [
  { label: "Pass", value: "P" },
  { label: "Fail", value: "F" },
];

const FTOPR2 = ({ stepperOptions, activeStep }) => {
  const [operationId, setOperationId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState({});
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const lastScannedRef = useRef(null);
  const [submitEnabled, setSubmitEnabled] = useState(false);
  const isHd = useMediaQuery("(max-width:1337px)");
  const [lots, setLots] = useState([]);
  const [operationList, setOperationList] = useState([]);
  const [flcuModel, setFlcuModel] = useState(false);
  const [flcuSucccess, setFlcuSuccess] = useState(false);

  const { stateCode, sbuId } = useSelector((state) => state.login?.login);
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const { ModelId } = useSelector((state) => state?.login?.modelName);

  const {
    productionType: { UnitName: ProductionUnitName, UnitId },
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails,
  } = useSelector((state) => state?.productionDetails?.productionDetails);

  const processId = useSelector((state) => state.productionDetails?.processId);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );

  const isStqcUser = useSelector(
    (state) => state.productionDetails.productionDetails.isStqcUser
  );

  const currentOperation = stepperOptions.STEPS[activeStep];
  const prvOperationType = stepperOptions[currentOperation].PrevProcess;
  const nextOperationType = stepperOptions[currentOperation].NextProcess;

  const formMethods = useForm({
    resolver: yupResolver(FT_OPR2_Schema),
    defaultValues: {
      lotNo: "",
      lotSize: "",
      stageType: "",
      testingFacility: isStqcUser ? "TPE" : "BEL",
      pcbNo: "",
      operationType: "",
      pcbType: ProductionSubUnitName,
      operationStatus: "",
      osd: `LOT: ST: TC:${isStqcUser ? "TPE" : "BEL"}`,
    },
    mode: "onChange",
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    trigger,
    setError,
    setValue,
    getValues,
    reset,
    resetField,
  } = formMethods;

  const pcbNo = watch("pcbNo");
  const operationTypeRef = watch("operationType");
  const osdRef = watch("osd");

  useEffect(() => {
    const payload = {
      prodId: Number(activeProcessDetails),
      unitId: Number(UnitId),
      SbuId: Number(sbuId),
      modelId: Number(ModelId),
    };
    const operationPayload = {
      prodId: Number(activeProcessDetails),
      processCode: "FT",
      isOprOne: false,
    };

    async function getLotDetails() {
      try {
        const { data } = await axios.post(getAllLots, payload);
        if (data.Status === "OK") {
          if (data.data.length > 0) {
            setLots(data.data);
          }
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
        console.log("ERROR while fetching alllots in FT", error);
      }
    }

    async function getOperationsList() {
      try {
        const { data } = await axios.post(getLotOperations, operationPayload);
        if (data.Status === "OK") {
          setOperationList(data.data);
        }
      } catch (error) {
        console.log("ERROR while fetching alllots in FT", error);
      }
    }
    getLotDetails();
    getOperationsList();
  }, []);

  useEffect(() => {
    const lotDetails = lots.find((val) => val.LotNumber === watch("lotNo"));

    if (lotDetails) {
      if (lotDetails.Status == "P") {
        setValue("lotSize", lotDetails.LotSize);
        setValue("stageType", lotDetails.Stage);
        setValue(
          "osd",
          `LOT:${lotDetails.LotNumber} ST:${lotDetails.Stage} TC:${watch(
            "testingFacility"
          )}`
        );
        resetField("pcbNo");
        resetField("operationType");
        resetField("operationStatus");
      } else {
        const statusApproved = lotDetails.Status == "A";
        const newState = {
          message: {
            header: `${stepperOptions.STEPS[activeStep]}`,
            body: `Selected ${lotDetails.LotNumber} is Already ${
              statusApproved ? "Approved" : "Rejected"
            }, Please select different Lot !!`,
            buttonCode: 0,
          },
        };
        setPopupMsg(newState);
        setModalOpen(true);
        reset();
      }
    } else {
      resetField("lotSize");
      resetField("stageType");
      resetField("osd");
    }
  }, [watch("lotNo")]);

  useEffect(() => {
    if (lots.length <= 0) return;
    const lastLotNo = [...lots].reverse()[0]?.LotNumber;
    setValue("lotNo", lastLotNo);
  }, [lots]);

  useEffect(() => {
    resetField("operationType");
    resetField("operationStatus");
    if (!pcbNo) return;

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
          setSubmitEnabled(false);
        } else {
          setSubmitEnabled(true);
          checkPcbNoBelongsToLot();
        }
      } else {
        resetField("operationType");
        resetField("operationStatus");
        setSubmitEnabled(false);
      }
    }

    async function checkPcbNoBelongsToLot() {
      const isValid = await trigger("pcbNo");
      if (pcbNo && isValid) {
        const payload = {
          UniqueItemId: pcbNo,
          lotNumber: watch("lotNo"),
        };
        try {
          const res = await axios.post(getPcbNoBelongsToLot, payload);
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
    }

    validatePcbNo();
  }, [pcbNo]);

  async function getProcessId() {
    if (!operationTypeRef) return;
    try {
      const payload = {
        operationName: operationTypeRef,
      };
      const respOperationDetails = await axios.post(
        getOperationDetails,
        payload
      );

      if (respOperationDetails.data.Status == "OK") {
        const { id } = respOperationDetails.data.data[0];
        setOperationId(id);
      } else {
        modal.show({
          header: "NO OPERATION ID",
          msg: "NO OPERATION ID FOUND FOR THE OPERATION NAME",
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
        setOperationId(null);
      }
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

  useEffect(() => {
    getProcessId();
  }, [operationTypeRef]);

  const handleUserSubmit = async () => {
    const osdPayload = {
      LD: [getValues().osd],
      FLCU: [],
    };
    const payload = {
      uniqueItemId: pcbNo,
      prodId: activeProcessDetails,
      processId: processId,
      inwardInchId: Number(staffNo),
      oprnId: operationId,
      operationStatus: getValues().operationStatus,
      osd: osdPayload,
      processCode: activeProcessCode,
      curProcessName: operationTypeRef,
      prevProcessName: prvOperationType,
      nextProcessName: nextOperationType,
      lotNumber: watch("lotNo"),
      lotSize: Number(watch("lotSize")),
    };

    console.log("payload :", payload);

    try {
      const resp = await axios.post(insert_ft_opr_2, payload);
      if (resp.data.Status == "OK") {
        lastScannedRef.current = pcbNo;
        setSuccessMessage({ msg: "FT-OPR-2 Completed Sucessfully" });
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
      reset();
    }
  };

  const MenuProps = {
    PaperProps: {
      style: {
        maxHeight: 350,
      },
    },
  };

  useEffect(() => {
    setFlcuModel(false);
    if (!operationId) return;
    if (operationTypeRef.includes("FLCU DIAGNOSTICS")) setFlcuModel(true);
  }, [operationTypeRef, operationId]);

  useEffect(() => {
    if (flcuSucccess) {
      setSuccessMessage({
        msg: `FLCU DIAGNOSTICS Completed Successfully`,
      });
      reset();
      setFlcuSuccess(false);
    }
    if (!flcuModel) {
      resetField("operationType");
      return;
    }
  }, [flcuModel, flcuSucccess]);

  return (
    <>
      <Card
        variant="outlined"
        className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780]"
        style={{
          marginTop: "4rem",
          padding: "35px",
          width: "100%",
          position: "relative",
          border: "1px solid #367f5780",
          borderRadius: "8px",
          overflow: "visible",
        }}
      >
        <div className="flex flex-col items-center justify-between w-full relative mb-10 ml-4">
          <div className="absolute left-0 ">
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

        <form
          onSubmit={handleSubmit(handleUserSubmit)}
          className="flex flex-col"
        >
          <GridContainer>
            <Grid
              item
              xs={12}
              sx={{
                "& .MuiInputBase-root": {
                  height: isHd ? 40 : 45,
                },
                "& .MuiFormLabel-root": {
                  top: isHd ? "-6px" : "-4px",
                },
              }}
            >
              <FormControl variant="outlined" fullWidth>
                <InputLabel id="status-id">Select LOT No</InputLabel>
                <Select
                  label="Select an option"
                  {...register("lotNo")}
                  labelId="status-id"
                  id="id-status"
                  value={watch("lotNo")}
                  disabled={lots.length === 0}
                  MenuProps={MenuProps}
                >
                  {lots.length > 0 &&
                    [...lots].reverse().map((val, ind) => (
                      <MenuItem key={ind} value={val.LotNumber}>
                        {val.LotNumber}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>

              {errors?.lotNo?.message && (
                <p className="text-red-600">{errors.lotNo.message}</p>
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
                },
                "& .MuiInputLabel-root": {
                  color: "gray",
                  "&.Mui-disabled": {
                    color: "gray !important",
                  },
                },
              }}
            >
              <TextField
                label="LOT Size"
                {...register("lotSize")}
                value={watch("lotSize")}
                fullWidth
                disabled
              />
              {errors?.lotSize?.message && (
                <p className="text-red-600">{errors.lotSize.message}</p>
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
                },
                "& .MuiInputLabel-root": {
                  color: "gray",
                  "&.Mui-disabled": {
                    color: "gray !important",
                  },
                },
              }}
            >
              <TextField
                label="Select Stage Type"
                {...register("stageType")}
                value={watch("stageType")}
                fullWidth
                disabled
              />
              {errors?.stageType?.message && (
                <p className="text-red-600">{errors.stageType.message}</p>
              )}
            </Grid>

            <Grid
              item
              xs={12}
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
            >
              <TextField
                label="Select Testing Facility"
                {...register("testingFacility")}
                fullWidth
                disabled
              />

              {errors?.testingFacility?.message && (
                <p className="text-red-600">{errors.testingFacility.message}</p>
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
                },
                "& .css-16wblaj-MuiInputBase-input-MuiOutlinedInput-input": {
                  height: "-webkit-fill-available",
                },
              }}
            >
              <TextField
                label="Enter Unit No"
                {...register("pcbNo")}
                fullWidth
                disabled={!watch("lotNo")}
                onChange={(e) => {
                  const inputValue = e.target.value;
                  const upperCasedValue = inputValue.toUpperCase();
                  setValue("pcbNo", upperCasedValue);
                }}
              />
              {errors?.pcbNo?.message && (
                <p className="text-red-600">{errors.pcbNo.message}</p>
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
                },
              }}
            >
              <FormControl variant="outlined" fullWidth>
                <InputLabel id="status-id">Operation Type</InputLabel>
                <Select
                  label="Select an option"
                  {...register("operationType")}
                  labelId="status-id"
                  id="id-status"
                  disabled={!pcbNo || errors.pcbNo}
                  value={operationTypeRef}
                  MenuProps={MenuProps}
                >
                  {operationList?.map((val, ind) => (
                    <MenuItem key={ind} value={val.operationName}>
                      {val.operationName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {errors?.operationType?.message && (
                <p className="text-red-600">{errors.operationType.message}</p>
              )}
            </Grid>

            <Grid
              item
              xs={12}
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
            >
              <TextField
                label="Type"
                {...register("pcbType")}
                fullWidth
                disabled
              />
              {errors?.pcbType?.message && (
                <p className="text-red-600">{errors.pcbType.message}</p>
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
                },
              }}
            >
              <FormControl variant="outlined" fullWidth>
                <InputLabel id="status-id">Operation Status</InputLabel>
                <Select
                  label="Select an option"
                  {...register("operationStatus")}
                  labelId="status-id"
                  id="id-status"
                  disabled={
                    !operationTypeRef || errors.operationType || errors.pcbNo
                  }
                  value={watch("operationStatus")}
                >
                  {operationStatusOptions.map((val) => (
                    <MenuItem key={val.label} value={val.value}>
                      {val.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {errors?.operationStatus?.message && (
                <p className="text-red-600">{errors.operationStatus.message}</p>
              )}
            </Grid>

            <Grid
              item
              xs={12}
              sx={{
                "& .MuiInputBase-root": {
                  height: isHd ? 40 : 45,
                  fontSize: isHd ? "0.9rem" : "1rem",
                },
                "& .MuiInputLabel-root": {
                  color: "gray",
                  "&.Mui-disabled": {
                    color: "gray !important",
                  },
                },
              }}
            >
              <TextField
                label="Enter osd"
                {...register("osd")}
                fullWidth
                disabled
                InputProps={{
                  style: {
                    fontSize: isHd ? "0.8rem" : "0.9rem",
                  },
                }}
              />
              {errors?.osd?.message && (
                <p className="text-red-600">{errors.osd.message}</p>
              )}
            </Grid>
          </GridContainer>

          <div className="mt-4 flex justify-end">
            <p>
              Last Scanned :
              <span className="font-semibold"> {lastScannedRef.current}</span>
            </p>
          </div>

          <div className="flex justify-center items-center mt-6">
            <Button
              variant="contained"
              type="submit"
              disabled={!(pcbNo && submitEnabled && watch("operationStatus"))}
            >
              Submit
            </Button>
          </div>
        </form>

        {successMessage.msg && (
          <MuiCustomSuccessModal message={successMessage} />
        )}

        <AppModal
          message={popupMsg}
          open={modalOpen}
          onClose={() => setModalOpen(false)}
        />
      </Card>

      {flcuModel && (
        <Portal>
          <FTFLCU
            stepperOptions={stepperOptions}
            activeStep={activeStep}
            onClose={() => setFlcuModel(false)}
            operationId={operationId}
            operationName={operationTypeRef}
            lotOsd={osdRef}
            setFlcuSuccess={setFlcuSuccess}
          />
        </Portal>
      )}
    </>
  );
};

export default FTOPR2;
