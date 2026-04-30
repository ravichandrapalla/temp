import { createColumnHelper } from "@tanstack/react-table";
import OSDCell from "../OSDCell";

const ch = createColumnHelper();

// const headers = [
//   "Status",
//   "BatchNo",
//   "SbuId",
//   "Clid",
//   "DateCode",
//   "description",
//   "ItemNo",
//   "CrtDt",
//   "ProductionYear",
//   "Oem",
//   "PCBSide",
//   "Seqid",
//   "lineNumber",
//   "PartNo",
//   "SmfIgRefNo",
// ];
// {
//     "Status": "RUNNING",
//     "batchNo": "12832",
//     "sbuId": 1,
//     "Clid": 3,
//     "modelId": 1,
//     "dateCode": "2025-42",
//     "description": "CONNECTOR PCB PL 4P R/A 11.5MM STK SMT",
//     "prodId": 6,
//     "prodYear": 2025,
//     "itemNo": 2,
//     "logTime": "12-02-2026 10-00-00",
//     "CrtDt": "12-02-2026",
//     "ProductionYear": 2025,
//     "oem": "kemet",
//     "PCBSide": "T",
//     "Seqid": 3,
//     "lineNumber": 1,
//     "operatorId": 212416,
//     "partNo": "465525790151",
//     "smfIgRefNo": "gs5EN34d16r0zC43MFR2Khkbk_2"
// }
// PART NO	DESCRIPTION	SMFIGREFNO	BATCHNUMBER	DATECODE	OEM	DATETIME
export const columnsConfig = ({ helpers, handleDrilldown }) => [
  ch.accessor("partNo", {
    header: "PART NO",
  }),
  ch.accessor("description", {
    header: "DESCRIPTION",
  }),
  ch.accessor("smfIgRefNo", {
    header: "SMFIGREFNO",
    meta: {
      isLink: true,
      onClick: ({ row, id, value }) => {
        console.log("handle payload created -->", row);
        handleDrilldown(
          { type: "SMFIG", key: "smfig", value: value },
          row,
          helpers
        );
      },
    },
  }),
  ch.accessor("batchNo", {
    header: "BATCHNUMBER",
  }),
  ch.accessor("dateCode", {
    header: "DATECODE",
  }),
  ch.accessor("oem", {
    header: "OEM",
  }),
  ch.accessor("CrtDt", {
    header: "DATETIME",
  }),
];
