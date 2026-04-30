import { Link } from "@mui/material";
import { createColumnHelper } from "@tanstack/react-table";

const ch = createColumnHelper();

export const replacementColumns = ({
  helpers,
  handleDrilldown,
  parentRow = {},
}) => [
  ch.accessor("BELpart", { header: "Part No" }),
  ch.accessor("cirRef", { header: "CircuitRef" }),
  ch.accessor("OBS", { header: "Observation" }),
  ch.accessor("IGRefNo", {
    header: "SmfigRefNo",
    meta: {
      isLink: true,
      // onClick: ({ row, id, value }) => {
      //   console.log("handle payload created -->", row, id, value);
      // handleDrilldown(
      //   { type: "IGRefNo", key: "IGRefNo", value: value },
      //   row,
      //   helpers
      // );
      // },
    },
    cell: ({ row }) => {
      return (
        // <Link
        //   underline="hover"
        //   sx={{ cursor: "pointer" }}
        //   // onClick={() => onCellLinkClick?.(row.original)}
        // >
        //   {row.original.IGRefNo?.[0].smf}
        // </Link>
        row?.original.IGRefNo?.map((obj) => (
          <p>
            <Link
              underline="hover"
              sx={{ cursor: "pointer" }}
              onClick={() => {
                handleDrilldown(
                  { type: "SMFIG", key: "smfig", value: obj.smf },
                  parentRow,
                  helpers
                );
                console.log(" curr row is -->", row);
              }}
            >
              {obj.smf}
            </Link>
          </p>
        ))
      );
    },
  }),
  ch.accessor("IGRefNoQty", {
    header: "Qty",
    cell: ({ row }) => {
      console.log(" curr row is -->", row);
      return row?.original.IGRefNo?.map((obj) => (
        // <Link
        //   underline="hover"
        //   sx={{ cursor: "pointer" }}
        //   // onClick={() => onCellLinkClick?.(row.original)}
        // >

        // </Link>
        <p> {obj.qty}</p>
      ));
    },
  }),
];
