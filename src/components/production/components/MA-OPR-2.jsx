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
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  getOperationDetails,
  isValidUadmNumber,
  postOperationTwo,
  validPcbNumber,
} from "../../../utils/url";
import { useSelector } from "react-redux";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import GetButtons from "../../common/ModalButtons";

const formSchema = yup.object({
  // pcbSide: yup.string().required("This field is required"),

  uadmNo: yup
    .string()
    .required("This field is required")
    .matches(
      /^([A-Z]{5}[0-9]{5})$/,
      "Invalid format, Must start with 5 letters and end with 5 numbers",
    )
    .test("first-char", "Invalid Unit Code", function (value) {
      if (!value) return false;
      const { options } = this;
      const firstChar = value[0];
      const unitCode = options.context?.ProductionUnitName.split("-")[1][0];
      return firstChar === unitCode;
    })
    .test("second-and-third-chars", "Invalid State Code", function (value) {
      if (!value) return false;
      const { options } = this;
      const secondAndThirdChars = value.substring(1, 3);
      return secondAndThirdChars === options.context?.stateCode;
    })
    .test("fourth-and-fifth-chars", "Invalid PCB No Series", (value) => {
      if (!value) return false;
      const fourthAndFifthChars = value.substring(3, 5);
      return /^[A-Z]+$/.test(fourthAndFifthChars);
    }),
  operationType: yup.string().required("This field is required"),
  type: yup.string().required("This field is required"),
  operationStatus: yup.string().required("This field is required"),
  // operation: yup.string().required("This field is required"),
  topGridNo: yup.string().when("$pcbType", {
    is: false,
    then: (s) =>
      s
        .required("This field is required")
        .matches(
          /^([A-Z]{5}[0-9]{5})$/,
          "Invalid format, Must start with 5 letters and end with 5 numbers",
        )
        .test("first-char", "Invalid Unit Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const firstChar = value[0];
          const unitCode = options.context?.ProductionUnitName.split("-")[1][0];
          return firstChar === unitCode;
        })
        .test("second-and-third-chars", "Invalid State Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const secondAndThirdChars = value.substring(1, 3);
          return secondAndThirdChars === options.context?.stateCode;
        })
        .test("fourth-and-fifth-chars", "Invalid PCB No Series", (value) => {
          if (!value) return false;
          const fourthAndFifthChars = value.substring(3, 5);
          return /^[A-Z]+$/.test(fourthAndFifthChars);
        }),
    otherwise: (s) => s.notRequired(),
  }),
  bottomGridNo: yup.string().when("$pcbType", {
    is: false,
    then: (s) =>
      s
        .required("This field is required")
        .matches(
          /^([A-Z]{5}[0-9]{5})$/,
          "Invalid format, Must start with 5 letters and end with 5 numbers",
        )
        .test("first-char", "Invalid Unit Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const firstChar = value[0];
          const unitCode = options.context?.ProductionUnitName.split("-")[1][0];
          return firstChar === unitCode;
        })
        .test("second-and-third-chars", "Invalid State Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const secondAndThirdChars = value.substring(1, 3);
          return secondAndThirdChars === options.context?.stateCode;
        })
        .test("fourth-and-fifth-chars", "Invalid PCB No Series", (value) => {
          if (!value) return false;
          const fourthAndFifthChars = value.substring(3, 5);
          return /^[A-Z]+$/.test(fourthAndFifthChars);
        }),
    otherwise: (s) => s.notRequired(),
  }),
  unitNo: yup.string().when("$pcbType", {
    is: true,
    then: (s) =>
      s
        .required("This field is required")
        .matches(
          /^([A-Z]{5}[0-9]{5})$/,
          "Invalid format, Must start with 5 letters and end with 5 numbers",
        )
        .test("first-char", "Invalid Unit Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const firstChar = value[0];
          const unitCode = options.context?.ProductionUnitName.split("-")[1][0];
          return firstChar === unitCode;
        })
        .test("second-and-third-chars", "Invalid State Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const secondAndThirdChars = value.substring(1, 3);
          return secondAndThirdChars === options.context?.stateCode;
        })
        .test("fourth-and-fifth-chars", "Invalid PCB No Series", (value) => {
          if (!value) return false;
          const fourthAndFifthChars = value.substring(3, 5);
          return /^[A-Z]+$/.test(fourthAndFifthChars);
        }),
    otherwise: (s) => s.notRequired(),
  }),
  interfaceNo: yup.string().when("$pcbType", {
    is: true,
    then: (s) =>
      s
        .required("This field is required")
        .matches(
          /^([A-Z]{5}[0-9]{5})$/,
          "Invalid format, Must start with 5 letters and end with 5 numbers",
        )
        .test("first-char", "Invalid Unit Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const firstChar = value[0];
          const unitCode = options.context?.ProductionUnitName.split("-")[1][0];
          return firstChar === unitCode;
        })
        .test("second-and-third-chars", "Invalid State Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const secondAndThirdChars = value.substring(1, 3);
          return secondAndThirdChars === options.context?.stateCode;
        })
        .test("fourth-and-fifth-chars", "Invalid PCB No Series", (value) => {
          if (!value) return false;
          const fourthAndFifthChars = value.substring(3, 5);
          return /^[A-Z]+$/.test(fourthAndFifthChars);
        }),
    otherwise: (s) => s.notRequired(),
  }),
  dcNo: yup.string().when("$pcbName", {
    is: true,
    then: (s) =>
      s
        .required("This field is required")
        .matches(
          /^([A-Z]{5}[0-9]{5})$/,
          "Invalid format, Must start with 5 letters and end with 5 numbers",
        )
        .test("second-and-third-chars", "Invalid State Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const secondAndThirdChars = value.substring(1, 3);
          return secondAndThirdChars === options.context?.stateCode;
        })
        .test("fourth-and-fifth-chars", "Invalid PCB No Series", (value) => {
          if (!value) return false;
          const fourthAndFifthChars = value.substring(3, 5);
          return /^[A-Z]+$/.test(fourthAndFifthChars);
        }),
    otherwise: (s) => s.notRequired(),
  }),
});

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr 1fr",
  columnGap: "25px",
  rowGap: "35px",
});

const statusOptions = [
  // { label: "", value: "" },
  // { label: "Rejected", value: "R" },
  // { label: "Failed", value: "F" },
  { label: "Pass", value: "P" },
];

const MAOPR2 = ({ stepperOptions, activeStep }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [successMessage, setSuccessMessage] = useState({});
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode,
  );
  const [operationId, setOperationId] = useState(null);
  const [backendValidated, setBackendValidated] = useState({
    uadmNo: false,
    unitNo: false,
    interfaceNo: false,
    topGridNo: false,
    bottomGridNo: false,
    dcNo: false,
  });

  const lastScannedRef = useRef(null);
  const stateCode = useSelector((state) => state.login?.login?.stateCode);

  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails,
  );

  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
  } = useSelector((state) => state?.productionDetails?.productionDetails);
  const { sbuId, prodYear } = useSelector((state) => state?.login?.login);
  const { productionSubType, productionType } = productionDetails;
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const processId = useSelector((state) => state.productionDetails?.processId);
  const [isBackendValid, setIsBackendValid] = useState(false);

  const isHd = useMediaQuery("(max-width:1337px)");
  const currentOperation = stepperOptions.STEPS[activeStep];

  const {
    Process: currProcessName,
    // PrevProcess: prevProcessName,
    // NextProcess: nextProcessName,
    // MainProcess: processCode,
  } = stepperOptions[currentOperation];
  const {
    handleSubmit,
    register,
    formState: { errors, isValid },
    setValue,
    reset,
    watch,
    setError,
    resetField,
    trigger,
  } = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      uadmNo: "",
      // pcbSide: "T",
      operationType: currProcessName,
      type: productionSubType.UnitName,
      operationStatus: "P",
      operation: "NA",
      unitNo: "",
      interfaceNo: "",
      topGridNo: "",
      bottomGridNo: "",
      dcNo: "",
      printerModule: "NA",
    },
    mode: "onChange",
    context: {
      ProductionUnitName: ProductionUnitName,
      stateCode: stateCode,
      pcbType: productionSubType?.UnitName?.includes("UNIT") ? true : false,
      pcbName: productionSubType?.UnitName.includes("PM"),
      interfaceBackendValid: true,
      uadmBackendValid: true,
      tgBackendValid: true,
      bgBackendValid: true,
    },
  });

  const topGridValue = watch("topGridNo");
  const bottomGridValue = watch("bottomGridNo");
  const interfaceNo = watch("interfaceNo");
  const unitNo = watch("unitNo");
  // const pcbNoRef = watch("pcbNo");
  // const pcbSide = watch("pcbSide");
  // const operationStatus = watch("operationStatus");

  const { uadmNo, operationStatus, dcNo } = watch();

  // const applicableOperationType =
  //   pcbSide === "T"
  //     ? "WS-OPR-2:WS AOI-TOP"
  //     : pcbSide === "B"
  //     ? "WS-OPR-2:WS AOI-BOTTOM"
  //     : "";

  // const pcbSideDefaultFill = productionSubType?.UnitName.includes("LOGIC")
  //   ? ""
  //   : "T";

  useEffect(() => {
    if (productionSubType?.UnitName.includes("UNIT")) return;
    if (!uadmNo) return;
    async function validatePcbNo() {
      const isValid = await trigger("uadmNo");
      if (uadmNo && isValid) {
        const unit = ProductionUnitName.split("-")[1].charAt(0);
        const payload = {
          reqno: uadmNo,
          prodId: productionDetails.activeProcessDetails,
          stateCode: stateCode,
          unitType: unit,
          sbuId,
        };

        try {
          const resp = await axios.post(validPcbNumber, payload);
          if (!resp.data.valid) {
            setError("uadmNo", { type: "custom", message: resp.data.message });
            // resetField("operationStatus");
            setBackendValidated((prev) => ({ ...prev, uadmNo: false }));
          } else if (resp.data.valid) {
            setBackendValidated((prev) => ({ ...prev, uadmNo: true }));
          }
        } catch (error) {
          console.log(error);
        }
      }
    }
    validatePcbNo();
  }, [uadmNo]);

  useEffect(() => {
    resetField("topGridNo");
    resetField("bottomGridNo");

    if (!productionSubType?.UnitName.includes("UNIT")) return;
    if (!uadmNo) return;

    async function validatePcbNo() {
      const isValid = await trigger("uadmNo");
      if (uadmNo && isValid) {
        // const pcbType = productionSubType.UnitName;
        // const pcbType = "PCB-CU-LOGIC";
        const pcbType =
          productionSubType.UnitName.split("-").length === 3
            ? productionSubType.UnitName.split("-")
                .map((o, i) => {
                  if (i == 2) {
                    return "LOGIC";
                  }
                  return o;
                })
                .join("-")
            : // : productionSubType.UnitName.concat("-LOGIC");
              productionSubType?.UnitName?.split("-")
                .map((o, i) => {
                  if (i === 0) {
                    return "PCB";
                  }
                  return o;
                })
                .concat("LOGIC")
                .join("-");
        const currentOperation = stepperOptions.STEPS[activeStep];
        const {
          Process: currProcessName,
          // PrevProcess: prevProcessName,
          // NextProcess: nextProcessName,
          // MainProcess: processCode,
        } = stepperOptions[currentOperation];
        const currentField = "UADM";

        try {
          const payload = {
            uadmNumber: uadmNo,
            stateCode: stateCode,
            unitType: productionType.UnitName,
            sbuId,
            pcbType,
            currentProcess: currProcessName,
            currentField,
          };
          const resp = await axios.post(isValidUadmNumber, payload);
          if (!resp.data.valid) {
            setError("uadmNo", {
              type: "required",
              message: resp.data.message,
            });
            setBackendValidated((prev) => ({ ...prev, uadmNo: false }));
            resetField("topGridNo");
            resetField("bottomGridNo");
          } else if (resp.data.valid) {
            setBackendValidated((prev) => ({ ...prev, uadmNo: true }));
          }
        } catch (error) {
          console.log(error);
        }
      }
    }

    validatePcbNo();
  }, [uadmNo]);

  useEffect(() => {
    if (!productionSubType?.UnitName.includes("UNIT")) return;
    if (!interfaceNo) return;

    async function validatePcbNo() {
      const isValid = await trigger("interfaceNo");
      if (interfaceNo && isValid) {
        // const pcbType = productionSubType.UnitName;
        const pcbType =
          productionSubType.UnitName.split("-").length === 3
            ? productionSubType.UnitName?.split("-")
                .map((o, i) => {
                  if (i == 2) {
                    return "INTERFACE";
                  }
                  return o;
                })
                .join("-")
            : // : productionSubType.UnitName.concat("-LOGIC");
              productionSubType?.UnitName?.split("-")
                .map((o, i) => {
                  if (i === 0) {
                    return "PCB";
                  }
                  return o;
                })
                .concat("INTERFACE")
                .join("-");
        // const pcbType = "PCB-CU-INTERFACE";
        const currentOperation = stepperOptions.STEPS[activeStep];
        const {
          Process: currProcessName,
          // PrevProcess: prevProcessName,
          // NextProcess: nextProcessName,
          // MainProcess: processCode,
        } = stepperOptions[currentOperation];
        const currentField = "NONUADM";
        setIsBackendValid(false);
        try {
          const payload = {
            uadmNumber: interfaceNo,
            stateCode: stateCode,
            unitType: productionType.UnitName,
            sbuId,
            pcbType,
            currentProcess: currProcessName,
            currentField,
          };
          const resp = await axios.post(isValidUadmNumber, payload);
          if (!resp.data.valid) {
            console.log("Not cominggggg");
            setError("interfaceNo", {
              type: "custom",
              message: resp.data.message,
            });
            setBackendValidated((prev) => ({ ...prev, interfaceNo: false }));
          } else if (resp.data.valid) {
            setBackendValidated((prev) => ({ ...prev, interfaceNo: true }));
            setIsBackendValid(true);
          }
        } catch (error) {
          console.log(error);
        }
      }
    }

    validatePcbNo();
  }, [interfaceNo]);

  useEffect(() => {
    resetField("uadmNo");
    resetField("interfaceNo");
    if (!unitNo) return;

    async function validatePcbNo() {
      const isValid = await trigger("unitNo");
      if (unitNo && isValid) {
        const unit = ProductionUnitName.split("-")[1].charAt(0);

        const payload = {
          reqno: unitNo,
          prodId: productionDetails.activeProcessDetails,
          stateCode: stateCode,
          unitType: unit,
          sbuId,
        };

        try {
          const resp = await axios.post(validPcbNumber, payload);
          if (!resp.data.valid) {
            setError("unitNo", { type: "custom", message: resp.data.message });
            // resetField("operationStatus");
            setBackendValidated((prev) => ({ ...prev, unitNo: false }));
            resetField("uadmNo");
            resetField("interfaceNo");
          } else if (resp.data.valid) {
            setBackendValidated((prev) => ({ ...prev, unitNo: true }));
          }
        } catch (error) {
          console.log(error);
        }
      }
    }

    validatePcbNo();
  }, [unitNo]);

  useEffect(() => {
    if (!productionSubType?.UnitName.includes("PM")) return;
    if (!dcNo) return;

    async function validateDcNo() {
      const isValid = await trigger("dcNo");
      if (dcNo && isValid) {
        const pcbType = productionSubType.UnitName;
        // const pcbType =
        //   productionSubType.UnitName.split("-").length === 3
        //     ? productionSubType.UnitName.split("-")
        //         .map((o, i) => {
        //           if (i == 2) {
        //             return "INTERFACE";
        //           }
        //           return o;
        //         })
        //         .join("-")
        //     : // : productionSubType.UnitName.concat("-LOGIC");
        //       productionSubType?.UnitName?.split("-")
        //         .map((o, i) => {
        //           if (i === 0) {
        //             return "PCB";
        //           }
        //           return o;
        //         })
        //         .concat("INTERFACE")
        //         .join("-");
        // const pcbType = "PCB-CU-INTERFACE";
        const currentOperation = stepperOptions.STEPS[activeStep];
        const {
          Process: currProcessName,
          // PrevProcess: prevProcessName,
          // NextProcess: nextProcessName,
          // MainProcess: processCode,
        } = stepperOptions[currentOperation];
        const currentField = "dcNo";

        try {
          const payload = {
            uadmNumber: dcNo,
            stateCode: stateCode,
            unitType: ProductionUnitName,
            sbuId,
            pcbType,
            currentProcess: currProcessName,
            currentField,
          };
          const resp = await axios.post(isValidUadmNumber, payload);
          if (!resp.data.valid) {
            setError("dcNo", {
              type: "required",
              message: resp.data.message,
            });
            setBackendValidated((prev) => ({ ...prev, dcNo: false }));
          } else if (resp.data.valid) {
            setBackendValidated((prev) => ({ ...prev, dcNo: true }));
          }
        } catch (error) {
          console.log(error);
        }
      }
    }

    validateDcNo();
  }, [dcNo]);

  const postData = async () => {
    const {
      uadmNo,
      operationStatus,
      operation,
      topGridNo,
      bottomGridNo,
      interfaceNo,
      unitNo,
      dcNo,
    } = watch();
    const currentOperation = stepperOptions.STEPS[activeStep];
    const {
      Process: currProcessName,
      PrevProcess: prevProcessName,
      NextProcess: nextProcessName,
      MainProcess: processCode,
    } = stepperOptions[currentOperation];

    const payload = {
      uniqueItemId: productionSubType?.UnitName.includes("UNIT")
        ? unitNo
        : uadmNo,
      processId: processId,
      prodId: productionDetails.activeProcessDetails,
      sbuId,
      operationId: operationId,
      operatorId: Number(staffNo),
      operationStatus: operationStatus,
      osd: productionSubType?.UnitName?.includes("UNIT")
        ? `UADM:${uadmNo} INTERFACE:${interfaceNo} PY:${prodYear}`
        : !productionSubType?.UnitName?.includes("PM")
          ? `TG:${topGridNo} BG:${bottomGridNo} PY:${prodYear}`
          : `DC:${dcNo} PY:${prodYear}`,
      processCode: activeProcessCode,
      prevProcessName: prevProcessName,
      curProcessName: currProcessName,
      nextProcessName: nextProcessName,
      pcbSide: "T",
      config: {
        pcbType: productionSubType?.UnitName,
        unitType: productionType.UnitName,
        stateCode: stateCode,
        unitPcbType: productionSubType?.UnitName.includes("-")
          ? productionSubType?.UnitName.split("-")[1].charAt(0)
          : productionSubType?.UnitName.charAt(0),
      },
    };

    try {
      console.log("Payload :", payload);

      const resp = await axios.post(postOperationTwo, payload);
      if (resp.data.Status == "OK") {
        lastScannedRef.current = productionSubType?.UnitName.includes("UNIT")
          ? unitNo
          : uadmNo;
        setSuccessMessage({ msg: "Operation Sucessfully completed" });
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

  useEffect(() => {
    async function getProcessId() {
      const currentOperation = stepperOptions.STEPS[activeStep];
      const processName = stepperOptions[currentOperation].Process;
      const params = {
        operationName: watch("operationType"),
      };
      try {
        const respOperationDetails = await axios.post(
          getOperationDetails,
          params,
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

  const handleOnSubmit = () => {
    postData();
  };

  useEffect(() => {
    if (!topGridValue) return;

    const validateTopGridNo = async () => {
      const isValid = await trigger("topGridNo");
      if (!isValid) return;

      const pcbType = productionSubType.UnitName.split("-")
        .map((o, i) => {
          if (i == 2) {
            return "TG";
          }
          return o;
        })
        .join("-");
      // const pcbType = "PCB-CU-TG".split("-")[2];
      const currentOperation = stepperOptions.STEPS[activeStep];
      const {
        Process: currProcessName,
        // PrevProcess: prevProcessName,
        // NextProcess: nextProcessName,
        // MainProcess: processCode,
      } = stepperOptions[currentOperation];
      const currentField = "TG";

      try {
        const payload = {
          uadmNumber: watch("topGridNo"),
          stateCode: stateCode,
          unitType: productionType.UnitName,
          sbuId,
          pcbType,
          currentProcess: currProcessName,
          currentField,
        };
        const resp = await axios.post(isValidUadmNumber, payload);
        if (!resp.data.valid) {
          setError("topGridNo", {
            type: "required",
            message: resp.data.message,
          });
          setBackendValidated((prev) => ({ ...prev, topGridNo: false }));
        } else if (resp.data.valid) {
          setBackendValidated((prev) => ({ ...prev, topGridNo: true }));
        }
      } catch (error) {
        console.log(error);
      }
    };

    validateTopGridNo();
  }, [topGridValue]);

  useEffect(() => {
    if (!bottomGridValue) return;

    const validateBottomGridNo = async () => {
      const isValid = await trigger("bottomGridNo");
      if (!isValid) return;

      // const pcbType = productionSubType.UnitName;

      const pcbType = productionSubType.UnitName.split("-")
        .map((o, i) => {
          if (i == 2) {
            return "BG";
          }
          return o;
        })
        .join("-");
      // const pcbType = "PCB-CU-BG";
      const currentOperation = stepperOptions.STEPS[activeStep];
      const {
        Process: currProcessName,
        // PrevProcess: prevProcessName,
        // NextProcess: nextProcessName,
        // MainProcess: processCode,
      } = stepperOptions[currentOperation];
      const currentField = "BG";
      setIsBackendValid(false);
      try {
        const payload = {
          uadmNumber: watch("bottomGridNo"),
          stateCode: stateCode,
          unitType: productionType.UnitName,
          sbuId,
          pcbType,
          currentProcess: currProcessName,
          currentField,
        };
        const resp = await axios.post(isValidUadmNumber, payload);
        if (!resp.data.valid) {
          setError("bottomGridNo", {
            type: "custom",
            message: resp.data.message,
          });
          setBackendValidated((prev) => ({ ...prev, bottomGridNo: false }));
        } else if (resp.data.valid) {
          setBackendValidated((prev) => ({ ...prev, bottomGridNo: true }));
          setIsBackendValid(true);
        }
      } catch (error) {
        console.log(error);
      }
    };

    validateBottomGridNo();
  }, [bottomGridValue]);

  useEffect(() => {
    console.log("backendValidated", backendValidated);
    const valid = !productionSubType?.UnitName?.includes("UNIT");
    if (valid && (!uadmNo || !bottomGridValue || !topGridValue)) {
      return;
    } else if (!valid && (!unitNo || !uadmNo || !interfaceNo)) {
      return;
    }

    async function autoSubmit() {
      const filtered = Object.keys(backendValidated)
        .filter((key) => {
          if (productionSubType?.UnitName.includes("UNIT")) {
            if (key === "unitNo" || key == "uadmNo" || key == "interfaceNo") {
              return true;
            }
            return false;
          } else if (productionSubType?.UnitName.includes("LOGIC")) {
            if (
              key === "uadmNo" ||
              key == "topGridNo" ||
              key == "bottomGridNo"
            ) {
              return true;
            }
            return false;
          }
        })
        .every((filteredKey) => backendValidated[filteredKey]);

      console.log("filtered", filtered);

      if (filtered) {
        console.log("AUTOSUBMIT PERFECT");
        handleSubmit(handleOnSubmit)();
        setBackendValidated({
          uadmNo: false,
          unitNo: false,
          interfaceNo: false,
          topGridNo: false,
          bottomGridNo: false,
          dcNo: false,
        });
        // handleSubmit(handleOnSubmit)();
        return;
      }
    }

    autoSubmit();
  }, [
    uadmNo,
    topGridValue,
    bottomGridValue,
    interfaceNo,
    dcNo,
    unitNo,
    backendValidated,
  ]);

  // useEffect(() => {
  //   if (pcbSideDefaultFill) {
  //     setValue("pcbSide", "T");
  //   } else {
  //     setValue("pcbSide", "");
  //   }
  // }, [pcbSideDefaultFill]);

  return (
    <Card
      variant="outlined"
      className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780] w-full"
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
        <div className="w-[200px] absolute left-0 ">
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

      <form onSubmit={handleSubmit(handleOnSubmit)} className="flex flex-col">
        <GridContainer>
          {!productionSubType?.UnitName.includes("PM") && (
            <Grid
              item
              xs={12}
              sm={6}
              md={4}
              order={productionSubType?.UnitName.includes("UNIT") ? 4 : 1}
            >
              <TextField
                label="Enter UADM No"
                {...register("uadmNo")}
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
                disabled={
                  productionSubType?.UnitName.includes("UNIT") &&
                  (!watch("unitNo") || errors?.unitNo)
                }
                onChange={(e) => {
                  setValue("uadmNo", e.target.value.toUpperCase().trim());
                }}
                error={!!errors?.uadmNo}
                helperText={errors?.uadmNo?.message}
              />
              {/* {errors?.pcbNo?.message && (
              <p className="text-red-600">{errors?.pcbNo.message}</p>
            )} */}
            </Grid>
          )}

          <Grid item xs={12} sm={6} md={4} order={2}>
            <TextField
              label="Operation Type"
              {...register("operationType")}
              // value={applicableOperationType}
              fullWidth
              disabled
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
            />
            {errors?.operationType?.message && (
              <p className="text-red-600">{errors?.operationType?.message}</p>
            )}
          </Grid>

          <Grid item xs={12} sm={6} md={4} order={3}>
            <TextField
              label="Type"
              {...register("type")}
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
            {errors?.type?.message && (
              <p className="text-red-600">{errors?.type.message}</p>
            )}
          </Grid>
          <Grid item xs={12} sm={6} md={4} order={4}>
            {productionSubType?.UnitName.includes("UNIT") ? (
              <TextField
                label="Enter Interface No"
                {...register("interfaceNo")}
                fullWidth
                onChange={(e) => {
                  setValue("interfaceNo", e.target.value.toUpperCase().trim());
                }}
                sx={{
                  "& .MuiInputBase-root": {
                    height: isHd ? 40 : 45,
                  },

                  "& .MuiInputLabel-root": {
                    color: "gray",
                    "&.Mui-disabled": {
                      color: "gray !important",
                    },
                    top: isHd ? "-6px" : "-4px",
                    fontSize: isHd ? "0.9rem" : "1rem",
                  },
                }}
                disabled={!uadmNo || errors?.uadmNo}
                error={!!errors?.interfaceNo}
                helperText={errors?.interfaceNo?.message}
              />
            ) : !productionSubType?.UnitName.includes("PM") ? (
              <TextField
                label="Enter Top Grid No"
                {...register("topGridNo")}
                fullWidth
                onChange={(e) => {
                  setValue("topGridNo", e.target.value.toUpperCase().trim());
                }}
                sx={{
                  "& .MuiInputBase-root": {
                    height: isHd ? 40 : 45,
                  },

                  "& .MuiInputLabel-root": {
                    color: "gray",
                    "&.Mui-disabled": {
                      color: "gray !important",
                    },
                    top: isHd ? "-6px" : "-4px",
                    fontSize: isHd ? "0.9rem" : "1rem",
                  },
                }}
                disabled={!uadmNo || errors?.uadmNo}
                error={!!errors?.topGridNo}
                helperText={errors?.topGridNo?.message}
              />
            ) : (
              <TextField
                label="Enter Dc No"
                {...register("dcNo")}
                fullWidth
                onChange={(e) => {
                  setValue("dcNo", e.target.value.toUpperCase().trim());
                }}
                sx={{
                  "& .MuiInputBase-root": {
                    height: isHd ? 40 : 45,
                  },

                  "& .MuiInputLabel-root": {
                    color: "gray",
                    "&.Mui-disabled": {
                      color: "gray !important",
                    },
                    top: isHd ? "-6px" : "-4px",
                    fontSize: isHd ? "0.9rem" : "1rem",
                  },
                }}
                // disabled={!watch("unitNo") || errors?.unitNo}
                error={!!errors?.dcNo}
                helperText={errors?.dcNo?.message}
              />
            )}
          </Grid>
          <Grid
            item
            xs={12}
            sm={6}
            md={4}
            order={
              productionSubType?.UnitName.includes("UNIT") ||
              productionSubType?.UnitName.includes("PM")
                ? 1
                : 4
            }
          >
            {productionSubType?.UnitName.includes("UNIT") ||
            productionSubType?.UnitName.includes("PM") ? (
              <TextField
                label="Enter Unit Number"
                {...register("unitNo")}
                fullWidth
                disabled={!interfaceNo && errors?.interfaceNo}
                onChange={(e) => {
                  setValue("unitNo", e.target.value.toUpperCase().trim());
                }}
                sx={{
                  "& .MuiInputBase-root": {
                    height: isHd ? 40 : 45,
                  },

                  "& .MuiInputLabel-root": {
                    color: "gray",
                    "&.Mui-disabled": {
                      color: "gray !important",
                    },
                    top: isHd ? "-6px" : "-4px",
                    fontSize: isHd ? "0.9rem" : "1rem",
                  },
                }}
                error={!!errors?.unitNo}
                helperText={errors?.unitNo?.message}
              />
            ) : (
              <TextField
                label="Enter Bottom Grid No"
                {...register("bottomGridNo")}
                fullWidth
                disabled={!topGridValue || errors?.topGridNo}
                onChange={(e) => {
                  setValue("bottomGridNo", e.target.value.toUpperCase().trim());
                }}
                sx={{
                  "& .MuiInputBase-root": {
                    height: isHd ? 40 : 45,
                  },

                  "& .MuiInputLabel-root": {
                    color: "gray",
                    "&.Mui-disabled": {
                      color: "gray !important",
                    },
                    top: isHd ? "-6px" : "-4px",
                    fontSize: isHd ? "0.9rem" : "1rem",
                  },
                }}
                error={!!errors?.bottomGridNo}
                helperText={errors?.bottomGridNo?.message}
              />
            )}
          </Grid>

          <Grid
            item
            xs={12}
            sm={6}
            md={4}
            order={6}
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
                disabled
                value={operationStatus}
              >
                {statusOptions.map((o) => (
                  <MenuItem key={o.label} value={o.value}>
                    {o.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {errors?.operationStatus?.message && (
              <p className="text-red-600">{errors?.operationStatus.message}</p>
            )}
          </Grid>
          {productionSubType?.UnitName.includes("UNIT-VVPAT") && (
            <Grid item xs={12} sm={6} md={4} order={7}>
              <TextField
                label="Enter Printer Module No"
                {...register("printerModule")}
                fullWidth
                sx={{
                  "& .MuiInputBase-root": {
                    height: isHd ? 40 : 45,
                  },
                  "& .MuiFormLabel-root": {
                    top: isHd ? "-6px" : "-4px",
                  },
                }}
              />
              {errors?.type?.printerModule && (
                <p className="text-red-600">{errors?.type.printerModule}</p>
              )}
            </Grid>
          )}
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
            // disabled={!operationStatus || errors?.uadmNo}
            disabled={!isValid || !isBackendValid}
            onClick={() => handleOnSubmit()}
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
export default MAOPR2;
