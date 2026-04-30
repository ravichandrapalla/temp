import { createColumnHelper } from "@tanstack/react-table";
import TraceabilityBaseTable from "./TraceabilityBaseTable";

const ch = createColumnHelper();

export function OEMDetailsTable({ rows = [] }) {
  if (!rows.length) return null;

  const columns = [
    ch.accessor("mpnNo", { header: "MPN NUMBER" }),
    ch.accessor("batchOrLotNo", { header: "BATCH NUMBER" }),
    ch.accessor("dateCode", { header: "DATE CODE" }),
    ch.accessor("oem", { header: "OEM" }),
  ];
  // "acceptance": "Y",
  // "mpnNo": "Y",
  // "batchOrLotNo": "Y",
  // "dateCode": "Y",
  // "vOEM": "Y",
  // "coc": "Y",
  // "smfIgRefNo": "ItLLfM6L9Om1E2ll0kgin7hE_1"

  return (
    <TraceabilityBaseTable
      tableHeader={`OEM DETAILS - ${rows?.[0]?.smfIgRefNo}`}
      columns={columns}
      data={rows}
    />
  );
}
