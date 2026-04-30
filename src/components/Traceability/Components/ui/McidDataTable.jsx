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

export default function McidDataTable({
  tableHeader,
  blocks: rows = [],
  onSMFIGClick,
  handleLinkClick,
}) {
  // console.log("blocks -->", rows[0]);
  if (!rows?.[0]?.mcId) return null;

  //   "mcidDetails": [
  //     {
  //         "Status": "RUNNING",
  //         "batchNo": "252210152135240",
  //         "sbuId": 1,
  //         "Clid": 2,
  //         "modelId": 1,
  //         "dateCode": "2021-09-04",
  //         "description": "INDUCTOR PWR SHLD SMD 330?H?20% 0.71A",
  //         "prodId": 4,
  //         "prodYear": 2025,
  //         "itemNo": 16,
  //         "CrtDt": "31-12-2025",
  //         "ProductionYear": 2025,
  //         "oem": "WURTH ELECTRONICS SE",
  //         "PCBSide": "T",
  //         "Seqid": 1,
  //         "lineNumber": 2,
  //         "partNo": "495220215753",
  //         "smfIgRefNo": "362036360170-1_03112023_094445_01"
  //     }
  // ]

  const columns = [
    columnHelper.accessor("mcId", {
      header: "MCID",
    }),
    columnHelper.accessor("smfIgRefNo", {
      header: "SMFIG REF NO",
      meta: { isLink: true },
    }),
    columnHelper.accessor("operationName", {
      header: "Operation Name",
    }),
    columnHelper.accessor("CrtDt", {
      header: "Flashing Date",
    }),
    columnHelper.accessor("operatorId", {
      header: "Operator Id",
    }),
    columnHelper.accessor("osd", {
      header: "OSD",
    }),
    columnHelper.accessor("status", {
      header: "Status",
    }),
  ];

  // const handleCellLinkClick = ({ id, row }) => {
  //   console.log("row data -->", id, row);
  //   switch (id) {
  //     case "smfIgRefNo": {
  //       async function getSmfigFulldData() {
  //         console.log("triggered with ", row);
  //         try {
  //           const res = await svc.getSmfIgRefNoCompleteDetailsFn({
  //             modelId: row?.modelId,
  //             sbuId: row?.sbuId,
  //             prodYear: row?.prodYear,
  //             prodId: row?.prodId,
  //             smfIgRefNo: row?.smfIgRefNo,
  //           });
  //           setMultiTableData(res?.data);
  //           setMultiTableDialogOpen(true);
  //           console.log("resp ", res);
  //         } catch (error) {
  //           console.error(error);
  //           setMultiTableData({});
  //           setMultiTableDialogOpen(false);
  //         }
  //       }
  //       getSmfigFulldData();
  //     }
  //   }
  // };
  console.log("this is need --> ", rows);
  return (
    <>
      <TraceabilityBaseTable
        tableHeader={`MicroController`}
        title="Micro Controller"
        columns={columns}
        data={rows}
        onCellLinkClick={(data) => {
          console.log("data obj --.", data.id, data.row);
          handleLinkClick(data.id, data.row);
        }}
      />
    </>
  );
}
