import {
  Box,
  TableHead,
  TableContainer,
  TextField,
  useMediaQuery,
  Checkbox,
  Modal,
  Fade,
  Tooltip,
} from "@mui/material";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import Paper from "@mui/material/Paper"; // For styling the TableContainer
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import clsx from "clsx";
import { useEffect, useMemo, useState } from "react";
import { DownloadIcon, FilterIcon } from "lucide-react";
import SearchIcon from "@mui/icons-material/SearchRounded";

import { useSelector } from "react-redux";

const getTabs = () => {};
const configPrefix = "SMTTL1_CUBG_1_CONFIG-";

const CustomTable = ({
  tabs = [
    { label: "CONFIGURATION DETAILS", value: "RUNNING", key: 0 },
    { label: "INSUFFICIENT COMPONENT", value: "INSUFFICIENT", key: 1 },
    { label: "RESERVE COMPONENTS", value: "RESERVED", key: 2 },
  ],
  tableData,
  tableHeader,
  setCurrTableTabKey,
  configDropDownValues,
  setActiveClid,
  setConfigIdentifier,
  setConfigDropDownValues,
  resetDropdown,
  activeTabIndex,
  setActiveTabIndex,
}) => {
  const [columnVisibility, setColumnVisibility] = useState({});
  const isHd = useMediaQuery("(max-width:1337px)");
  const [configDropDownIndex, setConFigDropDownIndex] = useState(0);
  const [columnFilterOpen, setColumnFilterOpen] = useState(false);
  const [selectedClid, setSelectedClid] = useState("");

  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails,
  } = useSelector((state) => state?.productionDetails?.productionDetails);

  const data = useMemo(() => {
    return tableData;
  }, [tableData]);

  const columns = useMemo(() => tableHeader, [tableHeader]);

  const [globalFilter, setGlobalFilter] = useState("");
  const table = useReactTable({
    data,
    columns,
    state: { globalFilter, columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    // getPaginationRowModel: getPaginationRowModel(),
    // initialState: {
    //   pagination: {
    //     pageSize: 5,
    //   },
    // },
  });
  // if (tableData.data === null) return;
  const handleTabSelect = (tab) => {
    // setConfigIdentifier({ clid: null, seqId: null });
    // resetDropdown();
    // if(tab === 'Running') {

    // }
    setCurrTableTabKey(tab.value);
    setActiveTabIndex(tab.key);
  };
  const handleDataSet = (clid) => {
    // const [data, clid] = arr;

    const seqId = configDropDownValues.find((obj) => obj.clid == clid)?.data;
    // setActiveClid(clid);
    setConfigIdentifier({ clid, seqId });

    // setSeqIdName(seqId);
    // console.log("seqId ,", data, clid);
    // const seqIdArray = seqId.split("_");
    // const seqIdFormatted = Number(
    //   seqIdArray[seqIdArray.length - 1].substring(1)
    // );

    // setSeqId(seqIdFormatted ?? null);
    // setSeqId(data);
  };
  const setColumnFilterDropDownOpen = () => {
    setColumnFilterOpen((prev) => !prev);
  };
  // const downloadData = () => {
  //   const data = table.getRowModel().rows.map((row) => row.original);

  //   if (data.length === 0) {
  //     alert("No data to download.");
  //     return;
  //   }

  //   const headers = table
  //     .getAllColumns()
  //     .map((column) => column.columnDef.header);

  //   const csv = Papa.unparse({
  //     fields: headers,
  //     data,
  //   });

  //   const blob = new Blob([csv], { type: "text/csv" });
  //   const url = URL.createObjectURL(blob);

  //   const a = document.createElement("a");
  //   a.href = url;
  //   a.download = "table-data.csv"; // Filename for the downloaded file
  //   document.body.appendChild(a);
  //   a.click();
  //   document.body.removeChild(a);
  //   URL.revokeObjectURL(url); // Clean up the URL object
  // };

  const downloadExcel = () => {
    // Define the desired fields and their order
    const desiredFields = [
      "FacilityLineNo",
      "ItemNo",
      "Seqid",
      "BELPartNo",
      "Description",
      "QtyonBoard",
      "Qty",
      "Remaining",
      "Status",
      "SMFMainRefNo",
      "BatchOrLotNo",
      "DateCode",
      "OEM",
      "Supplier_DistributionName",
    ]; // Replace with your actual field names

    // Filter and reorder the tableData
    const filteredTableData = tableData.map((item) => {
      const newItem = {};
      desiredFields.forEach((field) => {
        newItem[field] = item[field]; // Copy only the desired fields
      });
      return newItem;
    });

    // Convert JSON → worksheet
    const worksheet = XLSX.utils.json_to_sheet(filteredTableData);

    // Create a workbook
    const workbook = XLSX.utils.book_new();

    // Append the worksheet to the workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

    // Write the workbook to an array buffer
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    // Create a Blob from the array buffer
    const blob = new Blob([excelBuffer], { type: "application/octet-stream" });

    // Save the Blob as an Excel file
    saveAs(blob, "table-data.xlsx");
  };

  const sensorCE = ["DET", "CS", "FS", "LS", "DLED", "PLED"].some((str) =>
    ProductionSubUnitName.includes(str)
  );
  useEffect(() => {
    if (!configDropDownValues?.length) return;

    const latest = [...configDropDownValues].sort((a, b) => b.clid - a.clid)[0];

    setSelectedClid(latest.clid);
    handleDataSet(latest.clid);
  }, [configDropDownValues]);

  return (
    <Box
      sx={{
        height: "100%",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        width: "100%",
        border: "1px solid #04ff0014",
        borderRadius: "1rem",
      }}
    >
      <header className="w-[100%] h-[3rem] p-2 flex  justify-between  bg-[#367f5780] pb-0 ">
        <div className="flex space-x-10 sm:text-sm">
          {!sensorCE && (
            <div>
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  className={clsx(
                    "shadow-[0_0_2px_2px_rgba(179,172,172,0.36)] mx-1 hover:bg-white hover:text-black p-1 rounded-none rounded-tl-lg rounded-tr-lg",
                    activeTabIndex === tab.key
                      ? "bg-[#e5e7eb] text-black"
                      : "bg-transparent text-white"
                  )}
                  onClick={() => handleTabSelect(tab)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex align-middle space-x-4 relative mr-2">
          {/* <Filter fill="white" onClick={setColumnFilterDropDownOpen} /> */}
          <div className="hover:cursor-pointer">
            <Tooltip title="Filter Columns">
              <FilterIcon onClick={setColumnFilterDropDownOpen} size={22} />
            </Tooltip>
          </div>
          {
            <Modal
              open={columnFilterOpen}
              onClose={setColumnFilterDropDownOpen}
              className="flex justify-center items-center"
            >
              <Fade in={columnFilterOpen}>
                <Box
                  sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: 400,
                    bgcolor: "background.paper",
                    border: "2px solid #000",
                    boxShadow: 24,
                    p: 4,
                    overflow: "auto",
                    borderRadius: "10px",
                  }}
                >
                  <div className="flex justify-center mb-4">
                    <h2 className="font-bold text-lg">Filter Columns</h2>
                  </div>

                  {table.getAllLeafColumns().map((column) => (
                    <div
                      key={column.id}
                      className="flex space-x-4 items-center"
                    >
                      <Checkbox
                        type="checkbox"
                        onChange={column.getToggleVisibilityHandler()}
                        checked={column.getIsVisible()}
                      />
                      <label>{column.columnDef.header}</label>
                    </div>
                  ))}
                </Box>
              </Fade>
            </Modal>
          }

          <div className="hover:cursor-pointer">
            <Tooltip title="CLick here to Download">
              <DownloadIcon onClick={downloadExcel} size={22} />
            </Tooltip>
          </div>
          {/* <Button variant="text" color="" onClick={downloadExcel}>
            <Download fill="white" />
          </Button> */}
        </div>
      </header>
      <div className="w-full bg-[#e5e7eb] flex justify-between items-center">
        <div className="w-[20rem] px-2">
          {activeTabIndex === 0 && (
            <select
              name="Select"
              id="config-selection"
              className="mt-0 p-1"
              value={selectedClid}
              onChange={(e) => {
                setSelectedClid(e.target.value);
                handleDataSet(e.target.value);
              }}
            >
              {configDropDownValues?.map((obj, index) => (
                <option key={index} value={obj.clid}>
                  {obj.data}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="w-[20rem] p-1">
          {/* <SearchIcon /> */}
          <TextField
            label="Search"
            // {...register("oem")}
            onChange={(e) => setGlobalFilter(e.target.value)}
            margin="normal"
            fullWidth
            size="small"
            sx={{
              margin: 0,

              paddingRight: "1rem",
              "& .MuiInputBase-root": {
                height: isHd ? 30 : 35,
              },
              // "& .MuiFormLabel-root": {
              //   top: isHd ? "-12px" : "-8px",
              // },
            }}
          />
        </div>
      </div>

      <TableContainer
        component={Paper}
        sx={{
          // overflowY: "hidden",
          overflowY: "auto",
          overflowX: "auto",
          // height: "25rem",
          //   overflow: "auto",
          //   "&::-webkit-scrollbar": {
          //     width: 0,
          //     height: 0,
          //   },
          //   "-ms-overflow-style": "none",
          //   "scrollbar-width": "none",
        }}
      >
        <Table stickyHeader sx={{ width: "100%", tableLayout: "auto" }}>
          <TableHead className="text-xl">
            {table.getHeaderGroups().map((h) => (
              <TableRow key={h.id}>
                {h.headers.map((o) => (
                  <TableCell
                    key={o.id}
                    onClick={o.column.getToggleSortingHandler()}
                    className="p-1 cursor-pointer border-r-[1px] text-left tracking-wider whitespace-nowrap"
                    sx={{
                      padding: "0.5rem",
                      fontWeight: 700,
                      fontSize: "1rem",
                    }}
                  >
                    {flexRender(o.column.columnDef.header, o.getContext())}
                    {/* {{ asc: <SortAsc />, desc: <SortDesc /> }[
                      o.column.getIsSorted()
                    ] ?? null} */}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableHead>
          {
            <TableBody
              sx={{
                width: "100%",
                height: "2rem",
                overflow: "hidden",
              }}
            >
              {tableData?.length > 0 ? (
                table.getRowModel().rows.map((row) => {
                  const filterParam =
                    row.original.SMFMainRefNo &&
                    row.original.Status != "DEPLETED" &&
                    row.original.key != "INSUFFICIENT";
                  // const roqBg = filterParam <= 50 ? "bg-red-800" : "bg-green-800";
                  return (
                    <TableRow
                      key={row.id}
                      className={clsx(
                        filterParam ? "bg-green-800" : "bg-red-800"
                      )}
                    >
                      {row.getVisibleCells().map((c) => (
                        <TableCell
                          key={c.id}
                          sx={{
                            padding: "5px",
                            color: "white",
                            fontSize: "0.8rem",
                          }}
                          className="border-r-[1px] whitespace-nowrap"
                        >
                          {flexRender(c.column.columnDef.cell, c.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={14}>
                    <div>
                      <p>No data found</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          }
        </Table>
      </TableContainer>
      {/* <div className="flex justify-between ">
        <button
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Prev
        </button>
        <span>
          Page{" "}
          <strong>
            {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </strong>
        </span>
        <button
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Next
        </button>
      </div> */}
    </Box>
  );
};
export default CustomTable;
