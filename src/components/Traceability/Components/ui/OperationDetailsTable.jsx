import { createColumnHelper } from "@tanstack/react-table";
import TraceabilityBaseTable from "./TraceabilityBaseTable";

const columnHelper = createColumnHelper();

/**
 * Component Trace Table
 * Used when user clicks "Components" node in Tree
 */
export default function OperationDetailsTable({
  rows = [],
  onSMFIGRefClick, // when SMFIGRefNo is clicked
}) {
  // {
  //     "Status": "RUNNING",
  //     "batchNo": "3866711",
  //     "sbuId": 1,
  //     "Clid": 1,
  //     "dateCode": "20211015",
  //     "description": "RESISTOR THKF CH 47# ±5% 0.10W RoHS.",
  //     "itemNo": 2,
  //     "CrtDt": "02-12-2025",
  //     "ProductionYear": 2025,
  //     "oem": "ASJ",
  //     "PCBSide": "B",
  //     "Seqid": 1,
  //     "lineNumber": 1,
  //     "partNo": 400505328755,
  //     "smfIgRefNo": "R7M5AEp9SxJbV3fLn39UjnFX_7"
  // }
  if (!rows.length) return null;

  const columns = [
    columnHelper.accessor("partNo", {
      header: "Part No",
    }),
    columnHelper.accessor("description", {
      header: "Description",
    }),
    columnHelper.accessor("smfIgRefNo", {
      header: "SMFIG REF NO",
      meta: { isLink: true },
    }),
    columnHelper.accessor("batchNo", {
      header: "BATCH NO",
    }),
    columnHelper.accessor("dateCode", {
      header: "DATE CODE",
    }),
    columnHelper.accessor("oem", {
      header: "OEM",
    }),
    columnHelper.accessor("CrtDt", {
      header: "Date Time",
    }),
  ];

  const handleLinkClick = (columnId, row) => {
    if (columnId === "smfIgRefNo") {
      onSMFIGRefClick?.(row);
    }
  };
  console.log("this is need --> ", rows);
  return (
    <TraceabilityBaseTable
      title="Component Traceability"
      columns={columns}
      data={rows}
      onCellLinkClick={handleLinkClick}
    />
  );
}
