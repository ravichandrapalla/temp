import React, { useMemo, useState } from "react";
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
  Chip,
  Checkbox,
  Popover,
  MenuItem,
  Select,
  Typography,
  Divider,
  Link,
} from "@mui/material";
import { Search, ViewColumn, FilterAlt, Close } from "@mui/icons-material";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  flexRender,
} from "@tanstack/react-table";

/* ───────────────────────────────────────────── */

export default function OperationHistoryTable({
  tableHeader,
  rows = [],
  onOperatorClick,
  onOSDClick,
}) {
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnVisibility, setColumnVisibility] = useState({});
  const [columnFilters, setColumnFilters] = useState([]);

  const [anchorCols, setAnchorCols] = useState(null);
  const [anchorFilters, setAnchorFilters] = useState(null);

  /* ───────────── Columns definition ───────────── */

  const columns = useMemo(
    () => [
      { accessorKey: "uniqueItemId", header: "PARTNO" },
      { accessorKey: "operationName", header: "OPERATION NAME" },
      { accessorKey: "logTime", header: "DATETIME" },
      {
        accessorKey: "operatorId",
        header: "OPERATORID",
        cell: ({ row }) => (
          <Link
            underline="hover"
            sx={{ cursor: "pointer" }}
            onClick={() => onOperatorClick?.(row.original)}
          >
            {row.original.operatorId}
          </Link>
        ),
      },
      {
        accessorKey: "osd",
        header: "OSD",
        cell: ({ row }) => {
          const {
            hyperLinkConfig,
            hyperLinkPcb,
            hyperLinkSmf,
            hyperLinkMcId,
            showDetails,
            reworkObs,
            reworkRct,
          } = row.original;
          const isActiveLink =
            hyperLinkConfig || hyperLinkPcb || hyperLinkSmf || hyperLinkMcId;
          const getFormattedOsd = (osdString) => {
            console.log("osd string -->", osdString);
            if (hyperLinkPcb) {
              const formattedData = osdString.split(" ").map((str) => {
                const [key, value] = str.split(":");
                // console.log(key, value);
                if (!["UADM", "INTERFACE", "TG", "BG"].includes(key)) {
                  return;
                }
                return (
                  <div className="flex flex-col">
                    <div>
                      <span>{key}:</span>
                      <Link
                        underline="hover"
                        sx={{
                          cursor: "pointer",
                          paddingLeft: "0.2rem",
                          paddingRight: "0.2rem",
                        }}
                        onClick={() => onOSDClick?.(row.original, value, key)}
                      >
                        {value}
                      </Link>
                    </div>
                  </div>
                );
              });
              return formattedData;
            } else if (hyperLinkConfig) {
              return (
                <Link
                  underline="hover"
                  sx={{ cursor: "pointer" }}
                  onClick={() => onOSDClick?.(row.original, "", "CONFIG")}
                >
                  {row.original.osd}
                </Link>
              );
            } else if (hyperLinkSmf) {
              const rawOsd = row.original.osd;
              if (rawOsd.includes("SMF")) {
                // const [key, value] = rawOsd.split("SMF:");
                const splittedArray = rawOsd.split(":");
                const formattedValue = splittedArray[4]?.trim();
                const formattedKey = splittedArray.slice(0, 4).join("");

                return (
                  <>
                    <span>{formattedKey}:</span>
                    <Link
                      underline="hover"
                      sx={{
                        cursor: "pointer",
                        paddingLeft: "0.2rem",
                        paddingRight: "0.2rem",
                      }}
                      onClick={() =>
                        onOSDClick?.(row.original, formattedValue, "SMFIG")
                      }
                    >
                      {formattedValue}
                    </Link>
                  </>
                );
              }
              return (
                <Link
                  underline="hover"
                  sx={{ cursor: "pointer" }}
                  onClick={() => onOSDClick?.(row.original, "", "SMFIG")}
                >
                  {row.original.osd}
                </Link>
              );
            } else if (hyperLinkMcId) {
              // const targetObject = JSON.parse(row.original.osd);
              // const formattedValue = targetObject?.mcid?.[0]?.mcid.trim();
              // const formattedKey =
              return (
                <>
                  <span>{`MCID: ${row.original.osd}`}</span>
                  {/* <Link
                    underline="hover"
                    sx={{
                      cursor: "pointer",
                      paddingLeft: "0.2rem",
                      paddingRight: "0.2rem",
                    }}
                    onClick={() =>
                      // onOSDClick?.(row.original, formattedValue, "MCID")
                      onOSDClick?.(row.original, "", "MCID")
                    }
                  >
                    {row.original.osd}
                  </Link> */}
                </>
              );
            } else if (showDetails) {
              return (
                <Link
                  underline="hover"
                  sx={{
                    cursor: "pointer",
                    paddingLeft: "",
                    paddingRight: "0.2rem",
                  }}
                  onClick={() => onOSDClick?.(row.original, "", "REWORK")}
                >
                  Show Details
                </Link>
              );
            } else if (osdString && osdString.includes("voltages")) {
              const parsedObj = JSON.parse(osdString);
              const voltagesObj = parsedObj["voltages"]?.[0];
              return (
                <div className="flex flex-col">
                  {Object.entries(voltagesObj).map(([key, value]) => (
                    <div>{`${key}:${value}`}</div>
                  ))}
                </div>
              );
            }
            return osdString || "NA";
            // return osdString;
          };
          // return isActiveLink ? (
          //   getFormattedOsd(row.original.osd)
          // ) : row.original.osd ? (
          //   <p>{row.original.osd}</p>
          // ) : (
          //   "NA"
          // );
          return getFormattedOsd(row.original.osd);
        },
      },
      {
        accessorKey: "status",
        header: "STATUS",
        cell: ({ row }) =>
          row.original.status ? (
            // <Link
            //   underline="hover"
            //   sx={{ cursor: "pointer" }}
            //   onClick={() => onOSDClick?.(row.original)}
            // >
            //   {row.original.osd}
            // </Link>
            <p>
              {" "}
              {row.original.status === "P"
                ? "Pass"
                : row.original.status === "F"
                ? "Fail"
                : row.original.status === "C"
                ? "Completed"
                : "NA"}
            </p>
          ) : (
            "-"
          ),
      },
      { accessorKey: "remarks", header: "REMARKS" },
    ],
    [onOperatorClick, onOSDClick]
  );

  /* ───────────── Table instance ───────────── */

  const table = useReactTable({
    data: rows,
    columns,
    state: {
      globalFilter,
      columnVisibility,
      columnFilters,
    },
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  if (!rows.length) return null;

  /* ───────────────────────────────────────────── */

  return (
    <Paper sx={{ mt: 3 }}>
      {/* ───────── Header Toolbar ───────── */}

      <Box
        sx={{
          p: 1.5,
          display: "flex",
          alignItems: "center",

          gap: 1,
        }}
      >
        <p className="ml-3 text-2xl font-bold">{tableHeader}</p>
        <Box sx={{ flexGrow: 1 }} />
        <Box sx={{ display: "flex", alignItems: "center", columnGap: 2 }}>
          <Search fontSize="small" />
          <TextField
            size="small"
            placeholder="Search..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            sx={{ width: 260 }}
          />

          <IconButton onClick={(e) => setAnchorCols(e.currentTarget)}>
            <ViewColumn
              sx={{
                color: "#226b43f5",

                ":hover": {
                  boxShadow: "0px 0px 8px 8px #226b43f5",
                  borderRadius: "100%",
                },
              }}
            />
          </IconButton>

          <IconButton onClick={(e) => setAnchorFilters(e.currentTarget)}>
            <FilterAlt
              sx={{
                color: "#226b43f5",
                ":hover": {
                  boxShadow: "0px 0px 8px 8px #226b43f5",
                  borderRadius: "100%",
                },
              }}
            />
          </IconButton>
        </Box>
      </Box>

      {/* ───────── Active filter chips ───────── */}
      <Box sx={{ px: 2, pb: 1, display: "flex", gap: 1, flexWrap: "wrap" }}>
        {columnFilters.map((f) => (
          <Chip
            key={f.id}
            label={`${f.id}: ${f.value}`}
            onDelete={() =>
              setColumnFilters((prev) => prev.filter((x) => x.id !== f.id))
            }
            size="small"
          />
        ))}
      </Box>

      <Divider />

      {/* ───────── Table ───────── */}
      <TableContainer>
        <Table size="small">
          <TableHead>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => (
                  <TableCell
                    key={header.id}
                    sx={{
                      bgcolor: "#1565c0",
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
            {table.getRowModel().rows.map((row) => (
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
                    {flexRender(
                      cell.column.columnDef.cell ??
                        cell.column.columnDef.accessorKey,
                      cell.getContext()
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ───────── Column visibility popover ───────── */}
      <Popover
        open={Boolean(anchorCols)}
        anchorEl={anchorCols}
        onClose={() => setAnchorCols(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="subtitle2">Show Columns</Typography>
          {table.getAllLeafColumns().map((col) => {
            return (
              <Box key={col.id}>
                <Checkbox
                  checked={col.getIsVisible()}
                  onChange={col.getToggleVisibilityHandler()}
                />
                {col.columnDef.header}
              </Box>
            );
          })}
        </Box>
      </Popover>

      {/* ───────── Filters popover ───────── */}
      <Popover
        open={Boolean(anchorFilters)}
        anchorEl={anchorFilters}
        onClose={() => setAnchorFilters(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Box sx={{ p: 2, width: 280 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography variant="subtitle2">Filters</Typography>
            <Typography
              variant="caption"
              sx={{ cursor: "pointer" }}
              onClick={() => setColumnFilters([])}
            >
              RESET
            </Typography>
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
                {[...new Set(rows.map((r) => r[col.id]))]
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
