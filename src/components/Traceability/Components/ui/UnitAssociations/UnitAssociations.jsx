import StackController from "./StackController";
import BaseTable from "./BaseTable";

import * as svc from "../../../api/traceabilityService";
import { useSelector } from "react-redux";
import { columnsPcb } from "./tables/columnsPcb";
import { createColumnHelper } from "@tanstack/react-table";
import { Box, Link, Modal } from "@mui/material";
import useOperatorInfo from "../../../hooks/useOperatorInfo";
import { columnsOperator } from "./tables/OperatorTable";
import { columnsConfig } from "./tables/columnsConfig";
import { columnsSmfig } from "./tables/columnsSmfig";
import { BELDetailsTable } from "../BELDetailsTable";
import { columnsBel } from "./tables/columnsBel";
import { columnsOem } from "./tables/columnsOem";
import { columnsIgqa } from "./tables/columnsIgqa";
import { columnsRework } from "./tables/columnsRework";
import { replacementColumns } from "./tables/columnsReplacement";
import GetButtons from "../../../../common/ModalButtons";

const ch = createColumnHelper();

export default function UnitAssociations({ rows }) {
  const stateId = useSelector((state) => state?.login?.login?.stateId);
  const { load: loadOperator, info: operatorInfo } = useOperatorInfo();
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
        prodId: rows?.find((obj) => obj.uniqueItemId === props.value).prodId,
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
      try {
        const res = await svc.getOSDDetails({
          stateId,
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
      } catch (error) {
        const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={msgType} />,
        });
      }
    } else if (props.type === "SMFIG") {
      console.log("smfig rows -->", row);
      try {
        const res = await svc.getSmfIgRefNoCompleteDetailsFn({
          modelId: row?.modelId || props?.value?.modelId,
          sbuId: row?.sbuId || props?.value?.sbuId,
          prodYear: row?.prodYear || props?.value?.prodYear,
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
    } else if (props.type === "REWORK") {
      // console.log("hitting REWORK api block", props, row, "hello");
      // try {
      // } catch (error) {}
      const formattedObs = row.reworkObs;
      const formattedRec = row.reworkRct;
      const formattedCompleteData = formattedObs?.Rep?.map((o) => ({
        ID: o.ID,
        FC: o.FC,
        fcDesc: o.fcDesc,
        OBS: o.OBS,
        RCT: formattedRec?.Rep?.find((p) => p.ID === o.ID).RCT,
      }));

      const formattedReplacementObs = row.replaceObs;
      const formattedReplacementRct = row.replaceRct;
      const formattedCompleteReplacementData =
        formattedReplacementObs?.Rep?.map((o) => ({
          ID: o.ID,
          BELpart: o.BELpart,
          cirRef: o.cirRef,
          OBS: o.OBS,
          IGRefNo: formattedReplacementRct?.Rep?.find((p) => p.ID === o.ID)
            .IGRefNo,
        }));
      // reworkData: formattedCompleteData,
      // replacementData: formattedCompleteReplacementData,
      helpers.pushLayer({
        tables: [
          {
            header: `REWORK TABLE`,
            columns: columnsRework({
              helpers,
              handleDrilldown,
              // parentRow: row,
            }),
            data: formattedCompleteData || [],
          },
          {
            header: `REPLACEMENT TABLE`,
            columns: replacementColumns({
              helpers,
              handleDrilldown,
              parentRow: row,
            }),
            data: formattedCompleteReplacementData || [],
          },
        ].filter((obj) => obj.data.length > 0),
      });

      // setReworkData({
      //   reworkData: formattedCompleteData,
      //   replacementData: formattedCompleteReplacementData,
      // });
      // setReworkDataDialogOpen(true);
    }
  };

  const baseColumns = ({ helpers }) => {
    return [
      ch.accessor("unit", {
        header: "UNIT NO",
        meta: {
          isLink: true,
          onClick: ({ row, id, value }) => {
            console.log("handle payload created -->", row);
            handleDrilldown(
              { type: "PCB", key: "unit", value: value },
              row.original,
              helpers
            );
          },
        },
      }),
      ch.accessor("interface", {
        header: "INTERFACE",
        meta: {
          isLink: true,
          onClick: ({ row, id, value }) => {
            console.log("handle payload created -->", row);
            handleDrilldown(
              { type: "PCB", key: "interface", value: value },
              row.original,
              helpers
            );
          },
        },
      }),
      ch.accessor("uadm", {
        header: "UADM",
        meta: {
          isLink: true,
          onClick: ({ row, id, value }) => {
            console.log("handle payload created -->", row);
            handleDrilldown(
              { type: "PCB", key: "uadm", value: value },
              row.original,
              helpers
            );
          },
        },
        // cell: ({ row }) => (
        //   <Link
        //     underline="hover"
        //     sx={{ cursor: "pointer" }}
        //     // onClick={() => onOperatorClick?.(row.original)}
        //   >
        //     {row.original.uadm}
        //   </Link>
        // ),
      }),
      ch.accessor("tg", {
        header: "TG",
        meta: {
          isLink: true,
          onClick: ({ row, id, value }) => {
            console.log("handle payload created -->", row);
            handleDrilldown(
              { type: "PCB", key: "tg", value: value },
              row.original,
              helpers
            );
          },
        },
        // cell: ({ row }) => (
        //   <Link
        //     underline="hover"
        //     sx={{ cursor: "pointer" }}
        //     // onClick={() => onOperatorClick?.(row.original)}
        //   >
        //     {row.original.tg}
        //   </Link>
        // ),
      }),
      ch.accessor("bg", {
        header: "BG",
        meta: {
          isLink: true,
          onClick: ({ row, id, value }) => {
            console.log("handle payload created -->", row);
            handleDrilldown(
              { type: "PCB", key: "bg", value: value },
              row.original,
              helpers
            );
          },
        },
      }),
      ch.accessor("pm", {
        header: "PM",
        meta: {
          isLink: true,
          onClick: ({ row, id, value }) => {
            console.log("handle payload created -->", row);
            handleDrilldown(
              { type: "PCB", key: "pm", value: value },
              row.original,
              helpers
            );
          },
        },
      }),
      ch.accessor("dc", {
        header: "DC",
        meta: {
          isLink: true,
          onClick: ({ row, id, value }) => {
            console.log("handle payload created -->", row);
            handleDrilldown(
              { type: "PCB", key: "dc", value: value },
              row.original,
              helpers
            );
          },
        },
      }),

      ch.accessor("pled", {
        header: "PLED",
        meta: {
          isLink: true,
          onClick: ({ row, id, value }) => {
            console.log("handle payload created -->", row);
            handleDrilldown(
              { type: "PCB", key: "pled", value: value },
              row.original,
              helpers
            );
          },
        },
      }),
      ch.accessor("dled", {
        header: "DLED",
        meta: {
          isLink: true,
          onClick: ({ row, id, value }) => {
            console.log("handle payload created -->", row);
            handleDrilldown(
              { type: "PCB", key: "dled", value: value },
              row.original,
              helpers
            );
          },
        },
      }),
      ch.accessor("fs", {
        header: "FS",
        meta: {
          isLink: true,
          onClick: ({ row, id, value }) => {
            console.log("handle payload created -->", row);
            handleDrilldown(
              { type: "PCB", key: "fs", value: value },
              row.original,
              helpers
            );
          },
        },
      }),
      ch.accessor("cs", {
        header: "CS",
        meta: {
          isLink: true,
          onClick: ({ row, id, value }) => {
            console.log("handle payload created -->", row);
            handleDrilldown(
              { type: "PCB", key: "cs", value: value },
              row.original,
              helpers
            );
          },
        },
      }),
      ch.accessor("ls", {
        header: "LS",
        meta: {
          isLink: true,
          onClick: ({ row, id, value }) => {
            console.log("handle payload created -->", row);
            handleDrilldown(
              { type: "PCB", key: "ls", value: value },
              row.original,
              helpers
            );
          },
        },
      }),
      ch.accessor("ds", {
        header: "DS",
        meta: {
          isLink: true,
          onClick: ({ row, id, value }) => {
            console.log("handle payload created -->", row);
            handleDrilldown(
              { type: "PCB", key: "ds", value: value },
              row.original,
              helpers
            );
          },
        },
      }),
    ];
  };

  let baseData = [];

  const newObject = {
    unit: "",
    uadm: "",
    tg: "",
    bg: "",
    interface: "",
    dc: "",
    pm: "",
    pled: "",
    dled: "",
    fs: "",
    cs: "",
    ds: "",
    ls: "",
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
    } else if (obj.key == "DC") {
      newObject.dc = obj.uniqueItemId;
    } else if (obj.key == "PM") {
      newObject.pm = obj.uniqueItemId;
    } else if (obj.key == "PLED") {
      newObject.pled = obj.uniqueItemId;
    } else if (obj.key == "DLED") {
      newObject.dled = obj.uniqueItemId;
    } else if (obj.key == "FS") {
      newObject.fs = obj.uniqueItemId;
    } else if (obj.key == "CS") {
      newObject.cs = obj.uniqueItemId;
    } else if (obj.key == "LS") {
      newObject.ls = obj.uniqueItemId;
    } else if (obj.key == "DS") {
      newObject.ds = obj.uniqueItemId;
    }
  });
  baseData.push(newObject);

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
            tableHeader={layer?.tableHeader || "UNIT ASSOCIATION"}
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
