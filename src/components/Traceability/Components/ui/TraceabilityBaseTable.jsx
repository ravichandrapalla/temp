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
import autoTable from "jspdf-autotable";

const getCustomColor = ({ igqaStatus, consumptionStatus }) => {
  if (igqaStatus === "Pending") return "bg-orange-500";
  if (igqaStatus === "Rejected") return "bg-red-500";
  if (igqaStatus === "Approved" && consumptionStatus === "PARTIALLY_CONSUMED")
    return "bg-green-300";
  if (igqaStatus === "Approved" && consumptionStatus === "NOT_CONSUMED")
    return "bg-yellow-500";
  if (igqaStatus === "Approved" && consumptionStatus === "FULLY_CONSUMED")
    return "bg-green-500";
  return "";
};

export default function TraceabilityBaseTable({
  tableHeader,
  columns,
  data,
  onCellLinkClick,
  customBg = false,
  enablePagination = true,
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
    state: { globalFilter, columnVisibility, columnFilters, pagination },
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnFiltersChange: setColumnFilters,
    onPaginationChange: setPagination,
    filterFns: {
      equalsStringSafe: (row, columnId, filterValue) =>
        String(row.getValue(columnId)) === String(filterValue),
    },
    defaultColumn: { filterFn: "equalsStringSafe" },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const visibleColumns = table
    .getAllLeafColumns()
    .filter((c) => c.getIsVisible());
  const exportRows = table
    .getFilteredRowModel()
    .rows.map((row) => row.original);
  const exportHeaders = visibleColumns.map(
    (col) => col.columnDef.meta?.exportLabel ?? col.columnDef.header ?? col.id,
  );
  const exportData = exportRows.map((row) => {
    const obj = {};
    visibleColumns.forEach(
      (col, idx) => (obj[exportHeaders[idx]] = row[col.id]),
    );
    return obj;
  });

  const handleCSVExport = () => {
    const csv = jsonToCSV(exportData);
    saveAs(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
      `${tableHeader || "traceability"}.csv`,
    );
  };

  const handlePDFExport = () => {
    const doc = new jsPDF("l", "pt");
    doc.text(tableHeader || "Traceability Report", 40, 40);
    autoTable(doc, {
      startY: 60,
      head: [exportHeaders],
      body: exportRows.map((row) => visibleColumns.map((col) => row[col.id])),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [25, 118, 210] },
    });
    doc.save(`${tableHeader || "traceability"}.pdf`);
  };

  return (
    <Paper sx={{ mt: 2 }}>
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
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          InputProps={{ startAdornment: <Search sx={{ mr: 1 }} /> }}
          sx={{ width: 220 }}
        />
        <IconButton onClick={handleCSVExport}>
          <Download />
        </IconButton>
        <IconButton onClick={handlePDFExport}>
          <PictureAsPdf />
        </IconButton>
        <IconButton onClick={(e) => setAnchorCols(e.currentTarget)}>
          <ViewColumn />
        </IconButton>
        <IconButton onClick={(e) => setAnchorColsFilterRef(e.currentTarget)}>
          <FilterList />
        </IconButton>
      </Box>

      <TableContainer>
        <Table size="small">
          <TableHead>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => (
                  <TableCell
                    key={header.id}
                    sx={{ bgcolor: "#1976d2", color: "#fff" }}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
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
              <TableRow
                key={row.id}
                className={
                  customBg
                    ? getCustomColor({
                        igqaStatus: row.original.igqaStatus,
                        consumptionStatus: row.original.consumptionStatus,
                      })
                    : ""
                }
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {cell.column.columnDef.meta?.isLink ? (
                      <Box
                        sx={{ color: "#64b5f6", cursor: "pointer" }}
                        onClick={() =>
                          onCellLinkClick?.({
                            id: cell.column.id,
                            row: row.original,
                          })
                        }
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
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

      {enablePagination && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
            mt: 2,
            px: 1.5,
            py: 0.5,
            borderTop: "1px solid #ddd",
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
          {table.getAllLeafColumns().map((col) => {
            const selectedValue =
              columnFilters.find((f) => f.id === col.id)?.value || "All";
            const uniqueValues = [
              ...new Set(data.map((r) => r[col.id])),
            ].filter((v) => v !== null && v !== undefined);
            return (
              <Box key={col.id} sx={{ mt: 1 }}>
                <Typography variant="caption">
                  {col.columnDef.header}
                </Typography>
                <Select
                  fullWidth
                  size="small"
                  value={selectedValue}
                  onChange={(e) => {
                    const selected = e.target.value;
                    setColumnFilters((prev) =>
                      [
                        ...prev.filter((f) => f.id !== col.id),
                        selected !== "All" && { id: col.id, value: selected },
                      ].filter(Boolean),
                    );
                  }}
                >
                  <MenuItem value="All">All</MenuItem>
                  {uniqueValues.map((v) => {
                    const strVal = String(v);
                    return (
                      <MenuItem key={strVal} value={strVal}>
                        {strVal}
                      </MenuItem>
                    );
                  })}
                </Select>
              </Box>
            );
          })}
        </Box>
      </Popover>
    </Paper>
  );
}
