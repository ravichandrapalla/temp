import { createColumnHelper } from "@tanstack/react-table";
import TraceabilityBaseTable from "../../Components/ui/TraceabilityBaseTable";
import { pcbNo } from "../../../Schema/baseSchemas";

const columnHelper = createColumnHelper();

/**
 * Operator Details Table
 * Appears when OPERATORID is clicked
 */
export default function SerialTraceabilityTable({ dynamicHeaderObj, pcbNo }) {
  if (!Object.keys(dynamicHeaderObj).length) return null;

  const columns = Object.entries(dynamicHeaderObj).map(([key, value]) =>
    columnHelper.accessor(key, {
      header: key
        .toUpperCase()
        .replace(/([A-Z])([A-Z][a-z])/g, "$1 $2")
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2"),
    })
  );

  return (
    <TraceabilityBaseTable
      tableHeader={`Details for Serial No - ${pcbNo}`}
      columns={columns}
      data={[dynamicHeaderObj]}
    />
  );
}
