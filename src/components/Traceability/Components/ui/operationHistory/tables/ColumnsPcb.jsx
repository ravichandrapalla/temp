import { createColumnHelper } from "@tanstack/react-table";
import OSDCell from "../OSDCell";

const ch = createColumnHelper();

export const columnsPcb = ({ helpers, handleDrilldown }) => [
  ch.accessor("uniqueItemId", {
    header: "PART NO",
  }),
  ch.accessor("operationName", {
    header: "OPERATION NAME",
  }),
  ch.accessor("operatorId", {
    header: "OPERATOR",
    meta: {
      isLink: true,
      onClick: ({ row, id, value }) => {
        console.log("handle payload created -->", row);
        handleDrilldown(
          { type: "OPERATOR", key: "operatorId", value: value },
          row,
          helpers
        );
      },
    },
    // cell: ({ row }) => (
    //   <span
    //     className="text-blue-500 cursor-pointer"
    //     onClick={() =>
    //       handleDrilldown(
    //         { type: "OPERATOR", value: row.original.operatorId },
    //         row.original,
    //         helpers
    //       )
    //     }
    //   >
    //     {row.original.operatorId}
    //   </span>
    // ),
  }),
  ch.accessor("osd", {
    header: "OSD",
    cell: ({ row }) => (
      <OSDCell
        row={row}
        onOSDClick={(payload, rowData) =>
          handleDrilldown(payload, rowData, helpers)
        }
      />
    ),
  }),
];
