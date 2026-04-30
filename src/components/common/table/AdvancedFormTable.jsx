// components/table/AdvancedFormTable.jsx
import React, { useMemo, useState } from "react";
import {
  Box,
  Paper,
  Table as MuiTable,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import { useFieldArray, useFormContext } from "react-hook-form";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

import TableToolbar from "./TableToolbar";
import ColumnVisibilityDialog from "./ColumnVisibilityDialog";
import PaginationFooter from "./PaginationFooter";
import EditableCell from "./EditableCell";

/**
 * Column config shape example:
 * {
 *   id: "qty",
 *   header: "Qty",
 *   accessorKey: "qty",
 *   editable: true,
 *   cellType: "text" | "number" | "select" | "checkbox" | "custom",
 *   type: "number",              // for text fields
 *   options: [{label, value}],   // for select
 *   width: 120,
 *   minWidth: 80,
 *   renderCell: (ctx) => <CustomCell {...ctx} />, // for custom
 * }
 */

const AdvancedFormTable = ({
  name, // RHF fieldArray name e.g. "items"
  columnsConfig = [],
  enableHeader = true,
  enableSearch = true,
  enableSorting = true,
  enableColumnFilter = true,
  enablePdfDownload = true,
  enableExcelDownload = true,
  enablePagination = true,
  highlightErrors = true,
  tableHeight = "20rem",
  dense = false,
  className = "",
}) => {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext();

  const { fields } = useFieldArray({ control, name });

  const [globalFilter, setGlobalFilter] = useState("");
  const [columnVisibility, setColumnVisibility] = useState({});
  const [columnFilterOpen, setColumnFilterOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const data = useMemo(() => fields || [], [fields]);

  const columns = useMemo(
    () =>
      columnsConfig.map((col) => ({
        id: col.id,
        accessorKey: col.accessorKey,
        header: col.header,
        enableSorting: col.enableSorting ?? enableSorting,
        size: col.width,
        minSize: col.minWidth,
        cell: (cellCtx) => {
          const rowIndex = cellCtx.row.index;
          const row = cellCtx.row.original;
          const fieldPath = `${name}.${rowIndex}.${col.accessorKey}`;
          const value = row[col.accessorKey];
          const error = errors?.[name]?.[rowIndex]?.[col.accessorKey]?.message;

          // custom override if provided
          if (
            col.cellType === "custom" &&
            typeof col.renderCell === "function"
          ) {
            return col.renderCell({
              row,
              rowIndex,
              fieldPath,
              value,
              error,
              columnConfig: col,
            });
          }

          return (
            <EditableCell
              columnConfig={col}
              rowIndex={rowIndex}
              fieldPath={fieldPath}
              value={value}
              error={error}
              register={register}
              dense={dense}
            />
          );
        },
      })),
    [columnsConfig, data, errors, register, name, enableSorting, dense]
  );

  const table = useReactTable({
    data,
    columns,
    state: {
      globalFilter,
      columnVisibility,
      pagination,
    },
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: enableSorting ? getSortedRowModel() : undefined,
    getPaginationRowModel: enablePagination
      ? getPaginationRowModel()
      : undefined,
  });

  const rowHasError = (index) => highlightErrors && errors?.[name]?.[index];

  const handlePdfDownload = () => {
    const doc = new jsPDF();
    const visibleColumns = table
      .getAllLeafColumns()
      .filter((col) => col.getIsVisible());

    const head = [visibleColumns.map((c) => c.columnDef.header ?? c.id)];

    const body = table
      .getRowModel()
      .rows.map((row) => visibleColumns.map((c) => row.getValue(c.id)));

    autoTable(doc, {
      head,
      body,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [54, 127, 87] },
      margin: { top: 20 },
    });

    doc.save("table-data.pdf");
  };

  const handleExcelDownload = () => {
    const visibleColumns = table
      .getAllLeafColumns()
      .filter((col) => col.getIsVisible());

    const excelData = table.getRowModel().rows.map((row) => {
      const obj = {};
      visibleColumns.forEach((col) => {
        obj[col.columnDef.header || col.id] = row.getValue(col.id);
      });
      return obj;
    });

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], {
      type: "application/octet-stream",
    });

    saveAs(blob, "table-data.xlsx");
  };

  return (
    <Box
      className={className}
      sx={{
        display: "flex",
        flexDirection: "column",
        borderRadius: 2,
        overflow: "hidden",
        border: "1px solid #e5e7eb",
        boxShadow: "0 0 6px rgba(0,0,0,0.08)",
        backgroundColor: "white",
      }}
    >
      {/* Top toolbar (search, filters, export) */}
      <TableToolbar
        enableHeader={enableHeader}
        enableSearch={enableSearch}
        enableColumnFilter={enableColumnFilter}
        enablePdfDownload={enablePdfDownload}
        enableExcelDownload={enableExcelDownload}
        showSearch={showSearch}
        setShowSearch={setShowSearch}
        onOpenColumnFilter={() => setColumnFilterOpen(true)}
        onPdfDownload={handlePdfDownload}
        onExcelDownload={handleExcelDownload}
        globalFilter={globalFilter}
        setGlobalFilter={setGlobalFilter}
      />

      {/* Column visibility modal */}
      <ColumnVisibilityDialog
        open={columnFilterOpen}
        onClose={() => setColumnFilterOpen(false)}
        allColumns={table.getAllLeafColumns()}
      />

      {/* Table container with sticky header and scrollable body */}
      <TableContainer
        component={Paper}
        sx={{
          height: tableHeight,
          overflowX: "auto",
          overflowY: "auto",
          borderRadius: 0,
        }}
      >
        <MuiTable stickyHeader size={dense ? "small" : "medium"}>
          <TableHead>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => (
                  <TableCell
                    key={header.id}
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.9rem",
                      backgroundColor: "#367f5780",
                      color: "white",
                      whiteSpace: "nowrap",
                      minWidth: header.column.columnDef.minSize || 100,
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
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  sx={{
                    backgroundColor: rowHasError(row.index)
                      ? "#ffebee"
                      : "transparent",
                  }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length}>
                  <Box sx={{ textAlign: "center", py: 2 }}>No data found</Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </MuiTable>
      </TableContainer>

      {/* Pagination footer */}
      <PaginationFooter table={table} enablePagination={enablePagination} />
    </Box>
  );
};

export default AdvancedFormTable;
