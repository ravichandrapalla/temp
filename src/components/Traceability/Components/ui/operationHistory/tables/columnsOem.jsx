import { createColumnHelper } from "@tanstack/react-table";
import OSDCell from "../OSDCell";

const ch = createColumnHelper();

export const columnsOem = ({ helpers, handleDrilldown }) => [
  ch.accessor("mpnNo", { header: "MPN NUMBER" }),
  ch.accessor("batchOrLotNo", { header: "BATCH NUMBER" }),
  ch.accessor("dateCode", { header: "DATE CODE" }),
  ch.accessor("oem", { header: "OEM" }),
];
