import { createColumnHelper } from "@tanstack/react-table";
import OSDCell from "../OSDCell";

const ch = createColumnHelper();

export const columnsBel = ({ helpers, handleDrilldown }) => [
  ch.accessor("partNo", { header: "BEL PART NO" }),
  ch.accessor("description", { header: "DESCRIPTION" }),
  ch.accessor("qty", { header: "QUANTITY" }),
  ch.accessor("grNo", { header: "GR NUMBER" }),
  ch.accessor("grDate", { header: "GR DATE" }),
  ch.accessor("purchaseOrderNo", {
    header: "PURCHASE ORDER NO",
  }),
  ch.accessor("operatorId", {
    header: "OPERATOR ID",
  }),
  ch.accessor("crtdDate", {
    header: "GENERATED DATE",
  }),
];
