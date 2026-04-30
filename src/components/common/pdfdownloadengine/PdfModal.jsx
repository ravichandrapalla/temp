import React, { useMemo, useState, useRef, useEffect } from "react";
import {
  Modal,
  Box,
  Tabs,
  Tab,
  Button,
  TextField,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  IconButton,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  TableContainer,
} from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

import { PDF_MODAL_CONFIG } from "./pdfModalConfig";
import { UPLOAD_SCHEMA, DOWNLOAD_SCHEMAS } from "./pdfSchemas";
import axios from "axios";
import {
  getAllLots,
  getLotOperations,
  getLotOperationsAndFileExistence,
  getPcbNosByTestAndLotNo,
  uploadOrDownloadPdf,
  validPcbNumber,
} from "../../../utils/url";
import { DownloadIcon, UploadIcon } from "lucide-react";
import MuiCustomSuccessModal from "../MuiCustomSuccessModal";
import GetButtons from "../ModalButtons";
import { useSelector } from "react-redux";
import FormSelect from "../../MuiComponents/FormSelect";
import generatePDF from "./generatePdf";

import { pcbNoValidationSchema } from "../../Schema/finalSchema";
import clsx from "clsx";
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: 350,
    },
  },
};

export default function PdfModal({ open, onClose, process, processCode }) {
  const isStqcUser = useSelector(
    (state) => state.productionDetails.productionDetails.isStqcUser
  );
  const config = PDF_MODAL_CONFIG({ isStqcUser })[processCode];
  const [tab, setTab] = useState(config.upload ? 1 : 1);
  const [successMessage, setSuccessMessage] = useState({});
  const [mode, setMode] = useState(config.download.modes[0].key);
  const [tableData, setTableData] = useState([]);
  const inputFileRef = useRef(null);
  const [lots, setLots] = useState([]);
  const [testRecords, setTestRecords] = useState([]);
  const [facility, setFacility] = useState();
  const [selectedLot, setSelectedLot] = useState("");
  const [selectedLotTest, setSelectedLotTest] = useState("");
  const [selectedFacility, setSelectedFacility] = useState("");
  const stateCode = useSelector((state) => state.login?.login?.stateCode);
  const [lotTests, setLotTests] = useState([]);
  const [isOprOne, setIsOprOne] = useState(null);
  // const [carriedByUser, setCarriedByUser] = useState([
  //   { label: "TPE", value: "STQC" },
  //   { label: "BEL", value: "BEL" },
  // ]);
  // const [selectedCarriedBy, setSelectedCarriedBy] = useState("");
  console.log("processcode -->", processCode);

  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const prodTestIdRef = useRef(null);
  const prodTestNameRef = useRef(null);
  const prodId = useSelector(
    (state) => state.productionDetails.productionDetails.activeProcessDetails
  );
  const { ModelId } = useSelector((state) => state?.login?.modelName);
  const {
    productionType: { UnitName: ProductionUnitName, UnitId },
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails,
  } = useSelector((state) => state?.productionDetails?.productionDetails);
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);

  const [selectedFile, setSelectedFile] = useState(null);

  // const schema = useMemo(() => {
  //   if (tab === 0 && config.upload) return UPLOAD_SCHEMA;
  //   return DOWNLOAD_SCHEMAS[mode];
  // }, [tab, mode]);
  let facilityType;
  if (isStqcUser) {
    facilityType = [
      { label: "BEL", value: "BEL" },
      { label: "TPE", value: "STQC" },
    ].reverse();
  } else {
    facilityType = [
      { label: "BEL", value: "BEL" },
      { label: "TPE", value: "STQC" },
    ];
  }
  if (isStqcUser) {
    facilityType.push();
  }

  const formMethods = useForm({
    resolver: yupResolver(pcbNoValidationSchema),
    defaultValues: { pcbNo: "" },
    mode: "onChange",
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    resetField,
    setError,
    trigger,
    reset,
    watch,
  } = formMethods;
  const pcbNo = watch("pcbNo");

  // Reference to the hidden file input

  const getLink = async () => {
    return { "INSP-OPR-2 THERMAL": true, "INSP-OPR-2 VIBRATION": false };
  };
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

  const onUpload = async (file) => {
    // const file = data.file[0];
    console.log("file is ", file);

    // File type validation
    if (file.type !== "application/pdf") {
      modal.show({
        header: "Error",
        msg: "Please Upload Pdf files",
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });

      return;
    }
    console.log("file size -->", file.size, 10 * 1024 * 1024);

    // File size validation (10MB limit)
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes
    if (file.size > MAX_FILE_SIZE) {
      modal.show({
        header: "Error",
        msg: "File size must be less than 10MB",
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });

      return;
    }
    // return;

    const formData = {
      prodId: prodId,
      sbuId: sbuId,
      prodTestId: prodTestIdRef?.current || null,
      lotNumber: selectedLot,
      operatorId: staffNo,
      isStqcUser,
    };
    console.log("prodTestNameRef", prodTestNameRef);

    try {
      const fd = new FormData();
      fd.append("prodId", formData.prodId);
      fd.append("sbuId", formData.sbuId);
      fd.append("prodTestId", formData.prodTestId);
      fd.append("operatorId", formData.operatorId);
      fd.append("lotNumber", formData.lotNumber);
      fd.append("file", file); // PDF file
      fd.append("isStqcUser", isStqcUser);
      fd.append(
        "fileName",
        prodTestNameRef.current ? prodTestNameRef.current : file.name
      );
      if (!file) return;

      const resp = await axios.post(`${uploadOrDownloadPdf}`, fd);
      if (resp.data.Status == "OK") {
        setSuccessMessage({ msg: "File Uploaded Successfully" });
        setTestRecords((prev) =>
          prev.map((obj) => {
            if (obj.prodTestId === prodTestIdRef?.current) {
              return { ...obj, fileExistance: true };
            }
            return obj;
          })
        );
      }
      //   console.log("UPLOAD", data);
    } catch (error) {
      // const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      // modal.show({
      //   header: msgHeader,
      //   msg: msg,
      //   status: "error",
      //   footer: <GetButtons btnCode={msgType} />,
      // });
      //   alert(error.message);

      const { msgHeader, msg, msgType } = error.response.data.ShowMessage || {
        msgHeader: "Error",
        msg: "Some thing went wrong",
        msgType: 0,
      };
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
    }
  };

  const onDownload = async (prodTestId, prodTestName) => {
    try {
      const fd = new FormData();
      fd.append("prodId", prodId);
      fd.append("sbuId", sbuId);
      fd.append("prodTestId", prodTestId);
      fd.append("operatorId", staffNo);
      fd.append("lotNumber", selectedLot);
      fd.append("isDownload", true);

      fd.append("isStqcUser", selectedFacility === "BEL" ? false : isStqcUser);

      const resp = await axios.post(uploadOrDownloadPdf, fd, {
        responseType: "blob",
      });

      const blob = new Blob([resp.data], { type: "application/pdf" });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${prodTestName}.pdf`;
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage || {
        msgHeader: "Error",
        msg: "Some thing went wrong",
        msgType: 0,
      };
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
    }
  };

  0;

  // Function to trigger file input click when the user clicks the icon
  const triggerFileInput = (prodTestId, prodTestName) => {
    prodTestIdRef.current = prodTestId;
    prodTestNameRef.current = prodTestName;
    if (inputFileRef?.current) {
      console.log("triggered");
      inputFileRef.current.click(); // Triggers the file input click
    }
  };
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    console.log("happening", file);
    onUpload(file);
    // setSelectedFile(data);
  };
  useEffect(() => {
    const payload = {
      prodId: Number(prodId),
      unitId: Number(UnitId),
      SbuId: Number(sbuId),
      modelId: Number(ModelId),
    };

    async function getLotDetails() {
      try {
        console.log("acalling");
        const { data } = await axios.post(getAllLots, payload);
        if (data.Status === "OK") {
          if (data.data.length > 0) {
            const formattedData = data?.data?.map((obj) => ({
              label: obj.LotNumber,
              value: obj.LotNumber,
            }));
            setLots(formattedData);
          }
        }
      } catch (error) {
        const { msgHeader, msg, msgType } = error.response?.data
          ?.ShowMessage || {
          msgHeader: "Error",
          msg: "Some thing went wrong",
          msgType: 0,
        };
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={msgType} />,
        });
        // const newState = {
        //   message: {
        //     header: msgHeader,
        //     body: msg,
        //     buttonCode: msgType,
        //   },
        // };

        // setPopupMsg(newState);
        // setModalOpen(true);
      }
    }

    getLotDetails();
  }, []);

  useEffect(() => {
    if (!selectedLot) {
      setTestRecords([]);
      return;
    }
    // const params = {
    //   prodId: prodId,
    //   processCode: processCode,
    //   sbuId: sbuId,
    //   lotNumber: selectedLot,
    // };
    async function getOperationAndFileExistanceDetails() {
      console.log("selecxted facility -->", selectedFacility);

      const stqcUserFlip = selectedFacility === "BEL" ? false : isStqcUser;

      const payload = {
        prodId,
        processCode,
        sbuId,
        lotNumber: selectedLot,
        isStqcUser: stqcUserFlip,
      };
      const resp = await axios.post(getLotOperationsAndFileExistence, payload);
      if (resp.data.Status == "OK") {
        setTestRecords(resp.data?.data);
      }
    }
    getOperationAndFileExistanceDetails();
  }, [selectedLot]);

  useEffect(() => {
    let payload = {
      prodId: prodId,
      processCode: processCode,
    };
    async function getLotTests() {
      const updatedPayload = Object.assign(
        {},
        payload,
        tab === 1
          ? {
              isOprOne:
                mode === "HUNDRED_PERCENT"
                  ? true
                  : processCode === "PCBTS"
                  ? true
                  : false,
            }
          : {}
      );
      const resp = await axios.post(`${getLotOperations}`, updatedPayload);

      if (resp.data.Status == "OK") {
        const formattedData = resp.data?.data?.map((obj) => ({
          label: obj.operationName,
          // value: obj.prodTestId,
          value: obj.operationName,
        }));
        setLotTests(formattedData);
      }
    }
    getLotTests();
  }, [mode]);

  const renderField = (obj) => {
    const { name, type, dataKey, defaultSelected, disabled } = obj;

    switch (type) {
      case "dropDown": {
        let data;
        let selectedValue;

        if (dataKey === "facilityType") {
          data = facilityType;
          selectedValue = selectedFacility;
        } else if (dataKey === "lotTests") {
          console.log("lot test data -->", lotTests, selectedLotTest);
          data = lotTests;
          selectedValue = selectedLotTest;
        } else if (dataKey === "lots") {
          data = lots;
          selectedValue = selectedLot;
        }
        //  else if (dataKey === "carriedBy") {
        //   data = carriedByUser;
        //   selectedValue = selectedCarriedBy;
        // }
        const handleOnChange = (e) => {
          if (dataKey === "facilityType") {
            setSelectedFacility(e.target.value);
          } else if (dataKey === "lots") {
            setSelectedLot(e.target.value);
            return;
          } else if (dataKey === "lotTests") {
            console.log("lot test selected -->", e.target);
            setSelectedLotTest(e.target.value);
          }
          //  else if (dataKey === "carriedBy") {
          //   setSelectedCarriedBy(e.target.value);
          //   console.log("setting carried By -->", e.target.value);
          // }
        };
        console.log("selected valude 0-->", selectedValue);

        return (
          <FormControl fullWidth size="small">
            <InputLabel id="select-id">
              {name
                ?.replace(/([A-Z])/g, " $1")
                ?.replace(/^./, (str) => str.toUpperCase())}
            </InputLabel>
            <Select
              size="small"
              MenuProps={MenuProps}
              value={
                selectedValue
                  ? selectedValue
                  : defaultSelected
                  ? data?.[0]?.value
                  : null
              }
              defaultValue={defaultSelected ? data?.[0]?.value : ""}
              onChange={handleOnChange}
              disabled={disabled}
              labelId="select-id"
              label="check"
            >
              {data?.map((opt, index) => {
                const { label, value } = opt;
                return (
                  <MenuItem key={index} value={value}>
                    {label}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
        );
      }
      case "textInput": {
        console.log("registering -->", name);
        return (
          <TextField
            key={name}
            fullWidth
            margin="dense"
            size="small"
            label={name
              .replace(/([A-Z])/g, " $1")
              .replace(/^./, (str) => str.toUpperCase())}
            {...register(name)}
            error={!!errors[name]}
            helperText={errors[name]?.message}
          />
        );
      }
    }
    // return (
    //   <TextField
    //     key={name}
    //     fullWidth
    //     margin="dense"
    //     size="small"
    //     label={name
    //       .replace(/([A-Z])/g, " $1")
    //       .replace(/^./, (str) => str.toUpperCase())}
    //     {...register(name)}
    //     error={!!errors[name]}
    //     helperText={errors[name]?.message}
    //   />
    // );
  };
  useEffect(() => {
    setSelectedLot("");
  }, [selectedFacility]);
  const getDataToGeneratePdf = async () => {
    if (processCode === "PCBTS") {
      if (!selectedLotTest || !watch("pcbNo") || errors?.pcbNo) {
        modal.show({
          header: "Error",
          msg: "Please select Test and Pcb No",
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
        return;
      }
    }

    if (mode === "LOT_WISE") {
      if (!selectedLotTest || !selectedLot) {
        modal.show({
          header: "Error",
          msg: "Please select Lot Test and Lot No",
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
        return;
      }
    } else if (mode === "PCB_WISE") {
      if (!selectedLotTest || !watch("pcbNo") || errors?.pcbNo) {
        modal.show({
          header: "Error",
          msg: "Please select Lot Test and Pcb No",
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
        return;
      }
    } else if (mode === "HUNDRED_PERCENT") {
      if (!selectedLotTest || !watch("pcbNo") || errors?.pcbNo) {
        modal.show({
          header: "Error",
          msg: "Please select Lot Test and Pcb No",
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
        return;
      }
    }
    try {
      const payload = {
        prodId,
        sbuId,
        testName: selectedLotTest,
        processCode,
        isStqcUser: selectedFacility === "BEL" ? false : isStqcUser,
        // carriedBy: selectedCarriedBy,
      };
      if (mode === "LOT_WISE") {
        payload.lotNumber = selectedLot;
      } else {
        payload.pcbNo = watch("pcbNo");
      }
      const resp = await axios.post(getPcbNosByTestAndLotNo, payload);
      if (resp.data.Status == "OK") {
        // generatePDF(resp.data?.data || []);
        // console.log("data passing -->", resp?.data?.data);

        // generateInspectionReport(resp.data?.data);
        generatePDF(resp.data?.data);
        return;
      }

      if (resp.data.ShowMessage) {
        const { msgHeader, msg, msgType } = resp.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={msgType} />,
        });
      }
    } catch (error) {
      console.log(error);
      const { msgHeader, msg, msgType } = error.response?.data?.ShowMessage || {
        msgHeader: "Error",
        msg: "Some thing went wrong",
        msgType: 0,
      };
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={{ width: "40vw", p: 3, bgcolor: "#fff", mx: "auto", mt: "10%" }}>
        <Tabs
          value={tab}
          onChange={(_, v) => {
            if (v === 0) {
              (async function getUploadData() {
                const data = await getLink();
                setTableData(data);
                setTab(v);
              })();
            } else {
              setTab(v);
            }
            setSelectedFacility("");
            setSelectedLot("");
            setSelectedLotTest("");
          }}
          centered
        >
          {config.upload && <Tab label="UPLOAD" />}
          <Tab label="DOWNLOAD" />
        </Tabs>

        {/* UPLOAD */}
        {tab === 0 && config.upload && (
          <Box mt={2} component="form" onSubmit={handleSubmit(onUpload)}>
            <Typography
              fontWeight="bold"
              className={clsx(processCode == "PCBTS" && "opacity-50")}
            >
              {config.uploadConfig.title}
            </Typography>
            {config.uploadFields && (
              <Box
                sx={{
                  display: "flex",
                  columnGap: "2rem",
                  width: "100%",
                  padding: "1rem 0rem",
                }}
              >
                {config.uploadFields?.map(renderField)}
                {/* <FormControl fullWidth size="small">
                  <InputLabel>{"Facility Type"}</InputLabel>
                  <Select
                    size="small"
                    MenuProps={MenuProps}
                    value={facility}
                    // sx={{ width: "40%" }}
                    defaultValue="BEL"
                    label="Facility Type"
                    onChange={(e) => setFacility(e.target.value)}
                    disabled
                  >
                    {["BEL"]?.map((opt, index) => (
                      <MenuItem key={index} value={opt}>
                        {opt}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl fullWidth size="small">
                  <InputLabel>{"Select lot"}</InputLabel>
                  <Select
                    size="small"
                    MenuProps={MenuProps}
                    // sx={{ width: "40%" }}
                    value={selectedLot}
                    onChange={(e) => setSelectedLot(e.target.value)}
                    label="Select lot"
                  >
                    {lots?.map((opt, index) => (
                      <MenuItem key={index} value={opt.LotNumber}>
                        {opt.LotNumber}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl> */}
                {/* {error && <FormHelperText>{error.message}</FormHelperText>} */}
              </Box>
            )}

            {testRecords?.length > 0 && (
              <TableContainer sx={{ maxHeight: "300px" }}>
                <Table sx={{ mt: 2 }} aria-label="Inspection PDFs" stickyHeader>
                  <TableHead sx={{ backgroundColor: "#0067cc" }}>
                    <TableRow
                      sx={{
                        "& .MuiTableCell-root": {
                          backgroundColor: "#0067cc",
                        },
                      }}
                    >
                      <TableCell sx={{ color: "#fff" }}>
                        Attachment Name
                      </TableCell>
                      <TableCell sx={{ color: "#fff" }}>Download</TableCell>
                    </TableRow>
                  </TableHead>

                  <tbody>
                    {testRecords?.map((obj, index) => {
                      console.log("obs --> ", obj);
                      return (
                        <TableRow key={index}>
                          <TableCell>{obj.operationName}</TableCell>
                          <TableCell>
                            <IconButton>
                              {obj.fileExistance ? (
                                <UploadIcon
                                  color="green"
                                  onClick={() =>
                                    onDownload(
                                      obj.prodTestId,
                                      obj.operationName
                                    )
                                  }
                                />
                              ) : (
                                <UploadIcon
                                  color="red"
                                  onClick={() =>
                                    triggerFileInput(
                                      obj.prodTestId,
                                      obj.operationName
                                    )
                                  }
                                />
                              )}
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </tbody>
                </Table>
              </TableContainer>
            )}

            {/* Hidden file input */}
            {/* <div ref={inputFileRef}>Hello</div> */}
            <input
              ref={inputFileRef}
              type="file"
              accept="application/pdf"
              onChange={handleFileSelect}
              style={{ display: "none" }}
            />
            {/* <input
              type="file"
              accept="application/pdf"
              ref={inputFileRef}
              {...register("file")}
            /> */}

            {errors.file && (
              <Typography color="error">{errors.file.message}</Typography>
            )}

            {/* <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 2 }}
              disabled={!isValid}
            >
              Upload PDF
            </Button> */}
          </Box>
        )}

        {/* DOWNLOAD */}
        {tab === (config.upload ? 1 : 0) && (
          <Box mt={2} component="form" onSubmit={handleSubmit(onDownload)}>
            {config.download.modes.length > 1 && (
              <Tabs
                value={mode}
                onChange={(_, v) => {
                  setMode(v);
                  setSelectedFacility("");
                  setSelectedLot("");
                  setSelectedLotTest("");
                  reset();
                }}
                centered
              >
                {config.download.modes.map((m) => (
                  <Tab key={m.key} value={m.key} label={m.label} />
                ))}
              </Tabs>
            )}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                columnGap: "1rem",
                paddingTop: "1rem",
              }}
            >
              {config.download.modes
                .find((m) => m.key === mode)
                .fields.map(renderField)}
            </Box>

            <Button
              type="button"
              fullWidth
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={getDataToGeneratePdf}
              // disabled={!isValid}
            >
              Generate / Download PDF
            </Button>
          </Box>
        )}
        {successMessage?.msg && (
          <MuiCustomSuccessModal message={successMessage} />
        )}
      </Box>
    </Modal>
  );
}
