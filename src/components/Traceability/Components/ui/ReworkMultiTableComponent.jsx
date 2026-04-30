import { Dialog, DialogContent, DialogTitle, Link } from "@mui/material";
import { createColumnHelper } from "@tanstack/react-table";
import TraceabilityBaseTable from "./TraceabilityBaseTable";

const ch = createColumnHelper();

export function ReworkMultiTableComponent({
  reworkData: rework = {},
  rows = [],
  reworkDataDialogOpen,
  setReworkDataDialogOpen,
  onOperatorClickHandler,
  setReworkData,
  onCellLinkClick,
}) {
  const { reworkData, replacementData } = rework;
  console.log("rework data -->", reworkData);

  const reworkColumns = [
    ch.accessor("FC", { header: "Fault Code" }),
    ch.accessor("fcDesc", { header: "Fault Description" }),
    ch.accessor("OBS", { header: "Observation" }),
    ch.accessor("RCT", { header: "Remarks" }),
  ];

  const replacementColumns = [
    ch.accessor("BELpart", { header: "Part No" }),
    ch.accessor("cirRef", { header: "CircuitRef" }),
    ch.accessor("OBS", { header: "Observation" }),
    ch.accessor("IGRefNo", {
      header: "SmfigRefNo",
      meta: { isLink: true },
      cell: ({ row }) => {
        console.log(" curr row is -->", row);
        return (
          <Link
            underline="hover"
            sx={{ cursor: "pointer" }}
            // onClick={() => onCellLinkClick?.(row.original)}
          >
            {row.original.IGRefNo?.[0].smf}
          </Link>
        );
      },
    }),
    ch.accessor("IGRefNoQty", {
      header: "Qty",
      cell: ({ row }) => {
        console.log(" curr row is -->", row);
        return (
          <p
          // underline="hover"
          // sx={{ cursor: "pointer" }}
          //   onClick={() => onOperatorClick?.(row.original)}
          >
            {row.original.IGRefNo?.[0].qty}
          </p>
        );
      },
    }),
  ];

  return (
    <Dialog
      fullWidth
      maxWidth="xl"
      open={reworkData?.length || replacementData?.length}
      onClose={() => setReworkData(false)}
    >
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between" }}>
        {/* <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton> */}
      </DialogTitle>

      <DialogContent dividers sx={{ p: 2 }}>
        {reworkData?.length > 0 && (
          <TraceabilityBaseTable
            tableHeader="Rework Table"
            columns={reworkColumns}
            data={reworkData}
          />
        )}
        {replacementData?.length > 0 && (
          <TraceabilityBaseTable
            tableHeader="Replacement Table"
            columns={replacementColumns}
            data={replacementData}
            onCellLinkClick={(data) => {
              console.log("onCell event", data);
              onCellLinkClick(data.id, data.row);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
