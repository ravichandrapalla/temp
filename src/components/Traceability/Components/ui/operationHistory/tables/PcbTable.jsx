import { createColumnHelper } from "@tanstack/react-table";
import OSDCell from "../OSDCell";
import { Link } from "@mui/material";

const ch = createColumnHelper();

export const columnsPcb = ({ helpers, handleApiCall }) => [
  ch.accessor("uniqueItemId", {
    header: "PART NO",
    // meta: { isLink: true },
    // cell: ({ row }) => (
    //   <Link
    //     underline="hover"
    //     sx={{ cursor: "pointer" }}
    //     // onClick={() => onOperatorClick?.(row.original)}
    //   >
    //     {row.original.uniqueItemId}
    //   </Link>
    // ),
  }),
  ch.accessor("operationName", {
    header: "OPERATION NAME",
    // meta: { isLink: true },
    // cell: ({ row }) => (
    //   <Link
    //     underline="hover"
    //     sx={{ cursor: "pointer" }}
    //     // onClick={() => onOperatorClick?.(row.original)}
    //   >
    //     {row.original.operationName}
    //   </Link>
    // ),
  }),
  ch.accessor("logTime", {
    header: "DATETIME",
    // meta: { isLink: true },
    // cell: ({ row }) => (
    //   <Link
    //     underline="hover"
    //     sx={{ cursor: "pointer" }}
    //     // onClick={() => onOperatorClick?.(row.original)}
    //   >
    //     {row.original.logTime}
    //   </Link>
    // ),
  }),
  ch.accessor("operatorId", {
    header: "OPERATOR ID",
    meta: { isLink: true },
    cell: ({ row }) => (
      <Link
        underline="hover"
        sx={{ cursor: "pointer" }}
        // onClick={() => onOperatorClick?.(row.original)}
      >
        {row.original.operatorId}
      </Link>
    ),
  }),
  ch.accessor("osd", {
    header: "OSD",
    meta: { isLink: true },
    cell: ({ row }) => (
      <OSDCell row={row} helpers={helpers} handleApiCall={handleApiCall} />
    ),
  }),
  ch.accessor("status", {
    header: "STATUS",
    // meta: { isLink: true },
    // cell: ({ row }) => (
    //   <Link
    //     underline="hover"
    //     sx={{ cursor: "pointer" }}
    //     // onClick={() => onOperatorClick?.(row.original)}
    //   >
    //     {row.original.status}
    //   </Link>
    // ),
  }),
  ch.accessor("remarks", {
    header: "REMARKS",
    // meta: { isLink: true },
    // cell: ({ row }) => (
    //   <Link
    //     underline="hover"
    //     sx={{ cursor: "pointer" }}
    //     // onClick={() => onOperatorClick?.(row.original)}
    //   >
    //     {row.original.remarks}
    //   </Link>
    // ),
  }),
];
