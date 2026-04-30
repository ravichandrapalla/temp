import { createColumnHelper } from "@tanstack/react-table";
import TraceabilityBaseTable from "./TraceabilityBaseTable";
import { Link } from "@mui/material";
import { Check } from "@mui/icons-material";
import { Cross } from "lucide-react";

const ch = createColumnHelper();

export function IGQAStatusTable({ rows }) {
  if (!rows) return null;

  // const data = [rows];

  const columns = [
    ch.display({
      header: " ",
      cell: () => "Approval Status",
    }),
    ch.accessor("mpnNo", {
      header: "MPN",
      cell: ({ row }) =>
        row.original.mpnNo === "Y" ? (
          <Check fill="green" />
        ) : (
          <Cross fill="red" />
        ),
    }),
    ch.accessor("batchOrLotNo", {
      header: "BATCH",
      cell: ({ row }) =>
        row.original.batchOrLotNo === "Y" ? (
          <Check fill="green" />
        ) : (
          <Cross fill="red" />
        ),
    }),
    ch.accessor("dateCode", {
      header: "DATE CODE",
      cell: ({ row }) =>
        row.original.dateCode === "Y" ? (
          <Check fill="green" />
        ) : (
          <Cross fill="red" />
        ),
    }),
    ch.accessor("vOEM", {
      header: "OEM",
      cell: ({ row }) =>
        row.original.vOEM === "Y" ? (
          <Check fill="green" />
        ) : (
          <Cross fill="red" />
        ),
    }),
    ch.accessor("coc", {
      header: "CoC",
      cell: ({ row }) =>
        row.original.coc === "Y" ? (
          <Check fill="green" />
        ) : (
          <Cross fill="red" />
        ),
    }),
  ];

  return (
    <TraceabilityBaseTable
      tableHeader={`IGQA STATUS - ${rows?.[0]?.smfIgRefNo}`}
      columns={columns}
      data={rows}
    />
  );
}
