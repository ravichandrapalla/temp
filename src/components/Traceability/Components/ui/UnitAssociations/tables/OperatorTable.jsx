import { Link } from "@mui/material";
import { createColumnHelper } from "@tanstack/react-table";

const ch = createColumnHelper();

export const columnsOperator = ({ helpers, handleDrilldown }) => [
  ch.accessor("StaffNo", {
    header: "STAFF NO",
    // meta: { isLink: true },
    // cell: ({ row }) => (
    //   <p

    //   // onClick={() => onOperatorClick?.(row.original)}
    //   >
    //     {row.original.StaffNo}
    //   </p>
    // ),
  }),
  ch.accessor("OperatorName", {
    header: "OPERATOR NAME",
    // meta: { isLink: true },
    // cell: ({ row }) => (
    //   <p

    //   // onClick={() => onOperatorClick?.(row.original)}
    //   >
    //     {row.original.OperatorName}
    //   </p>
    // ),
  }),
  ch.accessor("RoleName", {
    header: "ROLE DESCRIPTION",
    // meta: { isLink: true },
    // cell: ({ row }) => (
    //   <p

    //   // onClick={() => onOperatorClick?.(row.original)}
    //   >
    //     {row.original.RoleName}
    //   </p>
    // ),
  }),
];
