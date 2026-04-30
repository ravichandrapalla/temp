import { createColumnHelper } from "@tanstack/react-table";

import { Link } from "@mui/material";
import { Check } from "@mui/icons-material";
import { Cross } from "lucide-react";
import TraceabilityBaseTable from "./TraceabilityBaseTable";

const ch = createColumnHelper();

export function SmfUtilizationTable({ rows }) {
  if (!rows || !rows.length) return;

  // const data = [rows];

  const columns = [
    ch.accessor("smf", {
      header: "SMFIGREFNO",
    }),
    ch.accessor("qty", {
      header: "QTY",
    }),
    ch.accessor("sbuName", {
      header: "SBU NAME",
      //   cell: ({ row }) =>
      //     row.original.mpnNo === "Y" ? (
      //       <Check fill="green" />
      //     ) : (
      //       <Cross fill="red" />
      //     ),
    }),
    ch.accessor("facilityLineNo", {
      header: "FACILITY LINE NO",
    }),
    ch.accessor("utilQty", {
      header: "UTILIZED QUANTITY",
    }),
    ch.accessor("processCode", {
      header: "PROCESS CODE",
    }),

    ch.accessor("assembly", {
      header: "ASSEMBLY",
    }),
  ];

  return (
    <TraceabilityBaseTable
      tableHeader={``}
      columns={columns}
      data={rows}
      enablePagination={true}
    />
  );
}
