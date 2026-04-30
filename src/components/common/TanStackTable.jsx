import React, { useEffect, useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Box,
  TextField,
  Checkbox,
  IconButton,
  Popover,
  FormGroup,
  FormControlLabel,
  Tooltip,
  MenuItem,
  Select,
} from "@mui/material";
import {
  ChevronDown,
  ChevronsUpDown,
  ChevronUp,
  Search,
  ChevronsLeft,
  ChevronsRight,
  Columns3,
  ListFilter,
  DownloadIcon,
  FileSpreadsheet,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { PictureAsPdf, ViewColumn } from "@mui/icons-material";

const CustomTanStackReactTable = ({
  dateAndTime = "",
  title,
  columns,
  rows = [],

  /* UI CONFIG */
  tableHeight = "50vh",
  tableWidth = "100%",
  headerBgColor = "#f5f5f5",
  headerTextColor = "#1f2937",
  rowHoverBgColor = "#f9fafb",

  /* FEATURES */
  enableSearch = false,
  enableSorting = false,
  searchDelay = 500,
  enableSearchFilter = false,
  enableDownload = false,
  enableExcelDownload = false,
  enablePagination = false,
  pageSizeOptions = [5, 10, 15, 20],
}) => {
  /* ---------------- SEARCH STATE ---------------- */
  const [globalFilter, setGlobalFilter] = useState("");
  const [debouncedFilter, setDebouncedFilter] = useState("");

  useEffect(() => {
    if (!enableSearch) return;
    const timer = setTimeout(
      () => setDebouncedFilter(globalFilter),
      searchDelay,
    );
    return () => clearTimeout(timer);
  }, [globalFilter, searchDelay, enableSearch]);

  /* ---------------- SORTING ---------------- */
  const [sorting, setSorting] = useState([]);

  /* ---------------- COLUMN VISIBILITY ---------------- */
  const [columnVisibility, setColumnVisibility] = useState({});

  /* ---------------- POPOVER STATES ---------------- */
  const [columnPopoverAnchor, setColumnPopoverAnchor] = useState(null);
  const [filterPopoverAnchor, setFilterPopoverAnchor] = useState(null);

  const handleColumnPopoverOpen = (e) =>
    setColumnPopoverAnchor(e.currentTarget);
  const handleColumnPopoverClose = () => setColumnPopoverAnchor(null);
  const isColumnPopoverOpen = Boolean(columnPopoverAnchor);

  const handleFilterPopoverOpen = (e) =>
    setFilterPopoverAnchor(e.currentTarget);
  const handleFilterPopoverClose = () => setFilterPopoverAnchor(null);
  const isFilterPopoverOpen = Boolean(filterPopoverAnchor);

  const [searchableColumns, setSearchableColumns] = useState(
    columns.map((c) => c.accessorKey),
  );

  /* ---------------- CUSTOM GLOBAL FILTER ---------------- */
  const customGlobalFilter = (row, _columnId, filterValue) => {
    if (!filterValue) return true;
    return searchableColumns.some((colId) => {
      const value = row.getValue(colId);
      return String(value ?? "")
        .toLowerCase()
        .includes(filterValue.toLowerCase());
    });
  };

  /* ---------------- PAGINATION STATE ---------------- */
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: pageSizeOptions[0],
  });

  /* ---------------- TABLE INSTANCE ---------------- */
  const table = useReactTable({
    data: rows,
    columns,
    state: {
      globalFilter: enableSearch ? debouncedFilter : "",
      sorting: enableSorting ? sorting : [],
      columnVisibility,
      pagination: enablePagination ? pagination : undefined,
    },
    globalFilterFn: customGlobalFilter,
    onGlobalFilterChange: enableSearch ? setGlobalFilter : undefined,
    onSortingChange: enableSorting ? setSorting : undefined,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination, // important for working pagination
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: enableSearch ? getFilteredRowModel() : undefined,
    getSortedRowModel: enableSorting ? getSortedRowModel() : undefined,
    getPaginationRowModel: enablePagination
      ? getPaginationRowModel()
      : undefined,
  });

  /* ---------------- DOWNLOAD PDF ---------------- */
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const tableColumn = columns.map((c) => c.header);
    const tableRows = rows.map((row) =>
      columns.map((col) => row[col.accessorKey] ?? ""),
    );
    const drawHeader = () => {
      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);
      // doc.setTextColor(128);
      doc.text(dateAndTime, 130, 15);
    };

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
      willDrawPage: drawHeader,
      styles: {
        lineColor: [0, 0, 0],
        lineWidth: 0.2,
      },
    });
    doc.text(title, 14, 15);
    doc.save(`${title.replace(/\s+/g, "_")}.pdf`);
  };

  /* ---------------- DOWNLOAD EXCEL ---------------- */
  const handleDownloadExcel = () => {
    // Prepare headers
    const headers = columns.map((c) => c.header);

    // Prepare data rows
    const dataRows = rows.map((row) =>
      columns.map((col) => row[col.accessorKey] ?? ""),
    );

    // Create worksheet
    const ws = XLSX.utils.aoa_to_sheet([headers, ...dataRows]);

    // Set column widths (optional)
    const colWidths = headers.map(() => ({ wch: 20 }));
    ws["!cols"] = colWidths;

    // Create workbook with the title as sheet name
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, title.substring(0, 31)); // Excel sheet name max length is 31 chars

    // Save file with title as filename
    XLSX.writeFile(wb, `${title.replace(/\s+/g, "_")}.xlsx`);
  };

  /* ---------------- PAGE SIZE CHANGE ---------------- */
  const handlePageSizeChange = (e) => {
    const size = Number(e.target.value);
    setPagination({ pageIndex: 0, pageSize: size });
  };

  const rowsToDisplay = enablePagination
    ? table.getPaginationRowModel().rows
    : table.getRowModel().rows;

  return (
    <Paper elevation={3} sx={{ width: tableWidth }}>
      {/* ---------------- HEADER ---------------- */}
      <Box
        sx={{
          p: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {enableSearch && (
            <TextField
              size="small"
              placeholder="Search Records..."
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              InputProps={{
                startAdornment: <Search size={16} className="mr-2" />,
              }}
              sx={{ width: 250 }}
            />
          )}
          <Tooltip title="Filter Column">
            <IconButton size="small" onClick={handleColumnPopoverOpen}>
              <ViewColumn size={18} />
            </IconButton>
          </Tooltip>
          {enableSearchFilter && (
            <Tooltip title="Search Filter">
              <IconButton size="small" onClick={handleFilterPopoverOpen}>
                <ListFilter size={18} />
              </IconButton>
            </Tooltip>
          )}
          {enableDownload && (
            <Tooltip title="Download PDF">
              <IconButton size="small" onClick={handleDownloadPDF}>
                <PictureAsPdf style={{ width: "22px" }} />
              </IconButton>
            </Tooltip>
          )}
          {enableExcelDownload && (
            <Tooltip title="Download CSV">
              <IconButton size="small" onClick={handleDownloadExcel}>
                <FileSpreadsheet size={20} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      {/* ---------------- TABLE ---------------- */}
      <TableContainer sx={{ maxHeight: tableHeight }}>
        <Table stickyHeader>
          <TableHead>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => {
                  // Check if column has icon or sorting
                  const hasIcon = header.column.columnDef.icon;
                  const hasSorting =
                    enableSorting && header.column.getCanSort();

                  return (
                    <TableCell
                      key={header.id}
                      onClick={
                        enableSorting && header.column.getCanSort()
                          ? header.column.getToggleSortingHandler()
                          : undefined
                      }
                      sx={{
                        fontWeight: 600,
                        backgroundColor: headerBgColor,
                        color: headerTextColor,
                        borderRight:
                          columns.indexOf(header.column) === columns.length - 1
                            ? "none"
                            : "1px solid #ddd",
                        cursor: header.column.getCanSort()
                          ? "pointer"
                          : "default",
                        textAlign: !hasIcon && !hasSorting ? "center" : "left",
                        paddingY: "10px",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          gap: 1,
                          alignItems: "center",
                          justifyContent:
                            !hasIcon && !hasSorting ? "center" : "flex-start",
                        }}
                      >
                        {header.column.columnDef.icon}
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        {hasSorting && (
                          <>
                            {header.column.getIsSorted() === "asc" && (
                              <ChevronUp size={12} />
                            )}
                            {header.column.getIsSorted() === "desc" && (
                              <ChevronDown size={12} />
                            )}
                            {!header.column.getIsSorted() && (
                              <ChevronsUpDown size={12} opacity={0.5} />
                            )}
                          </>
                        )}
                      </Box>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableHead>

          <TableBody>
            {rowsToDisplay.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} align="center">
                  No records available
                </TableCell>
              </TableRow>
            ) : (
              rowsToDisplay.map((row) => (
                <TableRow
                  key={row.id}
                  sx={{ "&:hover": { backgroundColor: rowHoverBgColor } }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      align="center"
                      sx={{
                        paddingY: "5px",
                        borderRight:
                          columns.indexOf(cell.column) === columns.length - 1
                            ? "none"
                            : "1px solid #ddd",
                      }}
                    >
                      {flexRender(
                        cell.column.columnDef.cell ??
                          cell.column.columnDef.accessorKey,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ---------------- PAGINATION CONTROLS ---------------- */}
      {enablePagination && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            p: 1,
          }}
        >
          {/* Left: Page Size Selector */}
          <Box>
            <Typography variant="body2" component="span" sx={{ mr: 1 }}>
              Rows per page:
            </Typography>
            <Select
              size="small"
              value={pagination.pageSize}
              onChange={handlePageSizeChange}
              sx={{ width: 80 }}
            >
              {pageSizeOptions.map((size) => (
                <MenuItem key={size} value={size}>
                  {size}
                </MenuItem>
              ))}
            </Select>
          </Box>

          {/* Right: Navigation */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {/* <IconButton
              size="small"
              onClick={() => table.setPageIndex(0)}
              disabled={pagination.pageIndex === 0}
            >
              {"<<"}
            </IconButton> */}
            <IconButton
              size="small"
              onClick={() => table.previousPage()}
              disabled={pagination.pageIndex === 0}
            >
              <ChevronsLeft size={16} />
            </IconButton>

            <Typography variant="body2">
              {pagination.pageIndex + 1} of {table.getPageCount()}
            </Typography>

            <IconButton
              size="small"
              onClick={() => table.nextPage()}
              disabled={pagination.pageIndex >= table.getPageCount() - 1}
            >
              <ChevronsRight size={16} />
            </IconButton>
            {/* <IconButton
              size="small"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={pagination.pageIndex >= table.getPageCount() - 1}
            >
              {">>"}
            </IconButton> */}
          </Box>
        </Box>
      )}

      {/* ---------------- FILTER POPOVER ---------------- */}
      <Popover
        open={isFilterPopoverOpen}
        anchorEl={filterPopoverAnchor}
        onClose={handleFilterPopoverClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Box sx={{ p: 2, minWidth: 220 }}>
          <div className="text-center mb-2 pb-2 text-sm font-medium border-b border-gray-100">
            Search By Columns
          </div>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
            <Typography
              variant="body2"
              sx={{ cursor: "pointer", color: "primary.main" }}
              onClick={() =>
                setSearchableColumns(columns.map((c) => c.accessorKey))
              }
            >
              Select All
            </Typography>
            <Typography
              variant="body2"
              sx={{ cursor: "pointer", color: "primary.main" }}
              onClick={() => setSearchableColumns([])}
            >
              Remove All
            </Typography>
          </Box>
          <FormGroup>
            {columns.map((col) => (
              <FormControlLabel
                key={col.accessorKey}
                control={
                  <Checkbox
                    size="small"
                    checked={searchableColumns.includes(col.accessorKey)}
                    onChange={(e) =>
                      setSearchableColumns((prev) =>
                        e.target.checked
                          ? [...prev, col.accessorKey]
                          : prev.filter((c) => c !== col.accessorKey),
                      )
                    }
                  />
                }
                label={
                  <Typography sx={{ fontSize: "0.8rem" }}>
                    {col.header}
                  </Typography>
                }
              />
            ))}
          </FormGroup>
        </Box>
      </Popover>

      {/* ---------------- COLUMN VISIBILITY POPOVER ---------------- */}
      <Popover
        open={isColumnPopoverOpen}
        anchorEl={columnPopoverAnchor}
        onClose={handleColumnPopoverClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Box sx={{ p: 2, minWidth: 200 }}>
          <div className="text-center mb-2 pb-2 text-sm font-medium border-b border-gray-100">
            Filter Column
          </div>
          <FormGroup>
            {columns.map((col) => (
              <FormControlLabel
                key={col.accessorKey}
                control={
                  <Checkbox
                    size="small"
                    checked={table.getColumn(col.accessorKey)?.getIsVisible()}
                    onChange={() =>
                      table.getColumn(col.accessorKey)?.toggleVisibility()
                    }
                  />
                }
                label={
                  <Typography sx={{ fontSize: "0.8rem" }}>
                    {col.header}
                  </Typography>
                }
              />
            ))}
          </FormGroup>
        </Box>
      </Popover>
    </Paper>
  );
};

export default CustomTanStackReactTable;
