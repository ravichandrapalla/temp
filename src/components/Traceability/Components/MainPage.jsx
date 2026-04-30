import {
  Box,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from "@mui/material";
import Modal from "@mui/material/Modal";
import { useEffect, useState } from "react";
// import SearchSerialForm from "./ui/SearchSerialForm";
// import TraceabilityNodeGraph from "./components/TraceabilityNodeGraph";
import OperationHistoryTable from "./ui/OperationHistoryTable";
import TraceabilityD3Tree from "./ui/TraceabilityD3Tree";

// import ComponentTraceTabs from "./components/ComponentTraceTabs";
// import DeepTraceDialog from "./components/DeepTraceDialog";

// import useTraceabilitySearch from "./hooks/useTraceabilitySearch";
// import useOperationHistory from "./hooks/useOperationHistory";
// import useComponents from "./hooks/useComponents";
// import useOperatorInfo from "./hooks/useOperatorInfo";
import CloseIcon from "@mui/icons-material/Close";
import { useSelector } from "react-redux";
import GetButtons from "../../common/ModalButtons";
import * as svc from "../api/traceabilityService";
import useComponents from "../hooks/useComponents";
import useOperationHistory from "../hooks/useOperationHistory";
import useOperatorInfo from "../hooks/useOperatorInfo";
import useTraceabilitySearch from "../hooks/useTraceabilitySearch";
import extractShowMessage from "../utils/errorUtils";
import { BELDetailsTable } from "./ui/BELDetailsTable";
import ComponentTraceTable from "./ui/ComponentTraceTable";
import DeepTraceDialog from "./ui/DeepTraceDialog";
import DeepTraceDialogV2 from "./ui/DeepTraceDialogV2";
import { IGQAStatusTable } from "./ui/IGQAStatusTable";
import McidDataTable from "./ui/McidDataTable";
import { OEMDetailsTable } from "./ui/OEMDetailsTable";
import { ReworkMultiTableComponent } from "./ui/ReworkMultiTableComponent";
import SearchSerialForm from "./ui/SearchSerialForm";
import { WidthFull } from "@mui/icons-material";
import Lottie from "lottie-react";
import TrailLoading from "../../../animations/Loading animation blue.json";
import OperationHistory from "./ui/operationHistory/OperationHistory";
import Components from "./ui/operationHistory/Components";
// import { IGQAQCTestTable } from "./ui/IGQAQCTestTable";

const style = {
  width: "100%",
  height: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const getMappedPayload = ({ actualLabel }) => {
  console.log("target label", actualLabel);
  if (actualLabel === "Search by Serial Number") {
    console.log("target ", "serialNo");
    return "serialNo";
  } else if (actualLabel === "Unit Serial Number") {
    console.log("target ", "unitSerialNo");
    return "unitSerialNo";
  } else if (actualLabel === "PCB Serial Number") {
    console.log("target ", "pcbSerialNo");
    return "pcbSerialNo";
  }
};

function MainPage({ label }) {
  const stateId = useSelector((state) => state?.login?.login?.stateId);
  const {
    search,
    loading: searching,
    nodes,
    setNodes,
    clearData,
  } = useTraceabilitySearch({
    label: getMappedPayload({ actualLabel: label }),
  });
  const {
    load: loadOps,
    table: opsTable,
    mcidTable: mcidData,
    setTable,
    tableHeader,
  } = useOperationHistory();
  const {
    load: loadComponents,
    data: componentsData,
    setData,
    tableHeader: componentTableHeader,

    // setError: setComponentsDataApiError,
  } = useComponents();
  console.log("comp -->", componentTableHeader);
  const { load: loadOperator, info: operatorInfo } = useOperatorInfo();
  const [multiTableData, setMultiTableData] = useState({});
  const [selectedNode, setSelectedNode] = useState(null);
  const [multiTableDialogOpen, setMultiTableDialogOpen] = useState(false);
  const [serial, setSerial] = useState("");
  const [reworkDataDialogOpen, setReworkDataDialogOpen] = useState(false);
  const [apiLoading, setApiLoading] = useState(false);
  const [deepDialog, setDeepDialog] = useState({
    open: false,
    title: "",
    sections: [],
  });
  const [deepDialogV2, setDeepDialogV2] = useState({
    open: false,
    title: "",
    sections: [],
    key: "",
  });
  const [reworkData, setReworkData] = useState({});
  const { ModelId } = useSelector((state) => state?.login?.modelName);
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const prodYear = useSelector((state) => state.login?.login?.prodYear);
  const prodId = useSelector(
    (state) => state.productionDetails.productionDetails.activeProcessDetails
  );

  const onSearch = async (serialNumber) => {
    setSerial(serialNumber);
    if (!serialNumber) {
      clearData();
      setTable(null);
      setData(null);
      setTable([]);
      setNodes({});
      return;
    }
    // await search(serialNumber);
    try {
      await search(serialNumber);
    } catch (err) {
      console.log("errors here is ----->", err);
      if (err?.header) {
        showBackendModal(err);
      } else {
        modal.show({
          header: "Unexpected Error",
          msg: "Unexpected Response from Backend",
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      }
    }
  };

  const onNodeClick = async (node) => {
    // load operation history
    console.log("clicked node");
    setApiLoading(true);
    setData(null);
    try {
      const resp = await loadOps({
        // serialNumber: node.value || node.uniqueItemId,
        // processType: node.pcbName || node.unitName,
        ...node,
      });

      console.log(resp);
      if (resp?.ShowMessage) {
        const { msgHeader, msg, msgType } = resp.ShowMessage;
        if (msg) {
          modal.show({
            header: msgHeader,
            msg: msg,
            status: "error",
            footer: <GetButtons btnCode={msgType} />,
          });
          setSelectedNode(null);
        }
      }
    } catch (err) {
      console.log("errors here is ----->", err);
      if (err?.header) {
        showBackendModal(err);
      } else {
        modal.show({
          header: "Unexpected Error",
          msg: "Unexpected Response from Backend",
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      }
      // const { msgHeader, msg, msgType } = error.response.ShowMessage;
      // modal.show({
      //   header: msgHeader,
      //   msg: msg,
      //   status: msgType,
      //   footer: <GetButtons btnCode={0} />,
      // });
      setSelectedNode(null);
    } finally {
      setApiLoading(false);
    }

    // open operation table area (opsTable)
    // We'll just rely on opsTable state and show table below
  };

  const onComponentsClick = async (node) => {
    console.log("clicked components", node);
    setApiLoading(true);
    try {
      await loadComponents(node);
      setTable(null);
    } catch (err) {
      console.log("errors here is ----->", err);
      if (err?.header) {
        showBackendModal(err);
      } else {
        modal.show({
          header: "Unexpected Error",
          msg: "Unexpected Response from Backend",
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      }
    } finally {
      setApiLoading(false);
    }

    // show components section - will be rendered below
  };

  const onOperatorClick = async (cell) => {
    // cell looks like "Nandhini(81001445)" - extract staff no

    const staff = String(cell).match(/\((\d+)\)/)?.[1] || cell;
    console.log("cell data --> ", cell);

    const res = await loadOperator({
      staffNo: cell?.operatorId,
      modelId: cell?.modelId,
      sbuId: cell?.sbuId,
    });
    // prepare DeepTraceDialog with a single table from operatorInfo
    const rows = res?.data || [];
    const headers = ["STAFF NO", "OPERATION NAME", "ROLE DESCRIPTION"];
    // const dataRows = rows.slice(1) || [];
    setDeepDialog({
      open: true,
      title: "Operator Info",
      sections: [{ title: "Operator Info", headers, rows: rows }],
    });
  };

  const onOSDClick = async (cell) => {
    console.log("rowe-->", cell);
    // cell is config id (e.g. 'SMTBL2_CULOGIC_1_CONFIG-0039') OR an SMFIGRefNo
    // call OSD service
    // { configReqNo, modelId, sbuId, prodYear, prodId } = ;
    // ?configReqNo=WST_L3_P4_S1_C00003&modelId=1&sbuId=1&prodYear=2025&prodId=4
    try {
      const res = await svc.getOSDDetails({
        modelId: cell?.modelId,
        sbuId: cell?.sbuId,
        prodYear: cell?.prodYear,
        prodId: cell?.prodId,
        configReqNo: cell?.osd,
      });

      const headers = [
        "Status",
        "BatchNo",
        "SbuId",
        "Clid",
        "DateCode",
        "description",
        "ItemNo",
        "CrtDt",
        "ProductionYear",
        "Oem",
        "PCBSide",
        "Seqid",
        "lineNumber",
        "PartNo",
        "SmfIgRefNo",
      ];
      // const rows = res?.data | [];
      let sections = [
        {
          title: "Operator Info",
          headers,
          rows: res?.data || [],
          configReqNo: cell?.osd,
        },
      ];
      console.log("this is passing -->", sections, res?.data);

      setDeepDialog({ open: true, title: "OSD", sections });
    } catch (e) {
      console.error(e);
    }
  };
  const osdHandlers = {
    PCB: async (row) => {
      console.log("row data", row);
      // uniqueItemId, modelId, sbuId, prodYear, prodId
      try {
        // const res = await svc.getOSDDetails({
        //   modelId: cell?.modelId,
        //   sbuId: cell?.sbuId,
        //   prodYear: cell?.prodYear,
        //   prodId: cell?.prodId,
        //   configReqNo: cell?.osd,
        // });
        const res = await svc.getOperationLogsByPcb({
          stateId,
          uniqueItemId: row.formattedOsd,
          modelId: row.modelId,
          sbuId: row.sbuId,
          prodYear: row.prodYear,
          prodId: row.prodId,
          boardType: row.formattedKey,
        });

        const headers = [
          "PART NO",
          "OPERATION NAME",
          "DATETIME",
          "OPERATORID",
          "OSD",
          "STATUS",
          "REMARKS",
        ];
        // const rows = res?.data | [];
        let sections = [
          {
            title: "Operator Info",
            headers,
            rows: res?.data || [],
          },
        ];
        console.log("this is passing -->", sections, res?.data);

        setDeepDialogV2({
          open: true,
          title: row.formattedOsd,
          sections,
          decisionKey: "PCB",
        });
      } catch (error) {
        const showMessage = extractShowMessage(error);
        throw showMessage || error;
      }
    },
    CONFIG: async (row) => {
      try {
        const res = await svc.getOSDDetails({
          modelId: row?.modelId,
          sbuId: row?.sbuId,
          prodYear: row?.prodYear,
          prodId: row?.prodId,
          configReqNo: row?.osd,
        });

        const headers = [
          "Status",
          "BatchNo",
          "SbuId",
          "Clid",
          "DateCode",
          "description",
          "ItemNo",
          "CrtDt",
          "ProductionYear",
          "Oem",
          "PCBSide",
          "Seqid",
          "lineNumber",
          "PartNo",
          "SmfIgRefNo",
        ];
        // const rows = res?.data | [];
        let sections = [
          {
            title: "Operator Info",
            headers,
            rows: res?.data || [],
            configReqNo: row?.osd,
          },
        ];
        if (res?.data.length === 0) {
          modal.show({
            header: "Error",
            msg: "No Data to show",
            status: "warning",
            footer: <GetButtons btnCode={0} />,
          });
          return;
        }
        console.log("this is passing -->", sections, res?.data);

        setDeepDialogV2({
          open: true,
          title: row?.osd,
          sections,
          decisionKey: "CONFIG",
        });
      } catch (e) {
        console.error(e);
      }
    },
    SMFIG: async (row) => {
      console.log("smfig start");
      try {
        onSMFIGClick({
          ...row,
          smfIgRefNo: row.osd,
          formattedValue: row.formattedValue,
        });
        setMultiTableDialogOpen(true);
      } catch (e) {
        console.error(e);
        setMultiTableDialogOpen(false);
      }
    },
    REWORK: async (row) => {
      console.log("hitting REWORK api block");
      // try {
      // } catch (error) {}
      const formattedObs = row.reworkObs;
      const formattedRec = row.reworkRct;
      const formattedCompleteData = formattedObs?.Rep?.map((o) => ({
        ID: o.ID,
        FC: o.FC,
        fcDesc: o.fcDesc,
        OBS: o.OBS,
        RCT: formattedRec?.Rep?.find((p) => p.ID === o.ID).RCT,
      }));

      const formattedReplacementObs = row.replaceObs;
      const formattedReplacementRct = row.replaceRct;
      const formattedCompleteReplacementData =
        formattedReplacementObs?.Rep?.map((o) => ({
          ID: o.ID,
          BELpart: o.BELpart,
          cirRef: o.cirRef,
          OBS: o.OBS,
          IGRefNo: formattedReplacementRct?.Rep?.find((p) => p.ID === o.ID)
            .IGRefNo,
        }));

      setReworkData({
        reworkData: formattedCompleteData,
        replacementData: formattedCompleteReplacementData,
      });
      setReworkDataDialogOpen(true);
    },

    // REWORK: async (row) => {
    //   const res = await api.post("/osd/rework", {
    //     PartSlNo: row.uniqueItemId,
    //     Stage: row.stage,
    //   });
  };

  function resolveOSDType({ formattedKey }) {
    if (!formattedKey) return "NONE";
    if (["TG", "BG", "UADM", "INTERFACE"].includes(formattedKey)) return "PCB";
    if (["CONFIG"].includes(formattedKey)) return "CONFIG";
    if (["SMFIG"].includes(formattedKey)) return "SMFIG";
    if (["MCID"].includes(formattedKey)) return "MCID";
    if (["REWORK"].includes(formattedKey)) return "REWORK";

    // if (typeof osdValue === "string" && osdValue.includes("CONFIG")) {
    //   return "CONFIG";
    // }

    // if (status === "FAIL" && stage?.includes("REWORK")) {
    //   return "REWORK";
    // }

    // if (process === "QC" || stage?.includes("QC")) {
    //   return "QC";
    // }

    // if (process === "IGQA") {
    //   return "IGQA";
    // }

    return "GENERIC";
  }
  const handleOSDClick = async (row, formattedOsd, formattedKey) => {
    console.log(row);

    console.log("name", formattedKey);
    const osdType = resolveOSDType({
      formattedKey,
    });
    console.log("osdType", osdType);

    await osdHandlers[osdType]({ ...row, formattedOsd, formattedKey });
  };

  const onSMFIGClick = async (row, optionalKey) => {
    // SMFIGRefNo behavior is similar to OSD -> fetch OSDDetails with ConfigID = cell
    // fetchBEL(row.smfIgRefNo);
    // fetchOEM(row.smfIgRefNo);
    // fetchIGQA(row.smfIgRefNo);
    // smfIgRefNo=10J458QU2cQG0RS9gypln3va_265&modelId=1&sbuId=1&prodYear=2025&prodId=4
    console.log("triggered with ", row);
    try {
      const res = await svc.getSmfIgRefNoCompleteDetailsFn({
        modelId: row?.modelId,
        sbuId: row?.sbuId,
        prodYear: row?.prodYear,
        prodId: row?.prodId,
        smfIgRefNo: row?.formattedOsd || row?.smfIgRefNo,
      });
      setMultiTableData(res?.data);
      // if (optionalKey && optionalKey === "IGRefNo") {
      //   setMultiTableDialogOpen(true);
      // }
      setMultiTableDialogOpen(true);

      console.log("resp ", res);
    } catch (error) {
      console.error(error);
      if (optionalKey && optionalKey === "IGRefNo") {
        setMultiTableDialogOpen(false);
      }
    }
    // await onOSDClick(row);
  };
  // if (
  //   operationHistoryError?.response?.data?.ShowMessage ||
  //   serialNoSearchError?.response?.data?.ShowMessage ||
  //   componentsTableError?.response?.data?.ShowMessage
  // ) {
  //   const { msgHeader, msg, msgType } =
  //     operationHistoryError?.response?.data?.ShowMessage ||
  //     serialNoSearchError?.response?.data?.ShowMessage ||
  //     componentsTableError?.response?.data?.ShowMessage;

  //   if (msg) {
  //     modal.show({
  //       header: msgHeader,
  //       msg: msg,
  //       status: "error",

  //       footer: (
  //         <GetButtons
  //           btnCode={msgType}
  //           onClose={() => {
  //             clearTraceabilitySearchError();
  //             clearOperationHistoryError();
  //             clearComponentsApiError();
  //           }}
  //           onSuccess={() => {
  //             clearTraceabilitySearchError();
  //             clearOperationHistoryError();
  //             clearComponentsApiError();
  //           }}
  //         />
  //       ),
  //     });
  //   }
  // }
  const showBackendModal = ({ header, message, type }) => {
    modal.show({
      header,
      msg: message,
      status: "error",
      footer: <GetButtons btnCode={type} />,
    });
  };

  const handleLinkClick = (columnId, row) => {
    console.log("handling data call", columnId, "spread", row);
    if (columnId === "smfIgRefNo") {
      onSMFIGClick?.(row);
    } else if (columnId === "IGRefNo") {
      row.modelId = ModelId;
      row.sbuId = sbuId;
      row.prodYear = prodYear;
      row.prodId = prodId;
      row.smfIgRefNo = row.IGRefNo[0].smf.trim();
      onSMFIGClick?.(row, "IGRefNo");
    }
  };

  return (
    <Container maxWidth="xl">
      <Typography variant="h4" align="center" gutterBottom>
        SMF TRACEABILITY
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", columnGap: 1 }}>
        <SearchSerialForm onSearch={onSearch} />
      </Box>
      <TraceabilityD3Tree
        serialNumber={serial}
        pcbNodes={nodes} // from API Data[]
        onPCBClick={onNodeClick}
        onComponentsClick={onComponentsClick}
        setSelectedNode={setSelectedNode}
        selectedNode={selectedNode}
      />
      {opsTable && (
        // <OperationHistoryTable
        //   tableHeader={tableHeader}
        //   rows={opsTable}
        //   onOperatorClick={onOperatorClick}
        //   // onOSDClick={onOSDClick}
        //   onOSDClick={handleOSDClick}
        // />
        <OperationHistory rows={opsTable} />
      )}
      {componentsData && (
        <Components rows={componentsData} tableHeader={componentTableHeader} />
        // <ComponentTraceTable
        //   tableHeader={componentTableHeader}
        //   blocks={componentsData}
        //   onSMFIGClick={onSMFIGClick}
        // />
      )}
      {/* <BELDetailsTable rows={multiTableData?.materialDetails} />
      {/* <OEMDetailsTable rows={oemRows} />
      <IGQAStatusTable row={igqaStatus} />
      <IGQAQCTestTable rows={igqaTests} /> */}

      <DeepTraceDialog
        open={deepDialog.open}
        title={deepDialog.title}
        sections={deepDialog.sections}
        onClose={() => setDeepDialog({ open: false, title: "", sections: [] })}
        onSMFIGRefClick={onSMFIGClick}
      />
      {
        <DeepTraceDialogV2
          onOperatorClick={onOperatorClick}
          onOSDClick={handleOSDClick}
          open={deepDialogV2.open}
          title={deepDialogV2.title}
          sections={deepDialogV2.sections}
          decisionKey={deepDialogV2.decisionKey}
          onClose={() =>
            setDeepDialogV2({ open: false, title: "", sections: [], key: "" })
          }
          onSMFIGRefClick={onSMFIGClick}
        />
      }
      {
        <ReworkMultiTableComponent
          reworkData={reworkData}
          setReworkDataDialogOpen={setReworkDataDialogOpen}
          reworkDataDialogOpen={reworkDataDialogOpen}
          onOperatorClickHandler={onOperatorClick}
          setReworkData={setReworkData}
          onCellLinkClick={handleLinkClick}
        />
      }
      <div className="pt-2">
        <McidDataTable
          blocks={mcidData || []}
          handleLinkClick={handleLinkClick}
        />
      </div>

      <Dialog
        fullWidth
        maxWidth="xl"
        open={multiTableDialogOpen}
        onClose={() => {
          setMultiTableDialogOpen(false);
        }}
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between" }}>
          <IconButton onClick={() => setMultiTableDialogOpen(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 2, paddingTop: 0 }}>
          {/* <TraceabilityBaseTable
                  //   title={title || mainTitle}
                  columns={getTableData(decisionKey) || []}
                  data={rows}
                  tableHeader={mainTitle}
                  //   onCellLinkClick={handleLinkClick}
                /> */}
          <BELDetailsTable
            rows={multiTableData?.materialDetails}

            // onCellLinkClick={handleLinkClick}
          />
          <OEMDetailsTable rows={multiTableData?.materialDetails} />
          <IGQAStatusTable rows={multiTableData?.igqaDetails} />
          {/* <IGQAQCTestTable rows={[]} /> */}
        </DialogContent>
      </Dialog>
      <Modal
        open={apiLoading}
        onClose={() => {}}
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
      >
        <Box sx={style}>
          <Box sx={{ width: "10%" }}>
            <Lottie animationData={TrailLoading} size={2} loop={true} />
          </Box>
        </Box>
      </Modal>
    </Container>
  );
}

export default MainPage;

// {
//   "Status": "OK",
//   "data": {
//       "igqaDetails": [
//           {
//               "acceptance": "Y",
//               "mpnNo": "Y",
//               "batchOrLotNo": "Y",
//               "dateCode": "Y",
//               "vOEM": "Y",
//               "coc": "Y",
//               "smfIgRefNo": "10J458QU2cQG0RS9gypln3va_265"
//           }
//       ],
//       "igqcDetails": [],
//       "materialDetails": [
//           {
//               "partNo": "400506381787",
//               "description": "RESISTOR THKF CH 2.2M ±1% 0.125W RoHS",
//               "grNo": "5003396742",
//               "grDate": "2022-07-18",
//               "purchaseOrderNo": "4000303490",
//               "crtdDate": "2022-07-18 10:55:00.0",
//               "mpnNo": "CR21-2204-FL",
//               "batchOrLotNo": "03888260",
//               "dateCode": "20220315",
//               "oem": "ASJ",
//               "smfIgRefNo": "10J458QU2cQG0RS9gypln3va_265"
//           }
//       ]
//   }
// }
