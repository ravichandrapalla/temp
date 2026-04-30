import { createColumnHelper } from "@tanstack/react-table";

const ch = createColumnHelper();

export const columnsRework = ({ helpers, handleDrilldown }) => [
  ch.accessor("FC", { header: "Fault Code" }),
  ch.accessor("fcDesc", { header: "Fault Description" }),
  ch.accessor("OBS", { header: "Observation" }),
  ch.accessor("RCT", { header: "Remarks" }),
];
