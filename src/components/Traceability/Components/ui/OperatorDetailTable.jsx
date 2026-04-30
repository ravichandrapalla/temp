import { createColumnHelper } from "@tanstack/react-table";
import TraceabilityBaseTable from "./TraceabilityBaseTable";

const columnHelper = createColumnHelper();

/**
 * Operator Details Table
 * Appears when OPERATORID is clicked
 */
export default function OperatorDetailsTable({ rows = [] }) {
  if (!rows.length) return null;
  console.log("tabel root -->", rows);

  const columns = [
    columnHelper.accessor("StaffNo", {
      header: "STAFF NO",
    }),
    columnHelper.accessor("OperatorName", {
      header: "OPERATOR NAME",
    }),
    columnHelper.accessor("RoleName", {
      header: "ROLE DESCRIPTION",
    }),
    columnHelper.accessor("SbuName", {
      header: "SBU",
    }),
  ];

  return (
    <TraceabilityBaseTable
      title={`${rows[0]?.OperatorName} (${rows[0]?.StaffNo})`}
      columns={columns}
      data={rows}
    />
  );
}

// //main
// {operatorRows.length > 0 && (
//   <OperatorDetailsTable rows={operatorRows} />
// )}
