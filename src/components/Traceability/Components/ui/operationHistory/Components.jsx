import StackController from "./StackController";
import BaseTable from "./BaseTable";

import * as svc from "../../../api/traceabilityService";
import { useSelector } from "react-redux";
import { columnsPcb } from "./tables/columnsPcb";
import { createColumnHelper } from "@tanstack/react-table";
import { Box, Link, Modal } from "@mui/material";

import { columnsOperator } from "./tables/OperatorTable";
import { columnsConfig } from "./tables/columnsConfig";
import { columnsSmfig } from "./tables/columnsSmfig";
import { BELDetailsTable } from "../BELDetailsTable";
import { columnsBel } from "./tables/columnsBel";
import { columnsOem } from "./tables/columnsOem";
import { columnsIgqa } from "./tables/columnsIgqa";
import OSDCell from "./OSDCell";
import useOperatorInfo from "../../../hooks/useOperatorInfo";

const ch = createColumnHelper();

export default function Components({ rows }) {
  const { load: loadOperator, info: operatorInfo } = useOperatorInfo();
  const stateId = useSelector((state) => state?.login?.login?.stateId);
  const { ModelId } = useSelector((s) => s.login.modelName);
  const sbuId = useSelector((s) => s.login.login.sbuId);
  const prodYear = useSelector((s) => s.login.login.prodYear);

  if (!rows?.length) return null;

  const handleDrilldown = async (props, row, helpers) => {
    console.log("props -->", props, row, helpers);
    if (props.type === "PCB") {
      const res = await svc.getOperationLogsByPcb({
        stateId,
        uniqueItemId: props.value,
        boardType: props.key,
        modelId: ModelId,
        sbuId,
        prodYear,
        prodId: rows?.find((obj) => obj.uniqueItemId === props.value)?.prodId,
      });
      helpers.pushLayer({
        tableHeader: `${props.key?.toUpperCase()}-${props.value}`,
        columns: columnsPcb({ helpers, handleDrilldown }),
        data: res.data || [],
      });
      // console.log(
      //   "passing data -->",
      //   columnsPcb({ helpers, handleDrilldown }),
      //   res.data
      // );
    } else if (props.type === "OPERATOR") {
      console.log("hello world", row);
      const res = await loadOperator({
        staffNo: row?.operatorId,
        modelId: row?.modelId,
        sbuId: row?.sbuId,
      });
      // prepare DeepTraceDialog with a single table from operatorInfo
      const rows = res?.data || [];
      helpers.pushLayer({
        tableHeader: `${props.key?.toUpperCase()}-${props.value}`,
        columns: columnsOperator({ helpers, handleDrilldown }),
        data: rows || [],
      });
    } else if (props.type === "CONFIG") {
      console.log("why ---><><");
      try {
        const res = await svc.getOSDDetails({
          modelId: row?.modelId,
          sbuId: row?.sbuId,
          prodYear: row?.prodYear,
          prodId: row?.prodId,
          configReqNo: row?.osd,
        });
        const rows = res?.data || [];
        helpers.pushLayer({
          tableHeader: `${props.value}`,
          columns: columnsConfig({ helpers, handleDrilldown }),
          data: rows || [],
        });
      } catch (c) {
        console.log("c is ", c);
      }
    } else if (props.type === "SMFIG") {
      try {
        const res = await svc.getSmfIgRefNoCompleteDetailsFn({
          modelId: row?.modelId,
          sbuId: row?.sbuId,
          prodYear: row?.prodYear,
          prodId: row?.prodId,
          smfIgRefNo: props?.value,
        });
        const obj = res?.data || {};

        // <Modal open={obj.length}>
        //   <BELDetailsTable rows={obj?.materialDetails} />;
        //   <OEMDetailsTable rows={obj?.materialDetails} />
        //   <IGQAStatusTable rows={obj?.igqaDetails} />
        // </Modal>;

        helpers.pushLayer({
          tables: [
            {
              header: `BEL MATERIAL DETAILS - ${props?.value}`,
              columns: columnsBel({ helpers, handleDrilldown }),
              data: obj?.materialDetails || [],
            },
            {
              header: `OEM MATERIAL DETAILS - ${props?.value}`,
              columns: columnsOem({ helpers, handleDrilldown }),
              data: obj?.materialDetails || [],
            },
            {
              header: `IGQA STATUS - ${props?.value}`,
              columns: columnsIgqa({ helpers, handleDrilldown }),
              data: obj?.igqaDetails || [],
            },
          ],
        });
      } catch (error) {
        console.error(error);
      }
    }
  };

  const baseColumns = ({ helpers }) => [
    ch.accessor("description", {
      header: "Description",
    }),
    ch.accessor("partNo", {
      header: "Part No",
    }),
    ch.accessor("smfIgRefNo", {
      header: "SMFIG REF NO",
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
      header: "BATCH OR LOT NO",
    }),
    ch.accessor("dateCode", {
      header: "DATE CODE",
    }),
    ch.accessor("oem", {
      header: "OEM",
    }),
    ch.accessor("logtime", {
      header: "Date Time",
    }),
    ch.accessor("source", {
      header: "P_R",
    }),

    ch.accessor("processCode", {
      header: "Process Name",
    }),
    //  columnHelper.accessor("logtime", {
    //   header: "Circuit Ref",
    // }),
  ];

  //   const baseColumns = ({ helpers }) => {
  //     return [
  //       ch.accessor("uniqueItemId", {
  //         header: "PARTNO",
  //         // meta: {
  //         //   isLink: false,
  //         //   onClick: ({ row, id, value }) => {
  //         //     console.log("handle payload created -->", row);
  //         //     handleDrilldown(
  //         //       { type: "PCB", key: "unit", value: value },
  //         //       row.original,
  //         //       helpers
  //         //     );
  //         //   },
  //         // },
  //       }),
  //       ch.accessor("operationName", {
  //         header: "OPERATION NAME",
  //       }),
  //       ch.accessor("logTime", {
  //         header: "DATETIME",
  //       }),
  //       ch.accessor("operatorId", {
  //         header: "OPERATORID",
  //       }),
  //       ch.accessor("osd", {
  //         header: "OSD",
  //         meta: {
  //           isLink: true,
  //           // onClick: ({ row, id, value }) => {
  //           //   console.log("handle payload created -->", row);
  //           //   handleDrilldown(
  //           //     { type: "PCB", key: "unit", value: value },
  //           //     row.original,
  //           //     helpers
  //           //   );
  //           // },
  //         },
  //         cell: ({ row }) => (
  //           <OSDCell
  //             row={row}
  //             onOSDClick={(payload, rowData) =>
  //               handleDrilldown(payload, rowData, helpers)
  //             }
  //           />
  //         ),
  //       }),
  //       ch.accessor("remarks", {
  //         header: "REMARKS",
  //       }),

  //       // {
  //       //   accessorKey: "osd",
  //       //   header: "OSD",
  //       //   cell: ({ row }) => (
  //       //     <OSDCell
  //       //       row={row}
  //       //       onOSDClick={(payload, rowData) =>
  //       //         handleDrilldown(payload, rowData, helpers)
  //       //       }
  //       //     />
  //       //   ),
  //       // },
  //       // {
  //       //   accessorKey: "status",
  //       //   header: "STATUS",
  //       //   cell: ({ row }) =>
  //       //     row.original.status ? (
  //       //       // <Link
  //       //       //   underline="hover"
  //       //       //   sx={{ cursor: "pointer" }}
  //       //       //   onClick={() => onOSDClick?.(row.original)}
  //       //       // >
  //       //       //   {row.original.osd}
  //       //       // </Link>
  //       //       <p>
  //       //         {" "}
  //       //         {row.original.status === "P"
  //       //           ? "Pass"
  //       //           : row.original.status === "F"
  //       //           ? "Fail"
  //       //           : row.original.status === "C"
  //       //           ? "Completed"
  //       //           : "NA"}
  //       //       </p>
  //       //     ) : (
  //       //       "-"
  //       //     ),
  //       // },
  //       // { accessorKey: "remarks", header: "REMARKS" },
  //     ];
  //   };

  let baseData = rows;

  // const newObject = {
  //   unit: "",
  //   uadm: "",
  //   tg: "",
  //   bg: "",
  //   interface: "",
  //   key: "",
  // };
  // rows.forEach((obj) => {
  //   if (obj.key == "UNIT") {
  //     newObject.unit = obj.uniqueItemId;
  //   } else if (obj.key == "UADM") {
  //     newObject.uadm = obj.uniqueItemId;
  //   } else if (obj.key == "TG") {
  //     newObject.tg = obj.uniqueItemId;
  //   } else if (obj.key == "BG") {
  //     newObject.bg = obj.uniqueItemId;
  //   } else if (obj.key == "INTERFACE") {
  //     newObject.interface = obj.uniqueItemId;
  //   }
  // });
  // baseData.push(newObject);

  return (
    <StackController
      renderTable={(layer, helpers) => {
        // 🔹 MULTI TABLE LAYER
        if (layer?.tables?.length) {
          return (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                backgroundColor: "white",
                borderTop: "2px solid black",
              }}
            >
              {layer.tables.map((tbl, i) => (
                <BaseTable
                  key={i}
                  tableHeader={tbl.header}
                  columns={tbl.columns}
                  data={tbl.data}
                  enablePagination
                />
              ))}
            </Box>
          );
        }

        // 🔹 SINGLE TABLE (existing behavior)
        return (
          <BaseTable
            tableHeader={layer?.tableHeader || "Component"}
            columns={
              layer?.columns?.length > 0
                ? layer.columns
                : baseColumns({ helpers })
            }
            data={layer?.data?.length > 0 ? layer.data : baseData}
            onCellLinkClick={({ id, row }) =>
              handleDrilldown(
                { type: id.toUpperCase(), value: row[id] },
                row,
                helpers
              )
            }
            enablePagination
          />
        );
      }}
    />
  );
}
