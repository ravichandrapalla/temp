import React, { useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getPaginationRowModel,
  flexRender,
} from "@tanstack/react-table";

import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  TextField,
  Checkbox,
  FormControlLabel,
  Button,
  Typography,
  Popover,
  Select,
  MenuItem,
} from "@mui/material";

import {
  Search,
  ViewColumn,
  FilterList,
  Close,
  RestartAlt,
  Download,
  PictureAsPdf,
} from "@mui/icons-material";

import { saveAs } from "file-saver";
import { usePapaParse } from "react-papaparse";
import jsPDF from "jspdf";
import "jspdf-autotable";
import autoTable from "jspdf-autotable";

export default function BaseTable({
  tableHeader,
  columns,
  data,
  onCellLinkClick,
  /* 🔹 Pagination controls */
  enablePagination = false,
  defaultPageSize = 30,
}) {
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnVisibility, setColumnVisibility] = useState({});
  const [columnFilters, setColumnFilters] = useState([]);
  const [anchorCols, setAnchorCols] = useState(null);
  const [anchorColsFilterref, setAnchorColsFilterRef] = useState(null);

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: defaultPageSize,
  });

  const { jsonToCSV } = usePapaParse();

  const table = useReactTable({
    data,
    columns,
    state: {
      globalFilter,
      columnVisibility,
      columnFilters,
      pagination,
    },
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnFiltersChange: setColumnFilters,
    onPaginationChange: setPagination,

    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  /* ───────────────────────────────
     🔹 EXPORT HELPERS
  ─────────────────────────────── */

  const visibleColumns = table
    .getAllLeafColumns()
    .filter((c) => c.getIsVisible());

  const exportRows = table
    .getFilteredRowModel()
    .rows.map((row) => row.original);

  const exportHeaders = visibleColumns.map(
    (col) => col.columnDef.meta?.exportLabel ?? col.columnDef.header ?? col.id
  );

  const exportData = exportRows.map((row) => {
    const obj = {};
    const getFormattedData = ({ col }) => {
      if (Array.isArray(row[col.id]) && col?.id === "IGRefNo") {
        let string = "";
        console.log(
          "here in the if",
          row[col.id].forEach((obj) => <p>{obj}</p>)
        );
        row[col.id].forEach((obj) => {
          string += `${obj?.smf}\n`;
        });
        return string;
      } else if (Array.isArray(row["IGRefNo"]) && col?.id === "IGRefNoQty") {
        let string = "";
        console.log(
          "here in the if",
          row["IGRefNo"].forEach((obj) => <p>{obj}</p>)
        );
        row["IGRefNo"].forEach((obj) => {
          string += `${obj?.qty}\n`;
        });
        return string;
      }

      return row[col.id];
    };
    visibleColumns.forEach((col, idx) => {
      obj[exportHeaders[idx]] = getFormattedData({ col });
    });
    return obj;
  });

  /* ───────────────────────────────
     🔹 CSV EXPORT
  ─────────────────────────────── */
  const handleCSVExport = () => {
    const csv = jsonToCSV(exportData);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, `${tableHeader || "traceability"}.csv`);
  };

  /* ───────────────────────────────
     🔹 PDF EXPORT
  ─────────────────────────────── */
  const handlePDFExport = () => {
    const doc = new jsPDF("l", "pt");

    doc.text(tableHeader || "Traceability Report", 40, 40);

    autoTable(doc, {
      startY: 60,
      head: [exportHeaders],
      body: exportRows.map((row) =>
        visibleColumns.map((col) => {
          console.log("here data to pdf => ", row[col.id], col.id);
          if (Array.isArray(row[col.id]) && col?.id === "IGRefNo") {
            let string = "";
            console.log(
              "here in the if",
              row[col.id].forEach((obj) => <p>{obj}</p>)
            );
            row[col.id].forEach((obj) => {
              string += `${obj?.smf}\n`;
            });
            return string;
          } else if (
            Array.isArray(row["IGRefNo"]) &&
            col?.id === "IGRefNoQty"
          ) {
            let string = "";
            console.log(
              "here in the if",
              row["IGRefNo"].forEach((obj) => <p>{obj}</p>)
            );
            row["IGRefNo"].forEach((obj) => {
              string += `${obj?.qty}\n`;
            });
            return string;
          }

          return row[col.id];
        })
      ),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [25, 118, 210] },
    });

    doc.save(`${tableHeader || "traceability"}.pdf`);
  };

  const handleColumnClick = ({ id, row }) => {
    onCellLinkClick?.({ id, row });
    console.log("here is row, ", row);
  };

  return (
    <Paper sx={{ bgcolor: "#fff" }}>
      {/* HEADER TOOLBAR */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          p: 1,
          borderBottom: "1px solid #333",
        }}
      >
        <Typography sx={{ ml: 1, fontWeight: "bold" }}>
          {tableHeader}
        </Typography>

        <Box sx={{ flexGrow: 1 }} />

        <TextField
          size="small"
          placeholder="Search"
          value={globalFilter ?? ""}
          onChange={(e) => setGlobalFilter(e.target.value)}
          InputProps={{ startAdornment: <Search sx={{ mr: 1 }} /> }}
          sx={{ width: 220 }}
        />

        <IconButton onClick={handleCSVExport} title="Export CSV">
          <Download />
        </IconButton>

        <IconButton onClick={handlePDFExport} title="Export PDF">
          <PictureAsPdf />
        </IconButton>

        <IconButton onClick={(e) => setAnchorCols(e.currentTarget)}>
          <ViewColumn />
        </IconButton>

        <IconButton onClick={(e) => setAnchorColsFilterRef(e.currentTarget)}>
          <FilterList />
        </IconButton>
      </Box>

      {/* TABLE */}
      <TableContainer>
        <Table size="small">
          <TableHead>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => (
                  <TableCell
                    key={header.id}
                    sx={{
                      bgcolor: "#1976d2",
                      color: "#fff",
                      borderRight:
                        columns.indexOf(hg.column) === columns.length - 1
                          ? "none"
                          : "1px solid #ddd",
                    }}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableHead>

          <TableBody>
            {(enablePagination
              ? table.getPaginationRowModel().rows
              : table.getRowModel().rows
            ).map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    sx={{
                      borderRight:
                        columns.indexOf(cell.column) === columns.length - 1
                          ? "none"
                          : "1px solid #ddd",
                    }}
                  >
                    {cell.column.columnDef.meta?.isLink ? (
                      <Box
                        sx={{ color: "#64b5f6", cursor: "pointer" }}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log(
                            "payload",
                            e.target.textContent,
                            cell.column.id,
                            row
                          );
                          if (cell.column.id === "osd") {
                            console.log(
                              "here is clicked osd",
                              e.target.textContent,
                              cell.column.id,
                              row.original
                            );
                            handleColumnClick({
                              id: cell.column.id,
                              value: e.target.textContent,
                              row: row.original,
                            });
                          } else {
                            cell.column.columnDef.meta?.onClick({
                              id: cell.column.id,
                              row: row.original,
                              value: e.target.textContent,
                            });
                            // handleColumnClick();
                          }
                        }}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </Box>
                    ) : (
                      flexRender(cell.column.columnDef.cell, cell.getContext())
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* PAGINATION FOOTER */}
      {enablePagination && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
            marginTop: 2,
            px: 1.5,
            py: 0.5,
            borderTop: "1px solid #ddd",
            bgcolor: "#fafafa",
          }}
        >
          <Typography variant="body2">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </Typography>

          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              size="small"
              variant="outlined"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              Previous
            </Button>

            {/* {[...Array(table.getPageCount())].slice(0, 5).map((_, i) => (
              <Button
                key={i}
                size="small"
                variant={
                  table.getState().pagination.pageIndex === i
                    ? "contained"
                    : "outlined"
                }
                onClick={() => table.setPageIndex(i)}
              >
                {i + 1}
              </Button>
            ))} */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography>
                Page{" "}
                <Select
                  size="small"
                  value={table.getState().pagination.pageIndex}
                  onChange={(e) => table.setPageIndex(Number(e.target.value))}
                >
                  {Array.from({ length: table.getPageCount() }, (_, i) => (
                    <MenuItem key={i} value={i}>
                      {i + 1}
                    </MenuItem>
                  ))}
                </Select>
              </Typography>
            </Box>

            <Button
              size="small"
              variant="outlined"
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              Next
            </Button>
          </Box>

          <Select
            size="small"
            value={table.getState().pagination.pageSize}
            onChange={(e) => table.setPageSize(Number(e.target.value))}
          >
            {[10, 20, 30, 50].map((size) => (
              <MenuItem key={size} value={size}>
                {size} / page
              </MenuItem>
            ))}
          </Select>
        </Box>
      )}

      {/* COLUMN TOGGLE */}
      <Popover
        open={Boolean(anchorCols)}
        anchorEl={anchorCols}
        onClose={() => setAnchorCols(null)}
      >
        <Box sx={{ width: 250, p: 2 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography>Show Columns</Typography>
            <IconButton onClick={() => setAnchorCols(null)}>
              <Close />
            </IconButton>
          </Box>

          {table.getAllLeafColumns().map((col) => (
            <FormControlLabel
              key={col.id}
              control={
                <Checkbox
                  checked={col.getIsVisible()}
                  onChange={col.getToggleVisibilityHandler()}
                />
              }
              label={col.columnDef.header}
            />
          ))}
        </Box>
      </Popover>

      {/* FILTERS */}
      <Popover
        open={Boolean(anchorColsFilterref)}
        anchorEl={anchorColsFilterref}
        onClose={() => setAnchorColsFilterRef(null)}
      >
        <Box sx={{ width: 300, p: 2 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography>Filters</Typography>
            <Button
              startIcon={<RestartAlt />}
              onClick={() => setColumnFilters([])}
            >
              Reset
            </Button>
          </Box>

          {table.getAllLeafColumns().map((col) => (
            <Box key={col.id} sx={{ mt: 1 }}>
              <Typography variant="caption">{col.columnDef.header}</Typography>
              <Select
                fullWidth
                size="small"
                value={
                  columnFilters.find((f) => f.id === col.id)?.value || "All"
                }
                onChange={(e) =>
                  setColumnFilters((prev) =>
                    [
                      ...prev.filter((f) => f.id !== col.id),
                      e.target.value !== "All" && {
                        id: col.id,
                        value: e.target.value,
                      },
                    ].filter(Boolean)
                  )
                }
              >
                <MenuItem value="All">All</MenuItem>
                {[...new Set(data.map((r) => r[col.id]))]
                  .filter(Boolean)
                  .map((v) => (
                    <MenuItem key={v} value={v}>
                      {v}
                    </MenuItem>
                  ))}
              </Select>
            </Box>
          ))}
        </Box>
      </Popover>
    </Paper>
  );
}
