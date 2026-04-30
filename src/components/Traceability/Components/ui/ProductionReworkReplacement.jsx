import { createColumnHelper } from "@tanstack/react-table";
import TraceabilityBaseTable from "./TraceabilityBaseTable";

const columnHelper = createColumnHelper();

/**
 * Operator Details Table
 * Appears when OPERATORID is clicked
 */
export default function ProductionReworkReplacement({ rows = [] }) {
  console.log("rows rework/replacement --> ", rows);
  if (!rows?.length) return;

  console.log("tabel root -->", rows);

  const columns = [
    columnHelper.accessor("pcbNo", {
      header: "PCB NO",
    }),
    columnHelper.accessor("operationName", {
      header: "Operation Name",
    }),
    columnHelper.accessor("processCode", {
      header: "Process Code",
    }),
    columnHelper.accessor("faultIdOrBellpartNo", {
      header: "FaultId Or BellpartNo",
    }),
    columnHelper.accessor("description", {
      header: "DESCRIPTION",
    }),
    columnHelper.accessor("observation", {
      header: "OBSERVATION",
    }),
    columnHelper.accessor("obsLogTime", {
      header: "OBS DATE",
    }),
    columnHelper.accessor("obsOperatorId", {
      header: "OBSERVEROPRID",
    }),
    columnHelper.accessor("rectification", {
      header: "RECTIFICATION",
    }),
    columnHelper.accessor("rctLogTime", {
      header: "RECTIFICATION DATE",
    }),
    columnHelper.accessor("rctOperatorId", {
      header: "REPLACEMENT OPRID",
    }),
  ];

  return (
    <TraceabilityBaseTable
      tableHeader="PRODUCTION REWORK AND REPLACEMENT"
      columns={columns}
      data={rows}
    />
  );
}

// //main
// {operatorRows.length > 0 && (
//   <OperatorDetailsTable rows={operatorRows} />
// )}
