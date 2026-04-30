import React, { useCallback, useEffect } from "react";
import {
  Modal,
  Box,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Button,
  Typography,
  Select,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { SMT_OUT_PDF } from "../Schema/finalSchema";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { useSelector } from "react-redux";
import axios from "axios";
import { getPcbDetailsByPcbNo, validPcbNumber } from "../../utils/url";
import GetButtons from "./ModalButtons";
import { Regex } from "lucide-react";
import FormTextField from "../MuiComponents/FormTextField";
import FormLayout from "../MuiComponents/FormLayout";
import FormSelect from "../MuiComponents/FormSelect";

const testTypeOptions = [
  { label: "SMT-OPR-2:SMT AOI-TOP", value: "T" },
  { label: "SMT-OPR-2:SMT AOI-BOTTOM", value: "B" },
];

export default function PdfModal({ open, onClose }) {
  const [tab, setTab] = React.useState(0);

  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );
  const { productionSubType, productionType } = productionDetails;
  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails,
  } = useSelector((state) => state?.productionDetails?.productionDetails);
  const { stateCode, sbuId } = useSelector((state) => state.login?.login);
  const activeProcessCode = useSelector(
    (state) => state.productionDetails?.activeProcessCode
  );
  const prodYear = useSelector((state) => state.login?.login?.prodYear);
  const prodId = useSelector(
    (state) => state.productionDetails.productionDetails.activeProcessDetails
  );
  const ModelId = useSelector(
    (state) => state.login?.login?.modelName?.ModelId
  );
  const isStqcUser = useSelector(
    (state) => state.productionDetails.productionDetails.isStqcUser
  );
  const stateId = useSelector((state) => state?.login?.login?.stateId);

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
  const formMethods = useForm({
    resolver: yupResolver(SMT_OUT_PDF),
    defaultValues: { pcbNo: "", testType: getDefaultValue() },
    mode: "onChange",
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    watch,
    trigger,
    resetField,
    setError,
  } = formMethods;

  const selectedFile = watch("file");

  // ---------------------- UPLOAD LOGIC -----------------------
  const onUploadSubmit = async (formData) => {
    // try {
    //   const fd = new FormData();
    //   fd.append("name", formData.name);
    //   fd.append("email", formData.email);
    //   fd.append("description", formData.description);
    //   fd.append("file", formData.file[0]); // PDF file
    //   console.log("fd", fd);
    //   // const response = await fetch("/api/upload-pdf", {
    //   //   method: "POST",
    //   //   body: fd,
    //   // });
    //   // if (!response.ok) throw new Error("Upload failed");
    //   // alert("PDF uploaded successfully!");
    //   // reset();
    // } catch (error) {
    //   alert(error.message);
    // }
  };

  // ---------------------- DOWNLOAD LOGIC -----------------------
  const onDownloadSubmit = async (formData) => {
    const { pcbNo } = formData;

    try {
      const payload = {
        pcbNo: pcbNo,
        processCode: activeProcessCode,
        operationName: "SMT-OPR-2:SMT AOI-TOP",
        prodId: prodId,
        sbuId,
        modelId: ModelId,
        prodYear: prodYear,
        stateId: stateId,
      };
      const resp = await axios.post(getPcbDetailsByPcbNo, payload);
      if (resp.data.Status == "OK") {
        const dataObj = resp.data?.data;
        generatePDF(dataObj, watch("testType"));
        resetField("pcbNo");
        console.log("hello");
      }
    } catch (error) {
      const { msgHeader, msg, msgType } =
        error.response?.data?.ShowMessage || {};
      modal.show({
        header: msgHeader || "Error",
        msg: msg || "Some thing went wrong",
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
    } finally {
      reset();
    }
  };
  const generatePDF = (data, testType) => {
    // const doc = new jsPDF();
    const result = data?.result?.[0];
    const testDetails = data?.testDetails;
    const doc = new jsPDF("l", "mm");
    const logoBase64 =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABgUAAAN5CAMAAAAfDMuzAAAAAXNSR0IB2cksfwAAAAlwSFlzAAALEwAACxMBAJqcGAAAAwBQTFRFAAAAAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vAK7vfFkXrAAAAQB0Uk5TABgzTmqAjJWfqbK8x9Pe6vX/9/b08/Lx8O/u7ezr6ejn5uXk4+Lh4N/d3Nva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"; // Replace with your actual base64 logo
    console.log("data", data);

    // Adding logo to the header
    doc.addImage(logoBase64, "PNG", 8, 8, 15, 15); // Adjust image position and size as needed

    // Title of the document
    doc.setFontSize(20);
    doc.setTextColor(0, 0, 255); // Blue text color for the title
    doc.text(
      testType === "T" ? "SMT AOI-TOP REPORT" : "SMT AOI-BOTTOM REPORT",
      110,
      20
    );

    // Add date and time in the header
    doc.setFontSize(10);
    doc.setTextColor(128, 128, 128); // Gray text color for the date
    doc.text(`DATE & TIME: ${result?.serverDateTime}`, 230, 20);

    // Test Details Section
    doc.setFontSize(14);
    doc.text("Test Details", 14, 35);

    doc.setFontSize(10);
    // doc.text("Test No.: 4.1.1", 14, 50);
    // doc.text(
    //   "Test Name: Automatic Optical Inspection (AOI) on populated PCB for SMD components",
    //   14,
    //   55
    // );
    // doc.text("Procedure: As per section 4.1.1 of EVM QC DOC", 14, 60);
    // doc.text(
    //   "Observation: AOI machine automatically carry out the inspection and checks if the following defects exists:",
    //   14,
    //   65
    // );
    // doc.text(
    //   "1) Placement defects (Missing components, Wrong orientation)",
    //   14,
    //   70
    // );
    // doc.text("2) Solder defects (Bridging, Insufficient soldering)", 14, 75);
    // doc.text("3) Defects related to Marking on component", 14, 80);
    // doc.text(
    //   "PASS/FAIL Limits: PASS if No defect found by AOI machine, FAIL otherwise",
    //   14,
    //   85
    // );

    // Test Results Section
    doc.setFontSize(14);
    doc.text("Test Results", 14, 100);

    function formatStringWithLineBreaks(str) {
      let result = "";
      for (let i = 0; i < str.length; i++) {
        const char = str[i];
        if (!isNaN(parseInt(char))) {
          // Check if the character is a digit
          result += "\n"; // Add a newline before the digit
        }
        result += char; // Append the character to the result
      }
      return result;
    }

    const records = [
      ["Test No", testDetails?.testNo],
      ["Test Name", testDetails?.testName],
      ["Procedure", testDetails?.procedure],
      ["Observation", formatStringWithLineBreaks(testDetails?.observation)],
      ["PASS/FAIL Limits", testDetails?.passFailCriteria],
    ];
    autoTable(doc, {
      startY: 40,
      body: records,
      theme: "grid",
      headStyles: {
        lineWidth: 0.2,
        lineColor: [0, 0, 0],
      },
      bodyStyles: { lineWidth: 0.2, lineColor: [0, 0, 0] },
      styles: {
        fontSize: 10,
        cellPadding: 1.5,
        halign: "left",
      },
    });
    //   {
    //     "OperatorName": "Kavitha M (212416)",
    //     "uniqueItemId": "BTNAC00652",
    //     "oprationStatus": "F",
    //     "operationName": "SMT-OPR-2:SMT AOI-TOP",
    //     "prodId": 9,
    //     "operatorId": 212416,
    //     "logTime": "10-12-2025 10:37:1237"
    // }

    autoTable(doc, {
      startY: 105,
      head: [["SI No.", "PCB/UNIT No.", "STATUS", "DATE TIME", "OPERATOR"]],
      body: [
        [
          "1",
          result?.uniqueItemId,
          result?.oprationStatus,
          result?.logTime,
          result?.OperatorName,
        ],
      ],
      headStyles: {
        lineWidth: 0.2,
        lineColor: [0, 0, 0],
      },
      bodyStyles: { lineWidth: 0.2, lineColor: [0, 0, 0] },
      theme: "striped",
      styles: {
        fontSize: 10,
        cellPadding: 3,
        halign: "center",
      },
    });

    // Footer (optional)
    doc.setFontSize(10);
    doc.setTextColor(169, 169, 169); // Light gray for footer
    doc.text(
      "All Rights reserved ® Bharat Electronics Limited",
      15,
      doc.internal.pageSize.height - 10
    );

    // Save the generated PDF
    doc.save("SMT_AOI_Report.pdf");
  };
  const pcbNo = watch("pcbNo");
  // useEffect(() => {
  //   if (!pcbNo || errors?.pcbNo) return;

  // }, [pcbNo]);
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
          sbuId,
        };
        const resp = await axios.post(validPcbNumber, payload);
        if (!resp.data.valid) {
          setError("pcbNo", { type: "custom", message: resp.data.message });
        }
      }
    }

    validatePcbNo();
  }, [pcbNo]);

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 520,
          bgcolor: "background.paper",
          boxShadow: 24,
          p: 3,
          borderRadius: 2,
        }}
      >
        <Tabs value={tab} onChange={(e, v) => setTab(v)} centered>
          <Tab label="Upload" />
          <Tab label="Download" />
        </Tabs>

        {/* ---------------- UPLOAD TAB ---------------- */}
        {tab === 0 && (
          <Box mt={2} component="form" onSubmit={handleSubmit(onUploadSubmit)}>
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} disabled>
                <Typography>Upload PDF</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {/* Normal MUI Fields */}
                <TextField
                  fullWidth
                  label="Name"
                  margin="dense"
                  {...register("name", { required: "Name is required" })}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />

                <TextField
                  fullWidth
                  label="Email"
                  margin="dense"
                  {...register("email", { required: "Email is required" })}
                  error={!!errors.email}
                  helperText={errors.email?.message}
                />

                <TextField
                  fullWidth
                  label="Description"
                  margin="dense"
                  multiline
                  rows={3}
                  {...register("description")}
                />

                {/* File Upload */}
                <Typography mt={2} fontWeight="bold">
                  Select PDF File
                </Typography>

                <input
                  type="file"
                  accept="application/pdf"
                  {...register("file", { required: "PDF file is required" })}
                />

                {errors.file && (
                  <Typography color="error" variant="caption">
                    {errors.file.message}
                  </Typography>
                )}

                {/* Preview file name */}
                {selectedFile?.length > 0 && (
                  <Typography variant="body2" mt={1}>
                    Selected: {selectedFile[0].name}
                  </Typography>
                )}

                <Button
                  variant="contained"
                  fullWidth
                  type="submit"
                  sx={{ mt: 2 }}
                >
                  Upload PDF
                </Button>
              </AccordionDetails>
            </Accordion>
          </Box>
        )}

        {/* ---------------- DOWNLOAD TAB ---------------- */}
        {tab === 1 && (
          <Box
            mt={2}
            component="form"
            onSubmit={handleSubmit(onDownloadSubmit)}
          >
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>Download PDF</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {/* Fields used to search PDF */}
                <FormProvider {...formMethods}>
                  <FormLayout cols={1} rows={3} gap={0}>
                    <FormTextField
                      name="testingFacility"
                      label="Select Testing Facility"
                      value={isStqcUser ? "STQC" : "BEL"}
                      disabled
                      error={!!errors?.testingFacility}
                      helperText={errors?.testingFacility?.message}
                      // needCapital={true}
                    />
                    <FormSelect
                      name="testType"
                      label="Select Test Type"
                      options={testTypeOptions}
                      disabled={
                        !productionSubType?.UnitName.includes("LOGIC") ||
                        (productionSubType?.UnitName.includes("LOGIC") &&
                          productionType?.UnitName?.includes("BU"))
                      }
                      // disabled={!pcbNo || errors?.pcbNo}
                    />
                    {/* <TextField
                      fullWidth
                      label="Select Testing Facility"
                      margin="dense"
                      {...register("testingFacility", {
                        required: "NameTesting Facility is required",
                      })}
                      // defaultValue={"STQC"}
                      value={isStqcUser ? "STQC" : "BEL"}
                      disabled
                      error={!!errors?.testingFacility}
                      helperText={errors?.testingFacility?.message}
                    /> */}
                    {/* <TextField
                  fullWidth
                  label="Select Test Type"
                  margin="dense"
                  {...register("testType", {
                    required: "Test Type is required",
                  })}
                  defaultValue={"SMT-OPR-2:SMT AOI-TOP"}
                  disabled
                  error={!!errors?.testType}
                  helperText={errors?.testType?.message}
                /> */}
                    {/* <Select
                      name="Select"
                      id="testType-selection"
                      fullWidth
                      {...register("testType")}
                      // value={selectedClid}
                      // onChange={(e) => {
                      //   setSelectedClid(e.target.value);
                      //   handleDataSet(e.target.value);
                      // }}
                    >
                      {testTypeOptions?.map((obj, index) => (
                        <option key={obj.key} value={obj.value}>
                          {obj.value}
                        </option>
                      ))}
                    </Select> */}
                    <FormTextField
                      name="pcbNo"
                      label="Select Pcb No"
                      needCapital={true}
                    />
                    {/* <TextField
                      fullWidth
                      label="Select Pcb No"
                      margin="dense"
                      {...register("pcbNo", {
                        required: "Pcb No is required",
                      })}
                      error={!!errors?.pcbNo}
                      helperText={errors?.pcbNo?.message}
                    /> */}
                    <Button
                      variant="outlined"
                      fullWidth
                      type="submit"
                      sx={{ mt: 2 }}
                      disabled={!isValid}
                    >
                      Download PDF
                    </Button>
                  </FormLayout>
                </FormProvider>
              </AccordionDetails>
            </Accordion>
          </Box>
        )}
      </Box>
    </Modal>
  );
}
