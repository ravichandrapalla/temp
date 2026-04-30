import { yupResolver } from "@hookform/resolvers/yup";
import {
  Button,
  Card,
  Checkbox,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Tabs,
  TextField,
} from "@mui/material";
import { Grid, styled, useMediaQuery } from "@mui/system";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import * as yup from "yup";
import {
  getMaterialDetails,
  getOperationDetails,
  getReworkDetails,
  getReworkOptionsApi,
  postRectifyReworkRecord,
  postReworkOperation,
  validPcbNumber,
} from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import Replacement from "./Replacement";
import Rework from "./Rework";
import GetButtons from "../../common/ModalButtons";

// import GlowButton from "../../common/CustomGlowButton";

const MenuProps = {
  PaperProps: { style: { maxHeight: 200 } },
};

const formSchema = yup
  .object({
    operationType: yup.string().required("This field is required"),
    pcbNo: yup
      .string()
      .required("This field is required")
      .matches(/^([A-Z]{5}[0-9]{5})$/, "Invalid format")
      .test("first-char", "Invalid Unit Code", function (value) {
        if (!value) return false;
        const { options } = this;
        const firstChar = value[0];
        const unitCode = options.context?.productionUnitName.split("-")[1][0];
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
    reportedRework: yup.string().required("This field is required"),
    type: yup.string().required("This field is required"),
    recommendedRework: yup.boolean(),
    recommendedReplacement: yup.boolean(),
    reworkItems: yup
      .array()
      .of(
        yup.object({
          FC: yup.string().required("This field is required"),
          description: yup.string().required("This field is required"),
          OBS: yup.string().required("This field is required"),
          rectification: yup.string().when("$currentProcessStatus", {
            is: (state) => state === "partial",
            then: (s) => s.required("This field is required"),
            otherwise: (s) => s.notRequired(),
          }),
        }),
      )
      .when("recommendedRework", {
        is: true,
        then: (schema) =>
          schema.min(1, "At least one rework record is required"),
        otherwise: (s) => s.notRequired(),
      }),
    replacementItems: yup
      .array()
      .of(
        yup.object({
          partDescription: yup.string().required("This field is required"),
          belPartNo: yup.string().required("This field is required"),
          cirRefNo: yup.array().required("This field is required"),
          OBS: yup.string().required("This field is required"),
          smfIgRefNo: yup.string().when("$currentProcessStatus", {
            is: (state) => state === "partial",
            then: (s) =>
              s
                .required("Enter SmfigRefNo")
                .matches(
                  /^(.+_.+_.+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]{24}_[0-9]{1,5})|(.+_.+_[0-9]{1,9})$|(\d+-\d+_[0-9]+_[0-9]+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]+_[0-9]+_[0-9]{1,9})|(\d+_[0-9]+_[0-9]+_[0-9]{1,9})$/,
                  "Invalid SmfigRefNo format",
                ),
            otherwise: (s) => s.notRequired(),
          }),
          // passQty: yup.number().when("$currentProcessStatus", {
          //   is: (state) => state === "partial",
          //   then: (s) =>
          //     s
          //       .typeError("Required Number")
          //       .required("This field is required")
          //       .min(1, "Quantity must be at least 1")
          //       .test("Max-Check", function (value) {
          //         const { options, path, parent } = this;
          //         const index = parseInt(path.match(/\d+/)?.[0]);
          //         // const { passQty, failQty, qty } = parent;
          //         const passQty = parent.passQty || 0;
          //         const failQty = parent.failQty || 0;
          //         const qty = parent.qty || 0;

          //         const items = options.context?.replacementItems || [];
          //         const maxData = options.context?.maxQtyData || {};

          //         if (value == null) return true;

          //         const current = items[index];
          //         const desc = current?.partDescription;

          //         let total = 0;
          //         console.log("curr items -->", items);
          //         items.forEach((item, i) => {
          //           if (item.partDescription === desc && i !== index) {
          //             total += Number(item.qty || 0);
          //           }
          //         });

          //         const maxAllowed = maxData[index] || 0;
          //         const currentTotal = value + total + failQty;

          //         console.log("qty", qty);
          //         if (currentTotal > qty) {
          //           return this.createError({
          //             path,
          //             message: `Total qty exceeds max ${qty}`,
          //           });
          //         }

          //         return true;
          //       }),
          //   otherwise: (s) => s.notRequired(),
          // }),
          // failQty: yup.number().when("$currentProcessStatus", {
          //   is: (state) => state === "partial",
          //   then: (s) =>
          //     s
          //       .typeError("Required Number")
          //       .required("This field is required")
          //       .min(1, "Quantity must be at least 1")
          //       .test("Max-Check", function (value) {
          //         const { options, path, parent } = this;
          //         const index = parseInt(path.match(/\d+/)?.[0]);
          //         const { passQty, failQty, qty } = parent;
          //         const items = options.context?.replacementItems || [];
          //         const maxData = options.context?.maxQtyData || {};

          //         if (value == null) return true;

          //         const current = items[index];
          //         const desc = current?.partDescription;

          //         let total = 0;
          //         console.log("curr items -->", items);
          //         items.forEach((item, i) => {
          //           if (item.partDescription === desc && i !== index) {
          //             total += Number(item.qty || 0);
          //           }
          //         });

          //         const maxAllowed = maxData[index] || 0;
          //         const currentTotal = value + total + passQty;
          //         console.log("qty", qty);
          //         if (currentTotal > qty) {
          //           return this.createError({
          //             path,
          //             message: `Total qty exceeds max ${qty}`,
          //           });
          //         }

          //         return true;
          //       }),
          //   otherwise: (s) => s.notRequired(),
          // }),
          qty: yup
            .number()
            .nullable()
            .when("$currentProcessStatus", {
              is: (state) => state === "partial",
              then: (s) =>
                s
                  .typeError("Required Number")
                  .required("This field is required")
                  .min(1, "Quantity must be at least 1"),
              // .test("Max-Check", function (value) {
              //   const { options, path } = this;
              //   const index = parseInt(path.match(/\d+/)?.[0]);
              //   const items = options.context?.replacementItems || [];
              //   const maxData = options.context?.maxQtyData || {};

              //   if (value == null) return true;

              //   const current = items[index];
              //   const desc = current?.partDescription;

              //   let total = 0;
              //   console.log("curr items -->", items);
              //   items.forEach((item, i) => {
              //     if (item.partDescription === desc && i !== index) {
              //       total += Number(item.qty || 0);
              //       console.log(
              //         "curr total -->",
              //         total,
              //         item.partDescription,
              //         item.qty,
              //         desc
              //       );
              //     }
              //   });

              //   const maxAllowed = maxData[index] || 0;
              //   if (value + total > maxAllowed) {
              //     return this.createError({
              //       path,
              //       message: `Total qty exceeds max ${maxAllowed}`,
              //     });
              //   }

              //   return true;
              // }

              // ),
              otherwise: (s) => s.notRequired(),
            }),
        }),
      )
      .when("recommendedReplacement", {
        is: true,
        then: (schema) =>
          schema.min(1, "At least one replacement record is required"),
        otherwise: (s) => s.notRequired(),
      }),
    finalStatus: yup.string().when("$currentProcessStatus", {
      is: (state) => state === "partial",
      then: (s) => s.required("This field is required"),
      otherwise: (s) => s.notRequired(),
    }),
  })
  .test(
    "atleast-one-recommendation",
    "At least one of recommendedRework or recommendedReplacement must be true",
    (node) => node.recommendedRework || node.recommendedReplacement,
  );

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr 1fr",
  columnGap: "25px",
  rowGap: "35px",
});

const ReworkData = [
  {
    label: "Placement-Missing",
    checked: false,
    faultCode: 1,
    description: "Placement-Missing",
    observation: "",
    rectification: "",
  },
  {
    label: "Placement-Wrong Polarity",
    checked: false,
    faultCode: 2,
    description: "Placement-Wrong Polarity",
    observation: "",
    rectification: "",
  },
  {
    label: "Placement-Shift",
    checked: false,
    faultCode: 3,
    description: "Placement-Shift",
    observation: "",
    rectification: "",
  },
  {
    label: "In-sufficient Solder/Non-wetting/Dewetting",
    checked: false,
    faultCode: 4,
    description: "In-sufficient Solder/Non-wetting/Dewetting",
    observation: "",
    rectification: "",
  },
  {
    label: "Bridging/Shorting",
    checked: false,
    faultCode: 5,
    description: "Bridging/Shorting",
    observation: "",
    rectification: "",
  },
  {
    label: "Pin holes/Blow holes",
    checked: false,
    faultCode: 6,
    description: "Pin holes/Blow holes",
    observation: "",
    rectification: "",
  },
  {
    label: "Solder splash/Webbing",
    checked: false,
    faultCode: 7,
    description: "Solder splash/Webbing",
    observation: "",
    rectification: "",
  },
  {
    label: "Solder Balls",
    checked: false,
    faultCode: 8,
    description: "Solder Balls",
    observation: "",
    rectification: "",
  },
  {
    label: "Tombstone",
    checked: false,
    faultCode: 9,
    description: "Tombstone",
    observation: "",
    rectification: "",
  },
  {
    label: "Component Lift",
    checked: false,
    faultCode: 10,
    description: "Component Lift",
    observation: "",
    rectification: "",
  },
  {
    label: "Pin Lift",
    checked: false,
    faultCode: 11,
    description: "Pin Lift",
    observation: "",
    rectification: "",
  },
  {
    label: "Track cut / Pad Damage",
    checked: false,
    faultCode: 12,
    description: "Track cut / Pad Damage",
    observation: "",
    rectification: "",
  },
];

const operationTypeOptions = [
  { label: "SMT-OPR-2:SMT AOI-TOP", value: "SMT-OPR-2:SMT AOI-TOP" },
  { label: "SMT-OPR-2:SMT AOI-BOTTOM", value: "SMT-OPR-2:SMT AOI-BOTTOM" },
];

const finalStatusOptions = [
  { label: "", value: "" },
  { label: "Accepted", value: "P" },
  { label: "Rejected", value: "R" },
];

/**
 * Helper: Format current date-time as YYYY-MM-DD HH:mm:ss
 */
const getCurrentDateTime = () => {
  const now = new Date();
  const pad = (n) => n.toString().padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
    now.getDate(),
  )} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
};

const SMTREWORK = ({ stepperOptions, activeStep }) => {
  const {
    productionSubType: { UnitName: ProductionUnitName },
  } = useSelector((state) => state.productionDetails.productionDetails);
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails,
  );
  const { unitType } = useSelector(
    (state) => state?.productionDetails?.productionDetails,
  );
  const selectUnit = useSelector(
    (state) =>
      state?.productionDetails?.productionDetails?.productionType.UnitName,
  );

  const { productionSubType, productionType } = productionDetails;
  const prodId = productionDetails.activeProcessDetails;
  const processId = useSelector((state) => state.productionDetails?.processId);
  const stateCode = useSelector((state) => state?.login?.login?.stateCode);
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const staffNo = useSelector((state) => state.login.StaffNo);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode,
  );
  const lastScannedRef = useRef(null);
  const modelName = useSelector(
    (state) => state?.login?.login?.modelName?.ModelName,
  );

  const [reworkOperationStatus, setReworkOperationStatus] = useState("");

  const [maxQtyRefData, setMaxQtyRefData] = useState();
  const [operationId, setOperationId] = useState();
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [replacementData, setReplacementData] = useState([]);
  const [successMessage, setSuccessMessage] = useState({});
  const [tableDetails, setTableDetails] = useState({
    rework: [],
    replacement: [],
  });
  // const [tab, setTab] = useState(0);
  const [tab, setTab] = useState(null);

  // If no checkbox is enabled → show nothing

  const isHd = useMediaQuery("(max-width:1337px)");

  const getDefaultValue = () => {
    if (
      productionType?.UnitName.includes("BU") &&
      productionSubType?.UnitName.includes("LOGIC")
    ) {
      return "SMT-OPR-2:SMT AOI-TOP";
    } else if (productionSubType?.UnitName.includes("LOGIC")) {
      return "";
    } else {
      return "SMT-OPR-2:SMT AOI-TOP";
    }
  };

  const {
    handleSubmit,
    register,
    formState: { errors, isValid },
    getValues,
    control,
    setValue,
    reset,
    watch,
    setError,
    clearErrors,
    trigger,
    resetField,
  } = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      operationType: getDefaultValue(),
      pcbNo: "",
      reportedRework: " ",
      type: ProductionUnitName,
      recommendedRework: false,
      recommendedReplacement: false,
      finalStatus: "",
      reworkItems: [],
      replacementItems: [],
      currentProcessStatus: null,
    },
    mode: "onChange",
    context: {
      currentProcessStatus: reworkOperationStatus,
      prodId: productionDetails.activeProcessDetails,
      processId,
      sbuId,
      maxQtyData: maxQtyRefData,
      productionUnitName: ProductionUnitName,
      replacementItems: replacementData,
      stateCode,
    },
  });

  const pcbNo = watch("pcbNo");
  const operationType = watch("operationType");
  // console.log("", watch("replacementItems"));

  const updateTableToSchema = (field) => {
    // console.log("calling use to qty", field);
    setReplacementData(field);
  };

  useEffect(() => {
    setReplacementData(replacementData);
    // console.log("replacemnt data setting -->", replacementData);
  }, [watch("replacementItems")]);
  // const handleReplacementSet = () => {

  // }

  // Fetch operation ID when operationType changes
  useEffect(() => {
    if (!operationType) return;
    const fetchOperationId = async () => {
      try {
        const resp = await axios.post(getOperationDetails, {
          operationName: operationType,
        });
        setOperationId(resp.data.data[0].id);
      } catch (error) {
        const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={msgType} />,
        });
      }
    };
    fetchOperationId();
  }, [operationType]);

  // Reset PCB when operation changes
  useEffect(() => {
    resetField("pcbNo");
  }, [operationType]);

  // Validate PCB & fetch rework data
  useEffect(() => {
    if (!operationType) return;

    const validateAndFetch = async () => {
      if (!pcbNo) {
        clearErrors("pcbNo");
        resetField("reworkItems");
        resetField("replacementItems");
        resetField("recommendedRework");
        resetField("recommendedReplacement");
        resetField("reportedRework");
        resetField("finalStatus", "");
        setTableDetails({ rework: [], replacement: [] });
        return;
      }

      const isValidPcb = await trigger("pcbNo");
      if (!isValidPcb) {
        resetField("reportedRework");
        setValue("recommendedRework", false);
        setValue("recommendedReplacement", false);
        setTableDetails({ rework: [], replacement: [] });
        return;
      }

      try {
        const unit = selectUnit.split("-")[1].charAt(0);
        const currentOperation = stepperOptions.STEPS[activeStep];
        const { Process: currProcessName } = stepperOptions[currentOperation];

        const payload = {
          reqno: pcbNo,
          prodId: prodId,
          stateCode,
          unitType: unit,
          sbuId,
          currentProcess: currProcessName,
          operationType,
        };

        const resp = await axios.post(validPcbNumber, payload);

        if (!resp.data.valid) {
          setError("pcbNo", { type: "custom", message: resp.data.message });
          resetField("reportedRework");
          setValue("recommendedRework", false);
          setValue("recommendedReplacement", false);
          return;
        }

        setValue("reportedRework", operationType);
        await getReworkData();
      } catch (err) {
        console.error(err);
      }
    };

    validateAndFetch();
  }, [pcbNo, operationType]);

  const getReworkData = async () => {
    try {
      const reworkPayload = {
        uniqueItemId: pcbNo,
        prodId: prodId,
        processId,
        oprName: operationType,
        processCode: activeProcessCode,
      };
      const resp = await axios.post(getReworkDetails, reworkPayload);

      if (resp.data.Status !== "OK")
        throw new Error("Failed to fetch rework data");

      const data = resp.data.data[0];

      // Fetch fault descriptions
      const payload = {
        unitType: "INSP",
      };

      const faultResp = await axios.post(`${getReworkOptionsApi}`, payload);
      const faultMap = Object.fromEntries(
        faultResp.data.data.map((f) => [f.FaultId, f.FaultDescription]),
      );

      // Populate rework items
      const reworkObs = data.ReworkRprtedObsrvn?.Rep || [];
      const reworkItems = reworkObs
        .filter((o) => o.OBS)
        .map((o) => ({
          ...o,
          description: faultMap[o.FC] || "",
        }));

      setValue("reworkItems", reworkItems);

      // Populate replacement items
      const replaceObs = data.ReplaceRprtedObsrvn?.Rep || [];
      const materialPayload = {
        prodId: prodId,
        sbuId: sbuId,
        currentProcessName: stepperOptions.STEPS[activeStep],
        pcbSide: operationType.includes("TOP") ? "T" : "B",
        stateCode: stateCode,
        modelName: modelName,
      };
      const materialResp = await axios.post(
        `${getMaterialDetails}`,
        materialPayload,
      );

      //now from api, along with BELPartNumber, Description we also get "qtyOnBoard"
      // const materialMap = Object.fromEntries(
      //   materialResp.data.data.map((m) => [m.BELPartNumber, m.Description, m.materialId,
      //     m.PCBSide,
      // );

      const materialMap = Object.fromEntries(
        materialResp.data.data.map((m) => [
          m.BELPartNumber,
          m.Description,
          // m.materialId,
          m.PCBSide,
        ]),
      );

      // const replacementItems = replaceObs
      //   .filter((o) => o.OBS)
      //   .map((o) => ({
      //     ...o,
      //     partDescription: materialMap[o.BELpart] || "",
      //     belPartNo: o.BELpart,
      //     cirRefNo: o.cirRef ? [o.cirRef] : [],
      //     smfIgRefNo: o.IGRefNo || "",
      //     qty: o.qty || "",
      //   }));
      const replacementItems = replaceObs.map((o) => ({
        ...o,
        partDescription: materialMap[o.BELpart] || "",
        belPartNo: o.BELpart,
        cirRefNo: o.cirRef ? [o.cirRef] : [],
        smfIgRefNo: o.IGRefNo || "",
        qty: o.qty || "",
        // quantityOnBoard: materialResp.data.data.find(
        //   (m) => m.BELPartNumber === o.BELpart
        // )?.qtyOnBoard, // 🔑 ADD THIS
        materialId: materialResp.data.data?.find(
          (obj) => obj.BELPartNumber === o.BELpart,
        ).materialId,
        pcbSide: materialResp.data.data?.find(
          (obj) => obj.BELPartNumber === o.BELpart,
        ).PCBSide,
      }));
      setValue("replacementItems", replacementItems);

      // Set status
      setReworkOperationStatus(data.finalStatus || null);
      setValue("currentProcessStatus", data.finalStatus || null);

      // Update recommendation flags
      const hasRework = reworkObs.length > 0;
      const hasReplacement = replaceObs.length > 0;
      setValue("recommendedRework", hasRework);
      setValue("recommendedReplacement", hasReplacement);

      // Update table details
      const filteredRework = reworkItems.length > 0 ? reworkItems : [];
      setTableDetails({
        rework: filteredRework,
        replacement: replacementItems,
      });
    } catch (err) {
      const msg = err.response?.data?.ShowMessage;
      setPopupMsg({
        message: {
          header: msg?.msgHeader || "Error",
          body: msg?.msg || "Unknown error",
          buttonCode: msg?.msgType || "E",
        },
      });
      setModalOpen(true);
      resetField("pcbNo", "");
    }
  };

  const isRework = watch("recommendedRework");
  const isReplacement = watch("recommendedReplacement");
  const enabledTabs = [
    isRework && "rework",
    isReplacement && "replacement",
  ].filter(Boolean); // removes false

  useEffect(() => {
    if (enabledTabs.length === 0) {
      setTab(null); // hide everything
    } else if (!tab || !enabledTabs.includes(tab)) {
      setTab(enabledTabs[0]); // select first available tab
    }
  }, [enabledTabs, tab]);

  // useEffect(() => {
  //   console.log("errors", errors);
  // }, [errors]);

  const handleOnUserSubmit = async () => {
    const now = getCurrentDateTime();
    const payload = {
      prodId,
      processCode: activeProcessCode,
      operationId,
      operatorId: Number(staffNo),
      uniqueItemId: pcbNo,
      status: watch("finalStatus") || "A",
      remarks: "NA",
      reworkRprtedObsrvn: null,
      reworkRprtedRct: null,
      replaceRprtedObsrvn: null,
      replaceRprtedRct: null,
    };

    try {
      if (reworkOperationStatus === null) {
        // === INITIAL OBSERVATION SUBMISSION ===
        const obsRework = watch("reworkItems")
          .filter((o) => o.OBS)
          .map((o, idx) => ({
            ID: o.ID ?? idx + 1,
            FC: o.FC,
            OBS: o.OBS,
          }));

        const obsReplace = watch("replacementItems")
          .filter((o) => o.OBS)
          .map((o, idx) => ({
            ID: o.ID ?? idx + 1,
            BELpart: o.belPartNo,
            cirRef: o.cirRefNo || "",
            OBS: o.OBS,
          }));

        if (obsRework?.length > 0) {
          payload.reworkRprtedObsrvn = {
            Rep: obsRework,
            Dt: "",
            OprId: staffNo,
          };
        }
        if (obsReplace?.length > 0) {
          payload.replaceRprtedObsrvn = {
            Rep: obsReplace,
            Dt: "",
            OprId: staffNo,
          };
        }

        const resp = await axios.post(postReworkOperation, payload);
        if (resp.data.Status === "OK") {
          setSuccessMessage({ msg: "Observations submitted successfully" });
        }
      } else if (reworkOperationStatus === "partial") {
        // === RECTIFICATION SUBMISSION ===
        const rctRework = watch("reworkItems")
          .filter((o) => o.rectification)
          .map((o) => ({
            ID: o.ID,
            RCT: o.rectification,
          }));

        // const rctReplace = watch("replacementItems")
        //   .filter((o) => o.smfIgRefNo && o.qty)
        //   .map((o) => ({
        //     ID: o.ID,
        //     IGRefNo: o.smfIgRefNo,
        //     qty: Number(o.qty),
        //   }));
        const groupedReplace = {};
        // console.log("replacement data --> ", watch("replacementItems"));

        watch("replacementItems")
          .filter((o) => o.smfIgRefNo && o.qty)
          .forEach((row, index) => {
            // group rows that belong to the same original replacement
            const key = row.ID;

            if (!groupedReplace[key]) {
              groupedReplace[key] = {
                ID: row.ID,
                IGRefNo: [],
                // qty: Number(row.qty),
              };
            }

            groupedReplace[key].IGRefNo.push({
              ID: row.ID,
              smf: row.smfIgRefNo,
              qty: Number(row.qty),
              // qtyOnBoard: row.
              qtyOnBoard: row.qtyOnBoard,
              mq: null,
            });
          });

        const rctReplace = Object.values(groupedReplace);

        if (rctRework.length > 0) {
          payload.reworkRprtedRct = { Rep: rctRework, Dt: "", OprId: staffNo };
        }
        if (rctReplace.length > 0) {
          payload.replaceRprtedRct = {
            Rep: rctReplace,
            Dt: now,
            OprId: staffNo,
          };
        }
        payload.pcbType = productionSubType.UnitName;
        payload.unitType = productionType.UnitName;
        const resp = await axios.post(postRectifyReworkRecord, payload);
        // const resp = await axios.post("https://hellow", payload);
        if (resp.data.Status === "OK") {
          setSuccessMessage({ msg: "Rectification submitted successfully" });
          lastScannedRef.current = pcbNo;
          setReworkOperationStatus("");
        }
      }
    } catch (err) {
      // console.error(err);
      const msg = err.response?.data?.ShowMessage;
      setPopupMsg({
        message: {
          header: msg?.msgHeader || "Error",
          body: msg?.msg || "Submission failed",
          buttonCode: msg?.msgType || "E",
        },
      });
      setModalOpen(true);
    } finally {
      reset();
      setReworkOperationStatus(null);
    }
  };

  // useEffect(() => {
  //   const exitArray = [
  //     {
  //       ID: 1,
  //       BELpart: "406111693627",
  //       cirRef: ["C21"],
  //       OBS: "dd",
  //       qtyOnBoard: 1,
  //       partDescription: "CAPACITOR TMEL CH 10µF ±20% 35V RoHS    ",
  //       belPartNo: "406111693627",
  //       cirRefNo: [["C21"]],
  //       smfIgRefNo: "0Z0SAFV93oF10ZIRC08e6DM6_281",
  //       qty: 25,
  //     },
  //     {
  //       ID: 1,
  //       partDescription: "CAPACITOR TMEL CH 10µF ±20% 35V RoHS    ",
  //       belPartNo: "406111693627",
  //       cirRefNo: [["C21"]],
  //       OBS: "dd",
  //       smfIgRefNo: "0Z0SAFV93oF10ZIRC08e6DM6_281",
  //       qty: 25,
  //       qtyOnBoard: 1,
  //     },
  //     {
  //       ID: 1,
  //       partDescription: "CAPACITOR TMEL CH 10µF ±20% 35V RoHS    ",
  //       belPartNo: "406111693627",
  //       cirRefNo: [["C21"]],
  //       OBS: "dd",
  //       smfIgRefNo: "0Z0SAFV93oF10ZIRC08e6DM6_281",
  //       qty: 50,
  //       qtyOnBoard: 1,
  //     },
  //     {
  //       ID: 2,
  //       BELpart: "406112052333",
  //       cirRef: ["C23"],
  //       OBS: "dd",
  //       qtyOnBoard: 1,
  //       partDescription: "CAPACITOR TMEL CH 10µF ±20% 35V RoHS    ",
  //       belPartNo: "406112052333",
  //       cirRefNo: [["C23"]],
  //       smfIgRefNo: "0Z0SAFV93oF10ZIRC08e6DM6_270",
  //       qty: 200,
  //     },
  //     {
  //       ID: 3,
  //       BELpart: "404314850592",
  //       cirRef: ["C2", "C5"],
  //       OBS: "dd",
  //       qtyOnBoard: 2,
  //       partDescription: "CAPACITOR CERG CH 0.1µF ±10% 100V RoHS  ",
  //       belPartNo: "404314850592",
  //       cirRefNo: [["C2", "C5"]],
  //       smfIgRefNo: "404314850592_INV-R10461_1356_01",
  //       qty: 300,
  //     },
  //     {
  //       ID: 4,
  //       BELpart: "404314850592",
  //       cirRef: ["C19", "C13"],
  //       OBS: "dd",
  //       qtyOnBoard: 2,
  //       partDescription: "CAPACITOR CERG CH 0.1µF ±10% 100V RoHS  ",
  //       belPartNo: "404314850592",
  //       cirRefNo: [["C19", "C13"]],
  //       smfIgRefNo: "404314850592_INV-R10461_1356_01",
  //       qty: 400,
  //     },
  //   ];
  //   const groupedReplace = {};

  //   exitArray
  //     .filter((o) => o.smfIgRefNo && o.qty)
  //     .forEach((row, index) => {
  //       // group rows that belong to the same original replacement
  //       const key = row.ID;

  //       if (!groupedReplace[key]) {
  //         groupedReplace[key] = {
  //           ID: row.ID,
  //           IGRefNo: [],
  //           qty: Number(row.qty),
  //         };
  //       }

  //       groupedReplace[key].IGRefNo.push({
  //         ID: row.ID,
  //         smf: row.smfIgRefNo,
  //         qty: Number(row.qty),
  //         // qtyOnBoard: row.
  //         qtyOnBoard: row.qtyOnBoard,
  //         mq: null,
  //       });
  //     });

  //   const rctReplace = Object.values(groupedReplace);
  //   console.log("replacement raw --> ", exitArray);
  //   console.log("tasking obj -->", groupedReplace);
  //   console.log("replacement formatted --> ", rctReplace);
  // }, []);

  return (
    <div className="flex-col flex">
      <Card
        variant="outlined"
        className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780] overflow-hidden"
        style={{
          padding: "1rem",
          width: "100%",
          position: "relative",
          border: "1px solid #367f5780",
          borderRadius: "8px",
          overflow: "visible",
        }}
      >
        <div className="flex flex-col items-center justify-between w-full relative mb-5 ml-4">
          <div className="absolute left-0 ">
            <h2 variant="h6" className="text-xl self-start">
              {stepperOptions.STEPS[activeStep]}
            </h2>
          </div>
          <div className="text-center flex-1">
            <div>
              <h2 variant="h5" className="text-2xl font-bold go-left">
                SMT-REWORK
              </h2>
            </div>
          </div>
        </div>

        <form className="flex flex-col">
          <GridContainer>
            <Grid item xs={12} sm={6} md={4}>
              <FormControl fullWidth variant="outlined" size="small">
                <InputLabel id="Operation-id" size="small">
                  Operation Type
                </InputLabel>
                <Select
                  label="Operation Type"
                  {...register("operationType")}
                  // disabled={!ProductionUnitName.includes("LOGIC")}
                  disabled={
                    !productionSubType?.UnitName.includes("LOGIC") ||
                    (productionSubType?.UnitName.includes("LOGIC") &&
                      productionType?.UnitName?.includes("BU"))
                  }
                  value={watch("operationType")}
                >
                  {operationTypeOptions.map((o) => (
                    <MenuItem key={o.value} value={o.value}>
                      {o.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {errors.operationType && (
                <p className="text-red-600">{errors.operationType.message}</p>
              )}
            </Grid>

            <Grid>
              <TextField
                label="PCB No"
                {...register("pcbNo")}
                fullWidth
                disabled={!operationType}
                onChange={(e) =>
                  setValue("pcbNo", e.target.value.toUpperCase().trim())
                }
                size="small"
              />
              {errors.pcbNo && (
                <p className="text-red-600">{errors.pcbNo.message}</p>
              )}
            </Grid>

            <Grid>
              <TextField
                label="Reported Rework"
                {...register("reportedRework")}
                fullWidth
                disabled
                value={watch("reportedRework")}
                size="small"
              />
            </Grid>

            <Grid>
              <TextField
                label="Type"
                {...register("type")}
                fullWidth
                disabled
                size="small"
              />
            </Grid>
          </GridContainer>
        </form>

        <div className="flex items-center justify-between w-full relative mt-3">
          <div className="text-center flex-1">
            <FormControl sx={{ flexDirection: "row" }}>
              <FormControlLabel
                control={
                  <Checkbox
                    {...register("recommendedRework")}
                    checked={watch("recommendedRework")}
                    disabled={
                      !!reworkOperationStatus ||
                      !pcbNo ||
                      !!errors.pcbNo ||
                      watch("reworkItems")?.length > 0
                    }
                  />
                }
                label="Recommend Rework"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    {...register("recommendedReplacement")}
                    checked={watch("recommendedReplacement")}
                    disabled={
                      !!reworkOperationStatus ||
                      !pcbNo ||
                      !!errors.pcbNo ||
                      watch("replacementItems")?.length > 0
                    }
                  />
                }
                label="Recommend Replacement"
              />
            </FormControl>
          </div>

          <div className="text-end">
            <p>
              Last Scanned :
              <span className="font-semibold"> {lastScannedRef.current}</span>
            </p>
          </div>
        </div>
      </Card>
      <div className="max-h-[27rem]">
        {/* {enabledTabs.length === 0 ? null : (
          <div className="w-full h-[28rem] p-4 space-y-4">
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              className="border-b"
            >
              {isRework && <Tab label="Rework" />}
              {isReplacement && <Tab label="Replacement" />}
            </Tabs>

            <div className="mt-4">
              {enabledTabs[tab] === "rework" && (
                <div className="animate-fadeIn">
                  <FormProvider
                    control={control}
                    setValue={setValue}
                    watch={watch}
                    register={register}
                    formState={{ errors, isValid }}
                    reset={reset}
                    handleSubmit={handleSubmit}
                    getValues={getValues}
                  >
                    <Rework
                      tableData={tableDetails.rework}
                      tableDetials={tableDetails}
                      setReworkData={setTableDetails}
                      reworkOperationStatus={reworkOperationStatus}
                    />
                  </FormProvider>
                </div>
              )}

              {enabledTabs[tab] === "replacement" && (
                <div className="animate-fadeIn">
                  <FormProvider
                    control={control}
                    setValue={setValue}
                    watch={watch}
                    register={register}
                    setError={setError}
                    clearErrors={clearErrors}
                    trigger={trigger}
                    errors={errors}
                    resetField={resetField}
                  >
                    <Replacement
                      maxQtyRefData={maxQtyRefData}
                      setMaxQtyRefData={setMaxQtyRefData}
                      tableDetials={tableDetails}
                      setReplacementData={setTableDetails}
                      operationType={operationType}
                      stepperOptions={stepperOptions}
                      activeStep={activeStep}
                      reworkOperationStatus={reworkOperationStatus}
                    />
                  </FormProvider>
                </div>
              )}
            </div>
          </div>
        )} */}
        {enabledTabs.length > 0 && (
          <div className="w-full h-[28rem] p-4 space-y-4">
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              className="border-b"
            >
              {isRework && <Tab value="rework" label="Rework" />}
              {isReplacement && <Tab value="replacement" label="Replacement" />}
            </Tabs>

            <div className="mt-4">
              {tab === "rework" && (
                <div className="animate-fadeIn">
                  <FormProvider
                    control={control}
                    setValue={setValue}
                    watch={watch}
                    register={register}
                    formState={{ errors, isValid }}
                    reset={reset}
                    handleSubmit={handleSubmit}
                    getValues={getValues}
                  >
                    <Rework
                      tableData={tableDetails.rework}
                      tableDetials={tableDetails}
                      setReworkData={setTableDetails}
                      reworkOperationStatus={reworkOperationStatus}
                      selectedPage={true}
                    />
                  </FormProvider>
                </div>
              )}

              {tab === "replacement" && (
                <div className="animate-fadeIn">
                  <FormProvider
                    control={control}
                    setValue={setValue}
                    watch={watch}
                    register={register}
                    setError={setError}
                    clearErrors={clearErrors}
                    trigger={trigger}
                    errors={errors}
                    resetField={resetField}
                  >
                    <Replacement
                      maxQtyRefData={maxQtyRefData}
                      setMaxQtyRefData={setMaxQtyRefData}
                      tableDetials={tableDetails}
                      setReplacementData={setTableDetails}
                      operationType={operationType}
                      stepperOptions={stepperOptions}
                      activeStep={activeStep}
                      reworkOperationStatus={reworkOperationStatus}
                      updatedDataCallBack={(newFields) =>
                        updateTableToSchema(newFields)
                      }
                    />
                  </FormProvider>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-5 justify-center mt-3">
        {reworkOperationStatus === "partial" && (
          <div>
            <FormControl fullWidth variant="outlined">
              <InputLabel
                id="FinalStatus-id"
                // sx={{
                //   "& .MuiFormLabel-root": {
                //     top: "-12px",
                //   },
                // }}
                size="small"
              >
                Select Status
              </InputLabel>
              <Select
                size="small"
                label="Select Status"
                {...register("finalStatus")}
                MenuProps={MenuProps}
                sx={{
                  width: "10rem",
                  // "& .MuiInputBase-root": {
                  //   height: isHd ? 40 : 45,
                  // },
                  // "& .MuiFormLabel-root": {
                  //   top: isHd ? "-6px" : "-4px",
                  // },
                  // "& .css-16wblaj-MuiInputBase-input-MuiOutlinedInput-input": {
                  //   height: "-webkit-fill-available",
                  // },
                }}
              >
                {finalStatusOptions.map((o) => (
                  <MenuItem key={o.value} value={o.value}>
                    {o.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>
        )}
        {
          <div>
            <Button
              onClick={handleOnUserSubmit}
              disabled={!isValid}
              variant="contained"
            >
              Submit
            </Button>
          </div>
        }
      </div>

      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}
      <AppModal
        message={popupMsg}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};

export default SMTREWORK;
