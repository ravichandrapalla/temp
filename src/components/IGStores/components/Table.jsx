import {
  Card,
  FormControl,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  useMediaQuery,
} from "@mui/material";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { info } from "autoprefixer";
import clsx from "clsx";
import {
  ArrowLeft,
  ArrowLeftCircle,
  ArrowRightCircle,
  Loader2,
} from "lucide-react";
import React, { useEffect, useState } from "react";

export const IgStoresTable = ({ apiData, loading }) => {
  const isHd = useMediaQuery("(max-width:1337px)");
  const isFHd = useMediaQuery("(max-width:1920px)");

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 15 });
  const columnHelper = createColumnHelper();

  const [globalFilter, setGlobalFilter] = useState("");

  // const [state, setState] = useState(apiData);
  const [tableData, setTableData] = useState(() => {
    const [columns, ...data] = [...apiData];
    const formattedData = data.map((arr) => ({
      Parameter: arr[0],
      Value: arr[1],
    }));
    const columnsFormatted = [
      columnHelper.accessor("Parameter", {
        header: "Parameter",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("Value", {
        header: "Value",
        cell: (info) => info.getValue(),
      }),
    ];

    return { columns: columnsFormatted, data: formattedData };
  });
  useEffect(() => {
    const [columns, ...data] = [...apiData];
    const formattedData = data.map((arr) => ({
      Parameter: arr[0],
      Value: arr[1],
    }));
    const columnsFormatted = [
      columnHelper.accessor("Parameter", {
        header: "Parameter",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("Value", {
        header: "Value",
        cell: (info) => info.getValue(),
      }),
    ];
    setTableData({ columns: columnsFormatted, data: formattedData });
  }, [apiData]);
  // console.log("columns, data", columns, data);
  // useEffect(() => {
  //   const [columns, ...data] = [...apiData];
  //   const newData = {
  //     columns: [...data.map((c) => ({ header: c[0], accessorKey: c[0] }))],
  //     data: [...data.map((r) => ({ [r[0]]: r[1] }))],
  //   };
  //   setTableData(newData);
  //   console.log("nee data --> ", columns, data);
  // }, [apiData]);

  // console.log("col is ", columns, "data is ", data);

  // if (!data || data.length === 0) {
  //   return <p>No data available.</p>;
  // }

  // if (!columns || columns.length === 0) {
  //   return <p>No columns defined.</p>;
  // }
  // const double = [...tableData.data, ...tableData.data];

  const table = useReactTable({
    data: tableData.data,
    columns: tableData.columns,
    state: {
      globalFilter,
      pagination,
    },
    onPaginationChange: setPagination,
    // onStateChange: (newState) => {
    //   setCurrPageSize(newState.pagination?.pageSize ?? 15);
    // },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: false,
  });

  const rowHeight = 3;
  const headerHeight = 3;

  const visibleRows = table.getRowModel().rows;
  const fillerCount = Math.max(0, pagination.pageSize - visibleRows.length);
  const colCount = table.getAllLeafColumns().length;

  return (
    <div className="table-container shadow-[0_0_4px_2px_black] h-[98%]  p-2 rounded w-[90%] mt-2 bg-gray-300">
      {loading ? (
        <Loader2 className="animate-spin" />
      ) : (
        <TableContainer
          component={Paper}
          sx={{
            height: "100%",
            overflow: "hidden",
            position: "relative",
            // backgroundColor: "#367f5780",
          }}
        >
          <div
            style={{
              position: "sticky", // Stick to the top
              top: 0,
              zIndex: 10, // Ensure it's above the scrollable content
              backgroundColor: "white",
              height: "10%",
            }}
          >
            <Card
              className="w-full h-full  flex justify-between items-center p-2 "
              sx={{ padding: "0" }}
            >
              <h2 className="tracking-wider text-2xl font-semibold p-2">
                Inward Goods Stores
              </h2>
              <div className="flex justify-end p-2 ">
                <TextField
                  label="Search"
                  variant="outlined"
                  value={globalFilter}
                  onChange={(e) => setGlobalFilter(e.target.value)}
                  size="small"
                  sx={{
                    width: "100%",
                    "& .MuiInputBase-root": {
                      height: 40,
                    },
                  }}
                />
              </div>
            </Card>
          </div>

          {/* Table Body */}
          <div style={{ overflowY: "scroll" }} className="h-[82%]">
            <Table
              sx={{
                width: "100%",
                tableLayout: "fixed",
                // minHeight: "100%",
                overflow: "hidden",
              }}
            >
              <TableHead sx={{ width: "100%" }}>
                {table.getHeaderGroups().map((h) => (
                  <TableRow key={h.id}>
                    {h.headers.map((o) => (
                      <TableCell
                        sx={{
                          color: "white",
                          fontSize: isHd ? "1.25rem" : "1.5rem",
                          padding: "0.6rem",
                          fontWeight: "1rem",
                          backgroundColor: "#367f5780",
                        }}
                        key={o.id}
                        onClick={o.column.getToggleSortingHandler()}
                        className="cursor-pointer  border-r-[1px] text-left tracking-wider whitespace-nowrap"
                      >
                        {flexRender(o.column.columnDef.header, o.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableHead>
              <TableBody
                sx={{
                  maxHeight: "80%",
                  // height: "50%",
                  width: "100%",
                  overflow: "hidden",
                }}
              >
                {table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    sx={{
                      overflow: "hidden",
                      width: "100%",
                    }}
                  >
                    {row.getVisibleCells().map((c) => (
                      <TableCell
                        key={c.id}
                        sx={{
                          padding: isHd ? "5px" : "8px",
                          color: "black",
                          fontSize: isHd ? "0.8rem" : "1rem",
                        }}
                        className="border-r-[1px] whitespace-nowrap"
                      >
                        {flexRender(c.column.columnDef.cell, c.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
                {/* {visibleRows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((c) => (
                      <TableCell
                        key={c.id}
                        sx={{
                          padding: isHd ? "5px" : "8px",
                          color: "black",
                          fontSize: isHd ? "0.8rem" : "1.2rem",
                        }}
                        className="border-r-[1px] whitespace-nowrap"
                      >
                        {flexRender(c.column.columnDef.cell, c.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
                {Array.from({ length: fillerCount }).map((_, i) => (
                  <TableRow key={`filler-${i}`}>
                    {Array.from({ length: colCount }).map((_, j) => (
                      <tableData key={`filler-${i}-${j}`}>
                        <span className="invisible">&nbsp;</span>
                      </tableData>
                    ))}
                  </TableRow>
                ))} */}
              </TableBody>
            </Table>
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 0,
              zIndex: 10,
              backgroundColor: "white",
              width: "100%",
            }}
            className="h-[8%] flex justify-between items-center"
          >
            <div className="flex w-full h-full justify-between items-center p-2  overflow-hidden">
              <div className="flex items-center space-x-2">
                <p>Rows per page</p>
                <FormControl
                  variant="outlined"
                  sx={{
                    "& .MuiInputBase-root": {
                      padding: "1rem",
                      height: 20,
                    },
                  }}
                >
                  <Select
                    value={table.getState().pagination.pageSize}
                    onChange={(e) => {
                      table.setPageSize(Number(e.target.value));
                    }}
                  >
                    <MenuItem value={10}>10</MenuItem>
                    <MenuItem value={15}>15</MenuItem>
                    <MenuItem value={25}>25</MenuItem>
                    <MenuItem value={50}>50</MenuItem>
                    <MenuItem value={100}>100</MenuItem>
                  </Select>
                </FormControl>
                <span>
                  Page{" "}
                  <strong>
                    {table.getState().pagination.pageIndex + 1} of{" "}
                    {table.getPageCount()}
                  </strong>
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  className="p-0 m-0 rounded-full disabled:opacity-50"
                >
                  <ArrowLeftCircle size={20} />
                </button>
                <button
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  className="p-0 m-0 rounded-full disabled:opacity-50"
                >
                  <ArrowRightCircle size={20} />
                </button>
              </div>
            </div>
          </div>
        </TableContainer>
      )}
    </div>
  );
};
