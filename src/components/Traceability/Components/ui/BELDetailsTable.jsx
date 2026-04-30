import { createColumnHelper } from "@tanstack/react-table";
import TraceabilityBaseTable from "./TraceabilityBaseTable";
import { Link } from "@mui/material";

const ch = createColumnHelper();

export function BELDetailsTable({ rows = [] }) {
  console.log("rows ", rows);
  if (!rows.length) return null;

  const columns = [
    ch.accessor("partNo", { header: "BEL PART NO" }),
    ch.accessor("description", { header: "DESCRIPTION" }),
    ch.accessor("qty", { header: "QUANTITY" }),
    ch.accessor("grNo", { header: "GR NUMBER" }),
    ch.accessor("grDate", { header: "GR DATE" }),
    ch.accessor("purchaseOrderNo", {
      header: "PURCHASE ORDER NO",
    }),
    ch.accessor("operatorId", {
      header: "OPERATOR ID",
    }),
    ch.accessor("crtdDate", {
      header: "GENERATED DATE",
    }),
  ];

  return (
    <TraceabilityBaseTable
      tableHeader={`BEL DETAILS - ${rows?.[0]?.smfIgRefNo}`}
      columns={columns}
      data={rows}
    />
  );
}
