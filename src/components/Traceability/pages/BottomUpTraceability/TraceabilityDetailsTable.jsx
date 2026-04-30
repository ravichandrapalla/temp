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

import CloseIcon from "@mui/icons-material/Close";
import TraceabilityBaseTable from "../../Components/ui/TraceabilityBaseTable";

const columnHelper = createColumnHelper();

export default function TraceabilityDetailsTable({
  tableHeader,
  rows = [],
  handleLinkClick,
}) {
  // console.log("blocks -->", rows[0]);
  if (!rows?.[0]?.mcId) return null;

  const columns = [
    columnHelper.accessor("smfIgRefNo", {
      header: "SMFIGREFNO",
      // meta: { isLink: true },
    }),
    columnHelper.accessor("partNo", {
      header: "Part No",
    }),
    columnHelper.accessor("Description", {
      header: "Description",
    }),
    columnHelper.accessor("igPackageQty", {
      header: "IG Package Quantity",
    }),
    columnHelper.accessor("consumedQty", {
      header: "Consumed Quantity",
    }),
    columnHelper.accessor("pcbType", {
      header: "PCB TYPE",
    }),
    columnHelper.accessor("sbuName", {
      header: "SBU Name",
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
