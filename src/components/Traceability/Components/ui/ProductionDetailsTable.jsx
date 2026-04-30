import { createColumnHelper } from "@tanstack/react-table";

import { Link } from "@mui/material";
import { Check } from "@mui/icons-material";
import { Cross } from "lucide-react";
import TraceabilityBaseTable from "./TraceabilityBaseTable";

const ch = createColumnHelper();

export function ProductionDetailsTable({ rows }) {
  if (!rows || !rows?.length) return;

  // const data = [rows];

  const columns = [
    ch.accessor("unitName", {
      header: "UNITNAME",
      //   cell: ({ row }) =>
      //     row.original.mpnNo === "Y" ? (
      //       <Check fill="green" />
      //     ) : (
      //       <Cross fill="red" />
      //     ),
    }),
    ch.accessor("modelName", {
      header: "MODELNAME",
    }),
    ch.accessor("prodYear", {
      header: "PRODUCTION YEAR",
    }),
    ch.accessor("sbuName", {
      header: "SBU",
    }),
    ch.accessor("batchName", {
      header: "BATCHNAME",
    }),
    ch.accessor("fqa_out", {
      header: "FQA_OUT",
    }),
  ];

  return (
    <TraceabilityBaseTable
      tableHeader={`PRODUCTION DETAILS`}
      columns={columns}
      data={rows}
    />
  );
}
