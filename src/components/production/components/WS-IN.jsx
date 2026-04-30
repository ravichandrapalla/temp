import "../utils/WaveSoldering.css";
import React, { useEffect, useRef, useState } from "react";
import { Button, Card, styled, useMediaQuery } from "@mui/material";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useSelector } from "react-redux";
import * as yup from "yup";
import axios from "axios";
import {
  getpaletteCount,
  insert_insp,
  postInwardOperation,
  validPcbNumber,
} from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { getMenuOptions } from "../../../globals";
import { WS_IN_Schema } from "../../Schema/finalSchema";

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr 1fr",
  columnGap: "25px",
  rowGap: "35px",
});

// const validationSchema = yup.object().shape({
//   singleBoard: yup.boolean(),
//   pcbNo: yup
//     .string()
//     .required("This field is required")
//     .length(10, "Must be exactly 10 characters long")
//     .matches(
//       /^([a-zA-Z]{5}[0-9]{5})$/,
//       "Must start with 5 letters and end with 5 numbers"
//     )
//     .test("valid-pcb-no", "invalid pcb no", (value) => {
//       if (!value) {
//         return false;
//       }
//       const subString = value.substring(2, 4);
//       return subString === "TN" || subString === "MH";
//     }),
//   facilityName: yup.string().required("this input field is needed"),
//   qty: yup.number().required().equals([1], "Quantity must be 1"),
//   inwardReason: yup.string().required("This field is needed"),
//   // operatorId: yup.string().required("this field is needed"),
//   // inwardRemarks: yup.string().required("this field is needed"),
//   pcbType: yup.string().required("this field is needed"),
//   // operationStatus: yup.string().required("status is required"),
//   // operation: yup.string().nullable(),
// });

const WSIN = ({ stepperOptions, activeStep }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState({});
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const lastScannedRef = useRef(null);
  const [submitEnabled, setSubmitEnabled] = useState(false);
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const processId = useSelector((state) => state.productionDetails?.processId);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );
  const stateCode = useSelector((state) => state.login?.login?.stateCode);
  const isHd = useMediaQuery("(max-width:1337px)");
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );
  const currUserRoles = useSelector((state) => state?.login?.user?.Roles);

  const { productionType, unitType } = useSelector(
    (state) => state?.productionDetails?.productionDetails
  );

  const selectUnit = useSelector(
    (state) =>
      state?.productionDetails?.productionDetails?.productionType.UnitName
  );
  const productionSubType = useSelector(
    (state) =>
      state?.productionDetails?.productionDetails?.productionSubType?.UnitName
  );

  const currentOperation = stepperOptions.STEPS[activeStep];
  const {
    Process: currProcessName,
    PrevProcess: prevProcessName,
    NextProcess: nextProcessName,
    MainProcess: processCode,
  } = stepperOptions[currentOperation];

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    trigger,
    setValue,
    setError,
    watch,
  } = useForm({
    resolver: yupResolver(WS_IN_Schema),
    defaultValues: {
      singleBoard: false,
      pcbNo: "",
      facilityName: stepperOptions.STEPS[activeStep],
      qty: 1,
      inwardReason: "NA",
      inwardRemarks: "PASS",
      operatorId: staffNo,
      pcbType: productionSubType,
      // operationStatus: "NA",
      // operation: "",
    },
    mode: "onChange",
  });

  const pcbNo = watch("pcbNo");
  const singleBoard = watch("singleBoard");

  const shouldHideGrid =
    (selectUnit === "UNIT-CU" &&
      (productionSubType === "PCB-CU-LOGIC" ||
        productionSubType === "PCB-CU-INTERFACE")) ||
    (selectUnit === "UNIT-BU" &&
      (productionSubType === "PCB-BU-LOGIC" ||
        productionSubType === "PCB-BU-INTERFACE")) ||
    (selectUnit === "UNIT-VVPAT" &&
      (productionSubType === "PCB-VVPAT-LOGIC" ||
        productionSubType === "PCB-VVPAT-INTERFACE"));

  useEffect(() => {
    if (!pcbNo) return;
    async function validatePcbNo() {
      const isValid = await trigger("pcbNo");
      if (pcbNo && isValid) {
        const unit = productionSubType.split("-")[1].charAt(0);
        const payload = {
          reqno: pcbNo,
          prodId: productionDetails.activeProcessDetails,
          stateCode,
          unitType: unit,
          sbuId,
        };
        const resp = await axios.post(validPcbNumber, payload);
        if (!resp.data.valid) {
          setError("pcbNo", { type: "custom", message: resp.data.message });
        } else {
          postData();
        }
      }
    }

    validatePcbNo();
  }, [pcbNo]);

  useEffect(() => {
    async function getPaletteCount() {
      try {
        const payload = {
          unitType: productionType?.UnitName?.split("-")[1],
          pcbType: productionSubType?.split("-")[2],
          processCode: processCode,
          single: watch("singleBoard"),
        };
        const { data } = await axios.post(getpaletteCount, payload);
        // const { data } = await axios.get(
        //   `${getpaletteCount}?unitType=${
        //     productionType?.UnitName?.split("-")[1]
        //   }&pcbType=${
        //     productionSubType?.split("-")[2]
        //   }&processCode=${processCode}&single=${watch("singleBoard")}`
        // );

        setValue("qty", data?.data?.paletteCount);
      } catch (error) {
        console.log(error);
      }
    }
    getPaletteCount();
  }, [watch("singleBoard")]);

  const postData = async () => {
    const {
      singleBoard,
      pcbNo,
      facilityName,
      qty,
      inwardReason,
      inwardRemarks,
      operatorId,
      pcbType,
    } = watch();
    const processes = Object.keys(
      getMenuOptions(productionType.UnitName, productionSubType, currUserRoles)
    );
    const isSingleProcess = processes.length === 1 && processes.includes("WS");

    const payload = {
      uniqueItemId: pcbNo,
      processId: processId,
      sbuId,
      prodId: productionDetails.activeProcessDetails,
      inwardInchId: Number(operatorId),
      inwardStatus: "P",
      inwardRemarks,
      processCode: processCode,
      curProcessName: currProcessName,
      prevProcessName: prevProcessName || "NA",
      nextProcessName,
      isSingleBoard: shouldHideGrid ? singleBoard : true,
      isSingleProcess,
      config: {
        unitType: productionType?.UnitName?.split("-")[1],
        pcbType: productionSubType?.split("-")[2],
        stateCode: stateCode,
        unitPcbType: productionSubType?.includes("-")
          ? productionSubType?.split("-")[1].charAt(0)
          : productionSubType?.charAt(0),
      },
    };

    console.log("payload W-In", payload);

    try {
      const resp = await axios.post(postInwardOperation, payload);
      if (resp.data.Status == "OK") {
        lastScannedRef.current = pcbNo;
        setSuccessMessage({ msg: "Submitted Successfully" });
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
      reset({
        singleBoard: watch("singleBoard"),
        pcbNo: "",
        qty: 1,
        facilityName: stepperOptions.STEPS[activeStep],
        inwardReason: "NA",
        inwardRemarks: "NA",
        operatorId: staffNo,
        pcbType: productionSubType,
      });
    }
  };

  return (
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
      <div className="flex items-center justify-between w-full relative mb-10 ml-4">
        <div className="w-[100px] absolute left-0 ">
          <h2 variant="h6" className="text-xl self-start">
            {stepperOptions.STEPS[activeStep]}
          </h2>
        </div>
        <div className="text-center flex-1">
          <div>
            <h2 variant="h5" className="text-2xl go-left font-bold">
              FACILITY INWARD LOG
            </h2>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(postData)} className="flex flex-col">
        <GridContainer>
          {shouldHideGrid && (
            <Grid item xs={12} sm={6} md={4}>
              <div className="mt-2 w-full flex justify-evenly">
                <label>
                  <input
                    type="checkbox"
                    className="w-[20px] m-0 p-0"
                    {...register("singleBoard")}
                  />
                  <span className="text-[17px]">Single Board</span>
                </label>
              </div>
            </Grid>
          )}

          <Grid item xs={12}>
            <TextField
              label="Enter PCB No"
              {...register("pcbNo")}
              className="px-0 py-0 focus:outline-none"
              fullWidth
              onChange={(e) => {
                const inputValue = e.target.value;
                const upperCasedValue = inputValue.toUpperCase();
                setValue("pcbNo", upperCasedValue);
              }}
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
            />
            {errors?.pcbNo?.message && (
              <p className="text-red-600">{errors.pcbNo.message}</p>
            )}
          </Grid>

          <Grid item xs={12}>
            <TextField
              label="Enter Quantity"
              {...register("qty")}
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
            />
            {errors?.qty?.message && (
              <p className="text-red-600">{errors.qty.message}</p>
            )}
          </Grid>

          <Grid item xs={12}>
            <TextField
              label="Facility Name"
              {...register("facilityName")}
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
            />
            {errors?.facilityName?.message && (
              <p className="text-red-600">{errors.facilityName.message}</p>
            )}
          </Grid>

          <Grid item xs={12}>
            <TextField
              label="Enter Inward Reason"
              {...register("inwardRemarks")}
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
            />

            {errors?.inwardRemarks?.message && (
              <p className="text-red-600">{errors.inwardRemarks.message}</p>
            )}
          </Grid>

          <Grid item xs={12}>
            <TextField
              label="Operator ID"
              {...register("operatorId")}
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
            />
            {errors?.operatorId?.message && (
              <p className="text-red-600">{errors.operatorId.message}</p>
            )}
          </Grid>

          <Grid item xs={12}>
            <TextField
              label="Remarks"
              {...register("inwardRemarks")}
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
            />

            {errors?.inwardRemarks?.message && (
              <p className="text-red-600">{errors.inwardRemarks.message}</p>
            )}
          </Grid>

          <Grid item xs={12}>
            <TextField
              label="Type"
              {...register("pcbType")}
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
            />
            {errors?.pcbType?.message && (
              <p className="text-red-600">{errors.pcbType.message}</p>
            )}
          </Grid>
        </GridContainer>
        <div className="mt-5 flex justify-end">
          <p>
            Last Scanned :
            <span className="font-semibold"> {lastScannedRef.current}</span>
          </p>
        </div>
        <div className="flex justify-center items-center mt-6">
          <Button
            variant="contained"
            type="button"
            disabled={!pcbNo || errors?.pcbNo}
          >
            Submit
          </Button>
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

export default WSIN;
