import { createColumnHelper } from "@tanstack/react-table";
import TraceabilityBaseTable from "./TraceabilityBaseTable";

const ch = createColumnHelper();

export function IGQAQCTestTable({ rows = [] }) {
  if (!rows.length) return null;

  const columns = [
    ch.accessor("TestName", { header: "TEST NAME" }),
    ch.accessor("TestSeqNo", { header: "SEQ NO" }),
    ch.accessor("QA", { header: "QA" }),
    ch.accessor("QC", { header: "QC" }),
    ch.accessor("Status", { header: "STATUS" }),
    ch.accessor("GSReport", {
      header: "GS REPORT",
      meta: { isLink: true },
    }),
    ch.accessor("SSReport", {
      header: "SS REPORT",
      meta: { isLink: true },
    }),
    ch.accessor("graph", {
      header: "Graph",
      meta: { isLink: true },
    }),
    ch.accessor("STQCStatus", { header: "STQC STATUS" }),
    ch.accessor("STQCRemarks", {
      header: "STQC REMARKS",
    }),
  ];

  return (
    <TraceabilityBaseTable
      title="IGQA & QC TEST STATUS"
      columns={columns}
      data={rows}
    />
  );
}
