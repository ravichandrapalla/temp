import React, { useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import { saveAs } from "file-saver";
import { usePapaParse } from "react-papaparse";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Button, Typography } from "@mui/material";

function ReworkReplacementTable({ data, selectionDetails }) {
  const { jsonToCSV } = usePapaParse();

  const columns = useMemo(
    () => [
      {
        id: "info",
        header: () => null,
        columns: [
          {
            header: "Part No",
            accessorKey: "pcbNo",
            meta: { exportLabel: "Part No" },
          },
          {
            header: "Obs Date & Time",
            accessorKey: "reworkObsDate",
            meta: { exportLabel: "Date Time" },
          },

          {
            header: "Operator",
            accessorKey: "operatorId",
          },
          {
            header: "Status",
            accessorKey: "status",
          },
        ],
      },
      {
        header: "Rework",
        columns: [
          {
            header: "Fault Code",
            accessorKey: "faultCode",
          },
          {
            header: "Description",
            accessorKey: "faultDesc",
          },
          {
            header: "Observation",
            accessorKey: "reworkObservation",
          },
          {
            header: "Rectification",
            accessorKey: "reworkAction",
          },
          {
            header: "Rct Date & Time",
            accessorKey: "reworkRctDate",
            meta: { exportLabel: "Date Time" },
          },
        ],
      },
      {
        header: "Replacement",
        columns: [
          {
            header: "Part Description",
            accessorKey: "partDesc",
          },
          {
            header: "Part No",
            accessorKey: "belPart",
          },
          {
            header: "Circuit Ref",
            accessorKey: "circuitRef",
          },
          {
            header: "Observation",
            accessorKey: "replaceObservation",
          },
          {
            header: "Obs Date & Time",
            accessorKey: "replaceObsDate",
            meta: { exportLabel: "Date Time" },
          },
          {
            header: "SMF Ref No",
            accessorKey: "igRefNo",
            cell: ({ row }) =>
              row.original.igRefNo?.map((obj) => <p>{obj.smf}</p>),
          },
          {
            header: "Qty",
            accessorKey: "qty",
            cell: ({ row }) =>
              row.original.igRefNo?.map((obj) => <p>{obj.qty}</p>),
          },
          {
            header: "Rct Date & Time",
            accessorKey: "replaceRctDate",
            meta: { exportLabel: "Date Time" },
          },
        ],
      },
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const visibleColumns = table
    .getAllLeafColumns()
    .filter((c) => c.getIsVisible());

  const exportRows = table.getRowModel().rows.map((r) => r.original);

  const exportHeaders = visibleColumns.map(
    (col) => col.columnDef.meta?.exportLabel ?? col.columnDef.header ?? col.id
  );

  const exportData = exportRows.map((row) => {
    const obj = {};
    const getFormattedData = ({ col }) => {
      if (Array.isArray(row[col.id]) && col?.id === "igRefNo") {
        let string = "";
        // console.log(
        //   "here in the if",
        //   row[col.id].forEach((obj) => <p>{obj}</p>)
        // );
        row[col.id].forEach((obj) => {
          string += `${obj?.smf}\n`;
        });
        return string;
      } else if (Array.isArray(row["igRefNo"]) && col?.id === "qty") {
        let string = "";
        // console.log(
        //   "here in the if",
        //   row["igRefNo"].forEach((obj) => <p>{obj}</p>)
        // );
        row["igRefNo"].forEach((obj) => {
          string += `${obj?.qty}\n`;
        });
        return string;
      }

      return row[col.id];
    };
    visibleColumns.forEach((col, idx) => {
      console.log("data is ", col?.id);
      obj[exportHeaders[idx]] = getFormattedData({ col });
    });
    return obj;
  });

  const handleCSVExport = () => {
    const csv = jsonToCSV(exportData);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "rework_replacement_report.csv");
  };

  const handlePDFExport = () => {
    const doc = new jsPDF("l", "pt");

    doc.text("Rework & Replacement Report", 40, 40);

    autoTable(doc, {
      startY: 60,
      head: [exportHeaders],
      body: exportRows.map((row) =>
        visibleColumns.map((col) => {
          console.log("here data to pdf => ", row[col.id], col.id);
          if (Array.isArray(row[col.id]) && col?.id === "igRefNo") {
            let string = "";
            // console.log(
            //   "here in the if",
            //   row[col.id].forEach((obj) => <p>{obj}</p>)
            // );
            row[col.id].forEach((obj) => {
              string += `${obj?.smf}\n`;
            });
            return string;
          } else if (Array.isArray(row["igRefNo"]) && col?.id === "qty") {
            let string = "";
            // console.log(
            //   "here in the if",
            //   row["igRefNo"].forEach((obj) => <p>{obj}</p>)
            // );
            row["igRefNo"].forEach((obj) => {
              string += `${obj?.qty}\n`;
            });
            return string;
          }

          return row[col.id];
        })
      ),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [0, 86, 179] },
    });

    doc.save("rework_replacement_report.pdf");
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "10px",
          padding: "10px",
          background: "#f5f5f5",
        }}
      >
        <div className="flex flex-1 items-center justify-start">
          <Typography variant="subtitle1">
            Rework/Replacement Data for SBU: {selectionDetails.sbu}, PCBType:{" "}
            {selectionDetails.pcbType}, Process: {selectionDetails.process}{" "}
            between {selectionDetails.fromDate} - {selectionDetails.toDate}
          </Typography>
        </div>

        <Button variant="contained" onClick={handleCSVExport}>
          Download CSV
        </Button>
        <Button variant="contained" onClick={handlePDFExport}>
          Download PDF
        </Button>
      </div>
      <div
        style={{
          marginTop: "20px",
          maxHeight: "70vh",
          overflow: "auto",
          border: "1px solid #ddd",
        }}
      >
        <table
          style={{
            borderCollapse: "collapse",
            minWidth: "1600px",
            tableLayout: "auto",
            fontFamily: "Arial, sans-serif",
          }}
        >
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const isInfoLeaf =
                    header.column.parent?.id === "info" && header.depth === 1;

                  return (
                    <th
                      key={header.id}
                      colSpan={header.colSpan}
                      rowSpan={isInfoLeaf ? 2 : 1}
                      style={{
                        border: "1px solid #ccc",
                        padding: "10px 12px",
                        backgroundColor:
                          header.depth === 0 ? "#0056b3" : "#e6f2ff",
                        color: header.depth === 0 ? "#fff" : "#333",
                        fontWeight: header.depth === 0 ? "bold" : "normal",
                        textAlign: "center",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>

          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    style={{
                      border: "1px solid #ccc",
                      padding: "10px",
                      textAlign: "center",
                      // whiteSpace: "nowrap",
                    }}
                  >
                    {flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext()
                    ) ||
                      cell.getValue() ||
                      "-"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ReworkReplacementTable;
