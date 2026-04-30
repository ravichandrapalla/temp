import { yupResolver } from "@hookform/resolvers/yup";
import { styled, useMediaQuery } from "@mui/material";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import {
  getBoxNumber,
  getOperationDetails,
  insertDispatchOPR1,
  isValidSMFIGRefNoByPcbNo,
  validPcbNumber,
} from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { V_DISP_OPR1_Schema } from "../../Schema/finalSchema";
import GetButtons from "../../common/ModalButtons";
import { operatorId } from "../../Schema/baseSchemas";

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr 1fr",
  gridTemplateRows: "1fr",
  gap: "20px",
  columnGap: "30px",
});

const VDISPOPR1 = ({ stepperOptions, activeStep }) => {
  const lastScannedRef = useRef(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [operationId, setOperationId] = useState(null);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [successMessage, setSuccessMessage] = useState({});
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );

  const processId = useSelector((state) => state.productionDetails?.processId);
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );
  const prodId = useSelector(
    (state) => state.productionDetails.productionDetails.activeProcessDetails
  );

  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails,
  } = useSelector((state) => state?.productionDetails?.productionDetails);
  const { stateCode, sbuId } = useSelector((state) => state.login?.login);

  const {
    handleSubmit,
    register,
    formState: { errors, isValid },
    setValue,
    setError,
    watch,
    trigger,
    resetField,
    clearErrors,
  } = useForm({
    resolver: yupResolver(V_DISP_OPR1_Schema),
    defaultValues: {
      confirmTrunk: true,
      trunkSize: 1,
      SMF_IGREF: "",
      boxNo: "",
      pcbNo: "",
      warehouseNo: "",
      remark: "NA",
    },
    mode: "onChange",
  });

  const trunkSize = watch("trunkSize");
  const pcbNo = watch("pcbNo");
  const smfNo = watch("SMF_IGREF");
  const WHNum = watch("warehouseNo");
  const isHd = useMediaQuery("(max-width:1337px)");

  const getBoxNumberFromSMF = async (smfno) => {
    let payload = {
      SMFIGRefNo: smfno,
      prodId,
    };
    try {
      const { data } = await axios.post(getBoxNumber, payload);
      if (data.Status === "OK") {
        setValue("boxNo", data.NewBoxNumber);
        trigger("boxNo");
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
  };

  const validateSMFNo = async (smfno) => {
    try {
      const payload = {
        smfIgRefNo: smfno,
        prodId: productionDetails.activeProcessDetails,
        unitType: ProductionUnitName,
        pcbType: ProductionSubUnitName,
        processCode: activeProcessCode,
      };
      const { data } = await axios.post(isValidSMFIGRefNoByPcbNo, payload);

      if (data.Status == "OK") {
        if (trunkSize > data?.remainingPackageQty) {
          const newState = {
            message: {
              header: "DISPATCH",
              body: `RemainingPackageQty is ${data.remainingPackageQty} for ${smfNo}`,
              buttonCode: 0,
            },
          };

          setPopupMsg(newState);
          setModalOpen(true);
          resetField("SMF_IGREF");
        } else {
          clearErrors("trunkSize");
          getBoxNumberFromSMF(smfno);
        }
      }
    } catch (error) {
      const { msg, msgType } = error.response.data.ShowMessage;
      const newState = {
        message: {
          header: "DISPATCH",
          body: msg,
          buttonCode: msgType,
        },
      };
      resetField("SMF_IGREF");
      setPopupMsg(newState);
      setModalOpen(true);
    }
  };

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

  useEffect(() => {
    if (smfNo && errors.SMF_IGREF === undefined) {
      if (
        /^(.+_.+_.+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]{24}_[0-9]{1,5})|(.+_.+_[0-9]{1,9})$|(\d+-\d+_[0-9]+_[0-9]+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]+_[0-9]+_[0-9]{1,9})|(\d+_[0-9]+_[0-9]+_[0-9]{1,9})$/.test(
          smfNo
        )
      ) {
        validateSMFNo(smfNo);
      } else {
        setValue("boxNo", "");
      }
    } else {
      resetField("boxNo");
    }
  }, [smfNo, errors.SMF_IGREF]);

  useEffect(() => {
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
          currentProcess: stepperOptions.STEPS[activeStep],
        };
        const resp = await axios.post(validPcbNumber, payload);
        if (!resp.data.valid) {
          setError("pcbNo", { type: "custom", message: resp.data.message });
        }
      }
    }
    validatePcbNo();
  }, [pcbNo]);

  const onSubmit = async () => {
    const pcbNos = [];
    pcbNos.push(pcbNo);
    const payload = {
      pcbNos: pcbNos,
      prodId: productionDetails.activeProcessDetails,
      oprnId: operationId,
      trunkSize: Number(trunkSize),
      boxNo: watch("boxNo"),
      smfIgRefNo: smfNo,
      whNo: Number(WHNum),
      operatorId: Number(staffNo),
      prevProcessName: "FQA-OUT",
      currProcessName: "DISP-OPR-1:DISPATCH",
      nextProcessName: "",
      processId: processId,
      processCode: activeProcessCode,
    };

    console.log("Payload -->", payload);

    try {
      const resp = await axios.post(insertDispatchOPR1, payload);
      if (resp.data.Status == "OK") {
        lastScannedRef.current = smfNo;
        setSuccessMessage({ msg: "DISP-OPR-1 Completed Sucessfully" });
        resetField("pcbNo"), resetField("remark");
        validateSMFNo(smfNo);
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

      if (msg.includes("Box number")) {
        resetField("SMF_IGREF");
      }
      setPopupMsg(newState);
      setModalOpen(true);
    }
  };

  return (
    <>
      <div className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780] overflow-y relative w-full px-10 py-8 rounded-lg">
        <div className="flex items-center justify-between w-full relative mb-6 ml-4">
          <div className="absolute left-0 ">
            <h2 variant="h6" className="text-xl self-start">
              {stepperOptions.STEPS[activeStep]}
            </h2>
          </div>
          <div className="text-center flex-1">
            <div>
              <h2 variant="h5" className="text-2xl font-bold go-left">
                DISPATCH OPERATION LOG
              </h2>
            </div>
          </div>
        </div>

        <form className="flex flex-col" onSubmit={handleSubmit(onSubmit)}>
          <GridContainer>
            <Grid item xs={12} color="white" sx={{ marginTop: "1rem" }}>
              <TextField
                label="Trunk Size"
                fullWidth
                sx={{
                  "& .MuiInputBase-root": {
                    height: isHd ? 40 : 45,
                  },
                }}
                variant="outlined"
                type="number"
                {...register("trunkSize")}
                disabled
                error={!!errors.trunkSize}
                helperText={errors.trunkSize?.message}
              />
            </Grid>

            <Grid item xs={12} color="white" sx={{ marginTop: "1rem" }}>
              <TextField
                label="SMF No"
                fullWidth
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
                variant="outlined"
                {...register("SMF_IGREF")}
                error={!!errors.SMF_IGREF}
                helperText={errors.SMF_IGREF?.message}
              />
            </Grid>

            <Grid item xs={12} color="white" sx={{ marginTop: "1rem" }}>
              <TextField
                label="Warehouse No"
                fullWidth
                variant="outlined"
                type="number"
                {...register("warehouseNo")}
                error={!!errors.warehouseNo}
                helperText={errors.warehouseNo?.message}
                onInput={(e) => {
                  let val = e.target.value;
                  if (val === "") return;
                  val = parseInt(val, 10);
                }}
                InputProps={{
                  inputProps: { min: 1, max: 99 },
                  style: { MozAppearance: "textfield" },
                }}
                sx={{
                  "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button":
                    {
                      WebkitAppearance: "none",
                      margin: 0,
                    },
                  "& .MuiInputBase-root": {
                    height: isHd ? 40 : 45,
                  },
                  "& .MuiFormLabel-root": {
                    top: isHd ? "-6px" : "-4px",
                  },
                }}
              />
            </Grid>

            <Grid item xs={12} color="white" sx={{ marginTop: "1rem" }}>
              <TextField
                label="Enter Box No"
                className="text-red-500"
                fullWidth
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
                variant="outlined"
                value={watch("boxNo")}
                {...register("boxNo")}
                error={!!errors.boxNo}
                helperText={errors.boxNo?.message}
                disabled={true}
              />
            </Grid>

            <Grid item xs={12} color="white" sx={{ marginTop: "1rem" }}>
              <TextField
                label={"Enter Unit Number"}
                fullWidth
                sx={{
                  "& .MuiInputBase-root": {
                    height: isHd ? 40 : 45,
                  },
                  "&.Mui-disabled": {
                    color: "gray !important",
                  },
                  "& .MuiFormLabel-root": {
                    top: isHd ? "-6px" : "-4px",
                  },
                  "& .css-16wblaj-MuiInputBase-input-MuiOutlinedInput-input": {
                    height: "-webkit-fill-available",
                  },
                }}
                variant="outlined"
                {...register("pcbNo")}
                disabled={!smfNo && !errors?.SMF_IGREF}
                error={!!errors?.pcbNo}
                helperText={errors.pcbNo?.message}
                inputProps={{ maxLength: 10 }}
                onInput={(e) => {
                  let val = e.target.value.toUpperCase();
                  if (val.length > 10) val = val.slice(0, 10);
                  e.target.value = val;
                }}
              />
            </Grid>

            <Grid item xs={12} color="white" sx={{ marginTop: "1rem" }}>
              <TextField
                label="Remarks"
                className="px-0 py-0 focus:outline-none "
                {...register("remark")}
                error={!!errors.remark}
                helperText={errors.remark?.message}
                fullWidth
                rows={2}
                multiline
              />
            </Grid>
          </GridContainer>

          <div className="mt-5 flex justify-end">
            <p>
              Last Scanned :
              <span className="font-semibold"> {lastScannedRef.current}</span>
            </p>
          </div>
          <div className="flex justify-center items-center mt-6">
            <Button type="submit" variant="contained" disabled={!isValid}>
              Submit
            </Button>
          </div>
        </form>
      </div>

      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}

      <AppModal
        message={popupMsg}
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
        }}
      />
    </>
  );
};

export default VDISPOPR1;
