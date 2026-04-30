import { yupResolver } from "@hookform/resolvers/yup";
import {
  Checkbox,
  Dialog,
  FormControlLabel,
  styled,
  useMediaQuery,
} from "@mui/material";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import axios from "axios";
import { X } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useEffect, useRef, useState } from "react";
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
import { DISP_OPR1_Schema } from "../../Schema/finalSchema";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import JsBarcode from "jsbarcode";
import * as yup from "yup";
import useDispatchReportDialog from "../../Dispatch/useDispatchReportDialog";
import ReportDialog from "../../Dispatch/ReportDialog";
import GetButtons from "../../common/ModalButtons";

// export const DISP_OPR1_Schema = yup.object().shape({
//   trunkSize: yup
//     .number()
//     .required("Trunk Size is required")
//     .max(yup.ref('maxTrunkSize'), "Remaining Package Qty is too high"),
// });

const formSchema = yup.object({
  confirmTrunk: yup.boolean(),
  trunkSize: yup
    .number()
    .typeError("Number Required")
    .required("Trunk Size is required")
    .test("first-char", "Exceeding max allowed qty", function (value) {
      if (!value) return false;
      const { options } = this;
      const maxValue = Number(options.context?.allowedMaxTrunkSize);
      return value <= maxValue;
    }),
  SMF_IGREF: yup
    .string()
    .required("Enter SmfigRefNo")
    .matches(
      /^(.+_.+_.+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]{24}_[0-9]{1,5})|(.+_.+_[0-9]{1,9})$|(\d+-\d+_[0-9]+_[0-9]+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]+_[0-9]+_[0-9]{1,9})|(\d+_[0-9]+_[0-9]+_[0-9]{1,9})$/,
      "Invalid SmfigRefNo format."
    ),
  warehouseNo: yup
    .number()
    .typeError("Warehouse No must be a number")
    .min(1, "Warehouse No value should min 01")
    .max(99, "Warehouse No value should max 99")
    .required("Warehouse No is required"),
  boxNo: yup
    .string()
    .required("Box No is required")
    .matches(
      /^[A-Z]{2}[0-9]{3}$/,
      "Format must be 2 uppercase letters followed by 3 digits (e.g., AC000)"
    ),
  pcbNos: yup
    .array()
    .test("pcb-active-validate", null, function (value) {
      const { trunkSize } = this.parent;
      const active = (value || []).slice(0, trunkSize);

      for (let i = 0; i < active.length; i++) {
        const val = active[i];

        if (!val || val.trim() === "") {
          return this.createError({
            path: `pcbNos.${i}`,
            message: "PCB No is required",
          });
        }

        if (!/^[A-Z]{5}[0-9]{5}$/.test(val)) {
          return this.createError({
            path: `pcbNos.${i}`,
            message: "Must be 5 uppercase letters + 5 digits",
          });
        }
      }

      return true;
    })
    .test(
      "pcb-length-match",
      "PCB count must match trunk size",
      function (value) {
        const { trunkSize } = this.parent;
        const filled = (value || [])
          .slice(0, trunkSize)
          .filter((v) => v && v.trim() !== "");
        return filled.length === trunkSize;
      }
    )
    .test("pcb-unique", "PCB Nos must be unique", function (value) {
      const { trunkSize } = this.parent;
      const active = (value || [])
        .slice(0, trunkSize)
        .filter((v) => v && v.trim() !== "");
      const seen = new Set();
      for (let i = 0; i < active.length; i++) {
        const val = active[i];
        if (seen.has(val)) {
          return this.createError({
            path: `pcbNos.${i}`,
            message: "Duplicate PCB No not allowed",
          });
        }
        seen.add(val);
      }
      return true;
    }),
});

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateAreas: `
      "topLeft topRight lastTop"
      "bottomLeft bottomRight lastTop"
    `,
  gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr",
  gridTemplateRows: "1fr",
  gap: "20px",
  columnGap: "30px",
});

const DISPOPR1 = ({ stepperOptions, activeStep }) => {
  const userStaffNo = useSelector((state) => state?.login?.StaffNo);
  const lastScannedRef = useRef(null);
  const prodId = useSelector(
    (state) => state.productionDetails.productionDetails.activeProcessDetails
  );
  // const [maxTrunkSize, setMaxTrunkSize] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [successMessage, setSuccessMessage] = useState({});
  const [operationId, setOperationId] = useState(null);
  const [maxTrunkSize, setMaxTrunkSize] = useState(10);

  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );

  const processId = useSelector((state) => state.productionDetails?.processId);
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );

  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails,
  } = productionDetails;

  const { stateCode, sbuId } = useSelector((state) => state.login?.login);

  const isHd = useMediaQuery("(max-width:1337px)");

  const dispatchDialog = useDispatchReportDialog();
  const { handleOpen, handleExcelOpen } = dispatchDialog;

  const {
    handleSubmit,
    control,
    register,
    setFocus,
    setValue,
    trigger,
    watch,
    reset,
    resetField,
    setError,
    clearErrors,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      confirmTrunk: false,
      trunkSize: 0,
      SMF_IGREF: "",
      boxNo: "",
      pcbNos: [],
      warehouseNo: 1,
      remark: "",
    },
    context: {
      allowedMaxTrunkSize: Math.min(10, maxTrunkSize || 0),
    },
  });

  const confirmTrunk = useWatch({ control, name: "confirmTrunk" });
  const trunkSize = watch("trunkSize");

  const smfNo = watch("SMF_IGREF");
  // const watchingTrunkSize = watch("trunkSize");

  /* ---------------- API FUNCTIONS ---------------- */

  const generateDispatchPDF = (boxNo, warehouseNo, pcbList) => {
    const doc = new jsPDF("l", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    doc.setFontSize(14);
    const headingFontSize = 14;
    const subheadingFontSize = 8;
    const headingVerticalSpacing = 5; // Adjust as needed

    doc.setFontSize(headingFontSize);
    doc.text(
      "BHARAT ELECTORINICS LIMITED",
      pageWidth / 2, // Center horizontally
      10,
      { align: "center" }
    );

    doc.setFontSize(subheadingFontSize);
    doc.text(
      "(A Government of India Enterprise)",
      pageWidth / 2, // Center horizontally
      10 + headingVerticalSpacing, // Move down for the next line
      { align: "center" }
    );

    doc.setFontSize(subheadingFontSize);
    doc.text(
      "Jalahalli Post, Bengaluru-560013, INDIA",
      pageWidth / 2, // Center horizontally
      10 + 2 * headingVerticalSpacing, // Move down for the next line
      { align: "center" }
    );

    // --- First Table (Box and Warehouse Info) ---
    const data = [
      ["Contact Person:", "MR KESHAVA KUMAR B R"],
      ["Designation", "Senior Deputy General Manager - MCS/EM"],
      ["Phone No", "91-080-22197015"],
      ["Fax", "9108028388272"],
      ["E-mail", "keshavakumarbr@bel.co.in"],
      ["Website", "www.bel-india.com"],
    ];

    autoTable(doc, {
      startY: 26, // Adjust as needed to position
      theme: "grid",
      body: data,
      margin: {
        bottom: 2,
      },
      didDrawCell: (data) => {
        if (data.column.index === 0) {
          data.cell.styles.fillColor = [0, 255, 0];
        }
      },
      didParseCell: function (data) {
        data.cell.styles.fontStyle = "bold";
        // data.cell.styles.fontSize = "15";
        data.cell.styles.textColor = "black";
      },
      styles: {
        textColor: "black",
        fontSize: "12",
      },
      bodyStyles: {
        lineWidth: 0.3,
        lineColor: [0, 0, 0],
      },
    });

    const data2 = [
      ["Box No:", boxNo],
      ["Warehouse No:", warehouseNo],
    ];

    autoTable(doc, {
      startY: 77, // Adjust as needed to position
      theme: "grid",
      // head: [["", ""]],
      body: data2,
      didParseCell: function (data) {
        data.cell.styles.fontStyle = "bold";
      },
      styles: {
        textColor: "black",
        fontSize: "12",
      },
      bodyStyles: {
        lineWidth: 0.2,
        lineColor: [0, 0, 0],
      },
    });

    // Prepare rows (2 per row like image)
    const rows = [];
    for (let i = 0; i < pcbList.length; i += 2) {
      rows.push([pcbList[i] || "", pcbList[i + 1] || ""]);
    }

    autoTable(doc, {
      startY: 94.5, // Start below the first table, the line and title
      theme: "grid",
      head: ProductionSubUnitName.includes("CU")
        ? [["Control Unit SL No", "Control Unit SL No"]]
        : [["Ballot Unit SL No", "Ballot Unit SL No"]],
      body: rows,

      styles: {
        halign: "justify",
        valign: "middle",
        minCellHeight: 18,
      },
      headStyles: {
        halign: "center",
        valign: "middle",
        minCellHeight: 8,
        fontSize: 8,
        fillColor: false,
        lineWidth: 0.2,
        lineColor: [0, 0, 0],
      },
      bodyStyles: {
        lineWidth: 0.2,
        lineColor: [0, 0, 0],
      },

      didParseCell: function (data) {
        data.cell.styles.fontStyle = "bold";
        data.cell.styles.fontSize = "15";
        data.cell.styles.textColor = "black";
      },

      didDrawCell: function (data) {
        // Check if it's in the body section
        if (data.section === "body") {
          const value = data.cell.raw;
          if (value) {
            const canvas = document.createElement("canvas");
            JsBarcode(canvas, value, {
              format: "CODE128",
              displayValue: false,
              width: 1,
              height: 70,
            });
            const imgData = canvas.toDataURL("image/png");

            const barcodeWidth = 50; // Assuming a fixed barcode width for simplicity. Adjust as needed.

            doc.addImage(
              imgData,
              "PNG",
              data.cell.x + 45, // Small left margin
              data.cell.y + 3, // Small top margin
              barcodeWidth,
              12
            );

            // -- 3. Position serial number text (right of barcode) --
            const textX = data.cell.x + barcodeWidth + 12; // gap between barcode & text
            const textY = data.cell.y + data.cell.height / 2 + 1.5; // roughly vertically centered

            const maxTextWidth = data.cell.width - barcodeWidth - 20;
          }
        }
      },
    });

    doc.save(`Dispatch_${boxNo}.pdf`);
  };

  const getBoxNumberFromSMF = async (smfno) => {
    try {
      const { data } = await axios.post(getBoxNumber, {
        SMFIGRefNo: smfno,
        prodId,
      });

      if (data.Status === "OK") {
        setValue("boxNo", data.NewBoxNumber);
      }
    } catch (error) {
      const { msgHeader, msg, msgType } =
        error.response?.data?.ShowMessage || {};
      setPopupMsg({
        message: { header: msgHeader, body: msg, buttonCode: msgType },
      });
      setModalOpen(true);
    }
  };

  const validateSMFNo = async (smfno) => {
    try {
      const payload = {
        smfIgRefNo: smfno,
        prodId: activeProcessDetails,
        unitType: ProductionUnitName,
        pcbType: ProductionSubUnitName,
        processCode: activeProcessCode,
      };
      const { data } = await axios.post(isValidSMFIGRefNoByPcbNo, payload);

      if (data.Status === "OK") {
        setMaxTrunkSize(data?.remainingPackageQty);
        // setMaxTrunkSize(5);

        clearErrors();
        //  setValue("")
        // setValue("maxTrunkSize", Math.min(10, data?.remainingPackageQty));
        // setValue("trunkSize", data?.remainingPackageQty);
        if (trunkSize > data?.remainingPackageQty) {
          setError("trunkSize", {
            type: "custom",
            message: `RemainingPackageQty is ${data?.remainingPackageQty}`,
          });
        }
        await getBoxNumberFromSMF(smfno);
      }
    } catch (error) {
      const { msgHeader, msg, msgType } =
        error.response?.data?.ShowMessage || {};
      resetField("SMF_IGREF");
      setPopupMsg({
        message: { header: msgHeader, body: msg, buttonCode: msgType },
      });
      setModalOpen(true);
    }
  };

  const isDuplicatePcb = (value, currentIndex) => {
    const pcbValues = watch("pcbNos") || [];

    return pcbValues.some(
      (pcb, index) =>
        index !== currentIndex &&
        pcb &&
        pcb.trim().toUpperCase() === value.trim().toUpperCase()
    );
  };

  const validatePcbNo = async (pcbNo, index) => {
    try {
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
        setPopupMsg({
          message: {
            header: "DISP-OPR-1",
            body: resp?.data?.message,
            buttonCode: 0,
          },
        });
        setValue(`pcbNos.${index}`, "");
        setModalOpen(true);

        return false;
      }

      return true;
    } catch {
      return false;
    }
  };

  /* ---------------- SUBMIT ---------------- */

  const onSubmit = async (data) => {
    const currentOperation = stepperOptions.STEPS[activeStep];
    const prevProcessName = stepperOptions[currentOperation].PrevProcess;
    const {
      Process: currProcessName,
      NextProcess: nextProcessName,
      MainProcess: processCode,
    } = stepperOptions[currentOperation];
    const payload = {
      ...data,
      prodId,
      oprnId: operationId,
      smfIgRefNo: watch("SMF_IGREF"),
      whNo: watch("warehouseNo"),
      operatorId: Number(userStaffNo),
      currProcessName,
      prevProcessName,
      pcbNos: watch("pcbNos").filter((pcbNo) => {
        if (pcbNo.trim()) {
          return true;
        }
        return false;
      }),
    };
    delete payload.SMF_IGREF;
    delete payload.warehouseNo;

    try {
      const resp = await axios.post(insertDispatchOPR1, payload);

      if (resp.data.Status === "OK") {
        // lastScannedRef.current = smfNo;
        // setSuccessMessage({ msg: "DISP-OPR-1 Completed Successfully" });
        // reset();
        // setFocus("SMF_IGREF");
        lastScannedRef.current = smfNo;

        const finalPcbNos = (data.pcbNos || [])
          .slice(0, data.trunkSize)
          .filter((v) => v && v.trim() !== "");

        generateDispatchPDF(watch("boxNo"), watch("warehouseNo"), finalPcbNos);

        // setSuccessMessage({ msg: "DISP-OPR-1 Completed Successfully" });
        reset();
      }
    } catch (error) {
      const { msgHeader, msg, msgType } =
        error.response?.data?.ShowMessage || {};
      setPopupMsg({
        message: { header: msgHeader, body: msg, buttonCode: msgType },
      });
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

  /* ---------------- EFFECTS ---------------- */

  useEffect(() => {
    async function getProcessId() {
      const currentOperation = stepperOptions.STEPS[activeStep];
      const processName = stepperOptions[currentOperation].Process;

      const resp = await axios.post(getOperationDetails, {
        operationName: processName,
      });

      setOperationId(resp.data.data[0].id);
    }
    getProcessId();
  }, []);

  useEffect(() => {
    if (!confirmTrunk) setValue("trunkSize", 10);
  }, [confirmTrunk]);

  // useEffect(() => {
  //   // if (!watchingTrunkSize || !watch("SMF_IGREF")) {
  //   //   clearErrors();
  //   //   return;
  //   // }
  //   if (!watch("SMF_IGREF")) {
  //     return;
  //   }

  //   if (Number(trunkSize) > 4) {
  //     console.log("added --> ", Number(trunkSize), "max is -->", maxTrunkSize);
  //     setError("trunkSize", {
  //       type: "custom",
  //       message: `RemainingPackageQty is ${maxTrunkSize}`,
  //     });
  //     // setError("trunkSize", {
  //     //   type: "custom",
  //     //   message: `Max trunk size allowed is ${maxTrunkSize}`,
  //     // });
  //     console.log("tsize", trunkSize, maxTrunkSize);
  //   }
  // }, [trunkSize, maxTrunkSize]);
  useEffect(() => {
    // Check if the trunkSize exceeds the maxTrunkSize and set error
    if (trunkSize > maxTrunkSize) {
      setError("trunkSize", {
        type: "custom",
        message: `Remaining Package Qty is ${maxTrunkSize}`,
      });
    }
  }, [trunkSize, maxTrunkSize, setError]);

  /* ---------------- UI ---------------- */

  return (
    <>
      <div className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780] w-full px-10 py-8 rounded-lg">
        <div className="flex flex-col items-center justify-between w-full relative mb-5 ml-4">
          <div className="absolute left-0 ">
            <h2 variant="h6" className="text-lg self-start">
              {stepperOptions.STEPS[activeStep]}
            </h2>
          </div>
          <div className="text-center flex-1">
            <div>
              <h2 variant="h5" className="text-xl font-bold go-left">
                FACILITY OPERATION LOG
              </h2>
            </div>
          </div>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <GridContainer>
            <Grid className="flex justify-center items-center mt-2">
              <Controller
                name="confirmTrunk"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox {...field} checked={field.value || false} />
                    }
                    label="Trunk < 10"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sx={{ marginTop: "1rem" }}>
              <TextField
                label="Trunk Size"
                fullWidth
                type="number"
                size="small"
                {...register("trunkSize")}
                disabled={!confirmTrunk}
                error={!!errors.trunkSize}
                helperText={errors.trunkSize?.message}
              />
            </Grid>

            <Grid item xs={12} sx={{ marginTop: "1rem" }}>
              <TextField
                label="SMF REF No"
                fullWidth
                size="small"
                {...register("SMF_IGREF")}
                error={!!errors.SMF_IGREF}
                helperText={errors.SMF_IGREF?.message}
                onChange={async (e) => {
                  const value = e.target.value;
                  setValue("SMF_IGREF", value);

                  const valid = await trigger("SMF_IGREF");
                  if (valid) {
                    await validateSMFNo(value);
                    setFocus("pcbNos.0");
                  }
                }}
                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
              />
            </Grid>

            <Grid item xs={12} sx={{ marginTop: "1rem" }}>
              <TextField
                label="Warehouse No"
                fullWidth
                size="small"
                type="number"
                {...register("warehouseNo")}
                disabled
              />
            </Grid>

            <Grid item xs={12} sx={{ marginTop: "1rem" }}>
              <TextField
                label="Enter Box No"
                fullWidth
                size="small"
                {...register("boxNo")}
                disabled
                InputLabelProps={{
                  shrink: true,
                }}

                // defaultValue={}
              />
            </Grid>
          </GridContainer>

          <div className="mt-3">
            <div className="grid grid-cols-2 gap-5">
              {[...Array(10)].map((_, index) => (
                <TextField
                  key={index}
                  label={`Enter Unit Number ${index + 1}`}
                  fullWidth
                  {...register(`pcbNos.${index}`)}
                  disabled={index >= trunkSize}
                  error={!!errors.pcbNos?.[index]}
                  helperText={errors.pcbNos?.[index]?.message}
                  size="small"
                  onChange={async (e) => {
                    let val = e.target.value.toUpperCase();
                    if (val.length > 10) val = val.slice(0, 10);

                    setValue(`pcbNos.${index}`, val);

                    if (/^[A-Z]{5}[0-9]{5}$/.test(val)) {
                      // 🔥 DUPLICATE CHECK
                      if (isDuplicatePcb(val, index)) {
                        setPopupMsg({
                          message: {
                            header: "DISP-OPR-1",
                            body: "Duplicate PCB scanned",
                            buttonCode: 0,
                          },
                        });
                        setModalOpen(true);

                        setValue(`pcbNos.${index}`, "");
                        setFocus(`pcbNos.${index}`);
                        return;
                      }

                      const valid = await trigger(`pcbNos.${index}`);
                      if (valid) {
                        const apiValid = await validatePcbNo(val, index);
                        if (!apiValid) return;

                        if (index + 1 < trunkSize) {
                          setFocus(`pcbNos.${index + 1}`);
                        } else {
                          setFocus("remark");
                        }
                      }
                    }
                  }}
                  onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                />
              ))}
            </div>

            <div className="mt-5">
              <TextField label="Remarks" fullWidth {...register("remark")} />
            </div>

            {/* <div className="flex justify-center items-center w-full">
              <Button type="submit" variant="contained" disabled={!isValid}>
                Submit
              </Button>
            </div> */}

            <div className="flex justify-between items-center mt-5">
              <div className="flex flex-col gap-3">
                <Button variant="contained" onClick={handleExcelOpen}>
                  GENERATE REPORT
                </Button>
                <Button variant="contained" onClick={handleOpen}>
                  GENERATE EXCEL REPORT
                </Button>
              </div>
              <div className="flex">
                <Button type="submit" variant="contained" disabled={!isValid}>
                  Submit
                </Button>
              </div>
              <div style={{ width: "120px" }}></div>
            </div>
          </div>
        </form>
      </div>

      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}
      <ReportDialog dispatchDialog={dispatchDialog} />
      <AppModal
        message={popupMsg}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
};

export default DISPOPR1;
