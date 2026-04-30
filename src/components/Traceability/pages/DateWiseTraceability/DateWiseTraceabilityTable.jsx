import { createColumnHelper } from "@tanstack/react-table";
import TraceabilityBaseTable from "../../Components/ui/TraceabilityBaseTable";

const ch = createColumnHelper();

// {
//     "osd": "UADM:CTNLA00005 INTERFACE:CTNIA00001 PY:2025",
//     "unitNo": "CTNAA00002",
//     "sbuId": 1,
//     "interfacePcb": "CTNIA00001",
//     "unitName": "UNIT-CU",
//     "modelId": 1,
//     "uadmPcb": "CTNLA00005",
//     "prodYear": 2025,
//     "prodId": 1,
//     "fqaOut": "2026-02-06 14-02-00",
//     "sbuName": "EM",
//     "tgPcb": "CTNTA00003",
//     "CrtDt": "2026-02-06T09:22:00.000+00:00",
//     "ftOut": "2026-02-06 14-02-00",
//     "processid": 12,
//     "processCode": "FQA",
//     "maOut": "2026-02-06 14-02-00",
//     "dscOut": "2026-02-06 14-02-00",
//     "bgPcb": "CTNBA00005",
//     "flcuDate": null
// }

export const DateWiseTraceabilityTable = ({ rows = [] }) => {
  const daywiseColums = [
    ch.accessor("unitNo", {
      header: "UNIT NO",
    }),
    ch.accessor("uadmPcb", {
      header: "UADM",
    }),
    ch.accessor("tgPcb", {
      header: "TG",
      // meta: {
      //   isLink: true,
      //   onClick: ({ row, id, value }) => {
      //     console.log("handle payload created -->", row);
      //     handleDrilldown(
      //       { type: "SMFIG", key: "smfig", value: value },
      //       row,
      //       helpers
      //     );
      //   },
      // },
    }),
    ch.accessor("bgPcb", {
      header: "BG",
    }),
    ch.accessor("interfacePcb", {
      header: "INTERFACE",
    }),
    ch.accessor("maOut", {
      header: "MAOUT Date",
    }),
    ch.accessor("dscOut", {
      header: "DSCOUT Date",
    }),
    ch.accessor("flcuDate", {
      header: "FLCU Date",
    }),
    ch.accessor("ftOut", {
      header: "FTOUT Date",
    }),
    ch.accessor("fqaOut", {
      header: "FQAOUT Date",
    }),
  ];

  return (
    <TraceabilityBaseTable
      tableHeader={``}
      columns={daywiseColums}
      data={rows}
      enablePagination={true}
    />
  );
};
