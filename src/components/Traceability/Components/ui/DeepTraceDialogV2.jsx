//The reusable dialog used for both OSD and SMFIGRefNo drilldowns. It accepts sections as raw Data arrays (BEL details, OEM, IGQA, tests), and renders them stacked with optional actions.

import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Link,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import OperatorDetailsTable from "./OperatorDetailTable";
import OperationDetailsTable from "./OperationDetailsTable";
import { createColumnHelper } from "@tanstack/react-table";
import TraceabilityBaseTable from "./TraceabilityBaseTable";
import * as svc from "../../api/traceabilityService";
import { useState } from "react";
import { BELDetailsTable } from "./BELDetailsTable";
import { OEMDetailsTable } from "./OEMDetailsTable";
import { IGQAStatusTable } from "./IGQAStatusTable";
import OperationHistoryTable from "./OperationHistoryTable";
import useOperatorInfo from "../../hooks/useOperatorInfo";
import DeepTraceDialog from "./DeepTraceDialog";

const columnHelper = createColumnHelper();

export default function DeepTraceDialogV2({
  open,
  title: mainTitle,
  sections = [],
  decisionKey,
  onClose,
  onOSDClick,
  onOperatorClick,
}) {
  console.log("section data -->", sections);

  const rows = sections?.[0]?.rows || [];
  const headers = sections?.[0]?.rows || [];
  const title = sections?.[0]?.rows || "";
  const [innerDialogOpen, setInnerDialogOpen] = useState(false);
  const [multiTableData, setMultiTableData] = useState({});
  const { load: loadOperator, info: operatorInfo } = useOperatorInfo();
  const [deepDialog, setDeepDialog] = useState({
    open: false,
    title: "",
    sections: [],
  });

  console.log("sec", rows, headers, title, decisionKey);
  //   return;
  if (!rows?.length) return null;

  const pcbMapping = [
    columnHelper.accessor("uniqueItemId", {
      header: "PART NO",
    }),
    columnHelper.accessor("operationName", {
      header: "OPERATION NAME",
    }),
    columnHelper.accessor("logTime", {
      header: "DATETIME",
      // meta: { isLink: true },
    }),
    columnHelper.accessor("operatorId", {
      header: "OPERATORID",
      cell: ({ row }) => (
        <Link
          underline="hover"
          sx={{ cursor: "pointer" }}
          onClick={() => onOperatorClick?.(row.original)}
        >
          {row.original.operatorId}
        </Link>
      ),
    }),
    columnHelper.accessor("osd", {
      header: "OSD",
      cell: ({ row }) => {
        const {
          hyperLinkConfig,
          hyperLinkPcb,
          hyperLinkSmf,
          hyperLinkMcId,
          showDetails,
          reworkObs,
          reworkRct,
        } = row.original;
        const isActiveLink =
          hyperLinkConfig || hyperLinkPcb || hyperLinkSmf || hyperLinkMcId;
        const getFormattedOsd = (osdString) => {
          console.log("osd string -->", osdString);
          if (hyperLinkPcb) {
            const formattedData = osdString.split(" ").map((str) => {
              const [key, value] = str.split(":");
              // console.log(key, value);
              if (!["UADM", "INTERFACE", "TG", "BG"].includes(key)) {
                return;
              }
              return (
                <div className="flex flex-col">
                  <div>
                    <span>{key}:</span>
                    <Link
                      underline="hover"
                      sx={{
                        cursor: "pointer",
                        paddingLeft: "0.2rem",
                        paddingRight: "0.2rem",
                      }}
                      onClick={() => onOSDClick?.(row.original, value, key)}
                    >
                      {value}
                    </Link>
                  </div>
                </div>
              );
            });
            return formattedData;
          } else if (hyperLinkConfig) {
            return (
              <Link
                underline="hover"
                sx={{ cursor: "pointer" }}
                onClick={() => onOSDClick?.(row.original, "", "CONFIG")}
              >
                {row.original.osd}
              </Link>
            );
          } else if (hyperLinkSmf) {
            const rawOsd = row.original.osd;
            if (rawOsd.includes("SMF")) {
              // const [key, value] = rawOsd.split("SMF:");
              const splittedArray = rawOsd.split(":");
              const formattedValue = splittedArray[4]?.trim();
              const formattedKey = splittedArray.slice(0, 4).join("");

              return (
                <>
                  <span>{formattedKey}:</span>
                  <Link
                    underline="hover"
                    sx={{
                      cursor: "pointer",
                      paddingLeft: "0.2rem",
                      paddingRight: "0.2rem",
                    }}
                    onClick={() =>
                      onOSDClick?.(row.original, formattedValue, "SMFIG")
                    }
                  >
                    {formattedValue}
                  </Link>
                </>
              );
            }
            return (
              <Link
                underline="hover"
                sx={{ cursor: "pointer" }}
                onClick={() => onOSDClick?.(row.original, "", "SMFIG")}
              >
                {row.original.osd}
              </Link>
            );
          } else if (hyperLinkMcId) {
            // const targetObject = JSON.parse(row.original.osd);
            // const formattedValue = targetObject?.mcid?.[0]?.mcid.trim();
            // const formattedKey =
            return (
              <>
                <span>{`MCID: ${row.original.osd}`}</span>
                {/* <Link
                        underline="hover"
                        sx={{
                          cursor: "pointer",
                          paddingLeft: "0.2rem",
                          paddingRight: "0.2rem",
                        }}
                        onClick={() =>
                          // onOSDClick?.(row.original, formattedValue, "MCID")
                          onOSDClick?.(row.original, "", "MCID")
                        }
                      >
                        {row.original.osd}
                      </Link> */}
              </>
            );
          } else if (showDetails) {
            return (
              <Link
                underline="hover"
                sx={{
                  cursor: "pointer",
                  paddingLeft: "",
                  paddingRight: "0.2rem",
                }}
                onClick={() => onOSDClick?.(row.original, "", "REWORK")}
              >
                Show Details
              </Link>
            );
          } else if (osdString && osdString.includes("voltages")) {
            const parsedObj = JSON.parse(osdString);
            const voltagesObj = parsedObj["voltages"]?.[0];
            return (
              <div className="flex flex-col">
                {Object.entries(voltagesObj).map(([key, value]) => (
                  <div>{`${key}:${value}`}</div>
                ))}
              </div>
            );
          }
          return osdString || "NA";
          // return osdString;
        };
        // return isActiveLink ? (
        //   getFormattedOsd(row.original.osd)
        // ) : row.original.osd ? (
        //   <p>{row.original.osd}</p>
        // ) : (
        //   "NA"
        // );
        return getFormattedOsd(row.original.osd);
      },
    }),
    columnHelper.accessor("status", {
      header: "STATUS",
    }),
    columnHelper.accessor("remarks", {
      header: "REMARKS",
    }),
  ];

  const configMapping = [
    columnHelper.accessor("partNo", {
      header: "PART NO",
    }),
    columnHelper.accessor("description", {
      header: "DESCRIPTION",
    }),
    columnHelper.accessor("smfIgRefNo", {
      header: "SMFIGREFNO",
      meta: { isLink: true },
    }),
    columnHelper.accessor("batchNo", {
      header: "BATCHNUMBER",
    }),
    columnHelper.accessor("dateCode", {
      header: "DATECODE",
    }),
    columnHelper.accessor("oem", {
      header: "OEM",
    }),
    columnHelper.accessor("CrtDt", {
      header: "DATETIME",
    }),
  ];

  const getTableData = (key) => {
    console.log("key ", key);
    if (key === "PCB") return pcbMapping;
    if (key === "CONFIG") return configMapping;
  };

  const handleCellLinkClick = ({ id, row }) => {
    switch (id) {
      case "smfIgRefNo": {
        async function getSmfigFulldData() {
          console.log("triggered with ", row);
          try {
            const res = await svc.getSmfIgRefNoCompleteDetailsFn({
              modelId: row?.modelId,
              sbuId: row?.sbuId,
              prodYear: row?.prodYear,
              prodId: row?.prodId,
              smfIgRefNo: row?.smfIgRefNo,
            });
            setMultiTableData(res?.data);
            console.log("resp ", res);
          } catch (error) {
            console.error(error);
          }
        }
        getSmfigFulldData();
      }
    }
    console.log(id, row, "hello");
    setInnerDialogOpen(true);
  };
  const handleClose = () => {
    setInnerDialogOpen(false);
    // onClose();
  };
  console.log("this is key ------->", decisionKey);
  return (
    <Dialog fullWidth maxWidth="xl" open={open} onClose={onClose}>
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between" }}>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 2 }}>
        <TraceabilityBaseTable
          //   title={title || mainTitle}
          columns={getTableData(decisionKey) || []}
          data={rows}
          tableHeader={mainTitle}
          onCellLinkClick={handleCellLinkClick}
        />
        {/* {rows && (
          <OperationHistoryTable
            tableHeader={mainTitle}
            rows={rows}
            onOperatorClick={onOperatorClick}
            onOSDClick={handleOSDClick}
          />
        )} */}
      </DialogContent>
      <Dialog
        fullWidth
        maxWidth="xl"
        open={innerDialogOpen}
        onClose={() => setInnerDialogOpen(false)}
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between" }}>
          <IconButton onClick={handleClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ p: 2 }}>
          {/* <TraceabilityBaseTable
            //   title={title || mainTitle}
            columns={getTableData(decisionKey) || []}
            data={rows}
            tableHeader={mainTitle}
            //   onCellLinkClick={handleLinkClick}
          /> */}
          <DeepTraceDialog
            open={deepDialog.open}
            title={deepDialog.title}
            sections={deepDialog.sections}
            onClose={() =>
              setDeepDialog({ open: false, title: "", sections: [] })
            }
            // onSMFIGRefClick={onSMFIGClick}
          />
          <BELDetailsTable
            rows={multiTableData?.materialDetails}

            // onCellLinkClick={handleLinkClick}
          />
          <OEMDetailsTable rows={multiTableData?.materialDetails} />
          <IGQAStatusTable rows={multiTableData?.igqaDetails} />
          {/*  <IGQAQCTestTable rows={igqaTests} /> */}
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
