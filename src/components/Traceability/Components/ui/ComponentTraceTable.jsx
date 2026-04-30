import {
  Paper,
  Typography,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Link,
  Box,
  Dialog,
  DialogTitle,
  IconButton,
  DialogContent,
} from "@mui/material";
import { createColumnHelper } from "@tanstack/react-table";
import TraceabilityBaseTable from "./TraceabilityBaseTable";
import * as svc from "../../api/traceabilityService";
import { useState } from "react";
import { BELDetailsTable } from "./BELDetailsTable";
import { OEMDetailsTable } from "./OEMDetailsTable";
import { IGQAStatusTable } from "./IGQAStatusTable";
import CloseIcon from "@mui/icons-material/Close";

const columnHelper = createColumnHelper();

export default function ComponentTraceTable({
  tableHeader,
  blocks: rows = [],
  onSMFIGClick,
}) {
  const [multiTableData, setMultiTableData] = useState({});
  const [multiTableDialogOpen, setMultiTableDialogOpen] = useState(false);
  if (!rows.length) return null;

  const columns = [
    columnHelper.accessor("description", {
      header: "Description",
    }),
    columnHelper.accessor("partNo", {
      header: "Part No",
    }),
    columnHelper.accessor("smfIgRefNo", {
      header: "SMFIG REF NO",
      meta: { isLink: true },
    }),
    columnHelper.accessor("batchNo", {
      header: "BATCH OR LOT NO",
    }),
    columnHelper.accessor("dateCode", {
      header: "DATE CODE",
    }),
    columnHelper.accessor("oem", {
      header: "OEM",
    }),
    columnHelper.accessor("logtime", {
      header: "Date Time",
    }),
    columnHelper.accessor("source", {
      header: "P_R",
    }),

    columnHelper.accessor("processCode", {
      header: "Process Name",
    }),
    //  columnHelper.accessor("logtime", {
    //   header: "Circuit Ref",
    // }),
  ];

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
            setMultiTableDialogOpen(true);
            console.log("resp ", res);
          } catch (error) {
            console.error(error);
            setMultiTableData({});
            setMultiTableDialogOpen(false);
          }
        }
        getSmfigFulldData();
      }
    }
  };
  console.log("this is need --> ", rows);
  return (
    <>
      <TraceabilityBaseTable
        tableHeader={tableHeader}
        title="Component Traceability"
        columns={columns}
        data={rows}
        onCellLinkClick={handleCellLinkClick}
      />
      <Dialog
        fullWidth
        maxWidth="xl"
        open={multiTableDialogOpen}
        onClose={() => setMultiTableDialogOpen(false)}
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between" }}>
          <IconButton onClick={() => setMultiTableDialogOpen(false)}>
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
          <BELDetailsTable
            rows={multiTableData?.materialDetails}

            // onCellLinkClick={handleLinkClick}
          />
          <OEMDetailsTable rows={multiTableData?.materialDetails} />
          <IGQAStatusTable rows={multiTableData?.igqaDetails} />
          {/*  <IGQAQCTestTable rows={igqaTests} /> */}
        </DialogContent>
      </Dialog>
    </>
  );
}
