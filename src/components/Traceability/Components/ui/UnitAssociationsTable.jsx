import { createColumnHelper } from "@tanstack/react-table";

import { Link } from "@mui/material";
import { Check } from "@mui/icons-material";
import { Cross } from "lucide-react";
import TraceabilityBaseTable from "./TraceabilityBaseTable";

const ch = createColumnHelper();

export function UnitAssociationsTable({ rows }) {
  if (!rows) return null;
  console.log("getting data for unitasso", rows);

  // const data = [rows];

  let formattedData = [];
  //   {
  //     "osd": "UADM:CTNLA00120 INTERFACE:CTNIA00120 PY:2025",
  //     "sbuId": 1,
  //     "uniqueItemId": "CTNAA00120",
  //     "unitName": "UNIT-CU",
  //     "modelId": 1,
  //     "processid": 9,
  //     "prodYear": 2025,
  //     "prodId": 1,
  //     "sbuName": "EM",
  //     "key": "UNIT"
  // }
  const newObject = {
    unit: "",
    uadm: "",
    tg: "",
    bg: "",
    interface: "",
    key: "",
  };
  rows.forEach((obj) => {
    if (obj.key == "UNIT") {
      newObject.unit = obj.uniqueItemId;
    } else if (obj.key == "UADM") {
      newObject.uadm = obj.uniqueItemId;
    } else if (obj.key == "TG") {
      newObject.tg = obj.uniqueItemId;
    } else if (obj.key == "BG") {
      newObject.bg = obj.uniqueItemId;
    } else if (obj.key == "INTERFACE") {
      newObject.interface = obj.uniqueItemId;
    }
  });
  // const finalStoredData = { ...newObject,  };
  formattedData.push(newObject);
  console.log("formatted data", formattedData);

  const handleApiCall = (payload) => {
    // const { boardType } = payload;
    console.log("payload is ", payload);
    const { id, row } = payload;

    // switch(boardType) {
    //   case "UNIT" :
    // }
  };

  const columns = [
    ch.accessor("unit", {
      header: "UNIT NO",
      meta: { isLink: true },
      cell: ({ row }) => (
        <Link
          underline="hover"
          sx={{ cursor: "pointer" }}
          // onClick={() => onOperatorClick?.(row.original)}
        >
          {row.original.unit}
        </Link>
      ),
    }),
    ch.accessor("interface", {
      header: "INTERFACE",
      meta: { isLink: true },
      cell: ({ row }) => (
        <Link
          underline="hover"
          sx={{ cursor: "pointer" }}
          // onClick={() => onOperatorClick?.(row.original)}
        >
          {row.original.interface}
        </Link>
      ),
    }),
    ch.accessor("uadm", {
      header: "UADM",
      meta: { isLink: true },
      cell: ({ row }) => (
        <Link
          underline="hover"
          sx={{ cursor: "pointer" }}
          // onClick={() => onOperatorClick?.(row.original)}
        >
          {row.original.uadm}
        </Link>
      ),
    }),
    ch.accessor("tg", {
      header: "TG",
      meta: { isLink: true },
      cell: ({ row }) => (
        <Link
          underline="hover"
          sx={{ cursor: "pointer" }}
          // onClick={() => onOperatorClick?.(row.original)}
        >
          {row.original.tg}
        </Link>
      ),
    }),
    ch.accessor("bg", {
      header: "BG",
      meta: { isLink: true },
      cell: ({ row }) => (
        <Link
          underline="hover"
          sx={{ cursor: "pointer" }}
          // onClick={() => onOperatorClick?.(row.original)}
        >
          {row.original.bg}
        </Link>
      ),
    }),
  ];

  return (
    <TraceabilityBaseTable
      tableHeader={`UNIT ASSOCIATIONS`}
      columns={columns}
      data={formattedData}
      onCellLinkClick={handleApiCall}
    />
  );
}
