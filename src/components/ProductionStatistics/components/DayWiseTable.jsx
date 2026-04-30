import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  useMediaQuery,
  Link,
} from "@mui/material";
import clsx from "clsx";
import axios from "axios";
import * as XLSX from "xlsx"; // Import the XLSX library
import { getHyperlinkDetails } from "../../../utils/url";
import GetButtons from "../../common/ModalButtons";

const DayWiseTable = ({
  headers,
  data = {},
  headerColor = "#004d40",
  headerTextColor = "#ffffff",
  borderRadius = "10px",
  hideScroll = true,
  zebra = false,
  firstColumnBold = true,
  hyperlinkpayload,
}) => {
  const records = Object.keys(data || {});
  const isHd = useMediaQuery("(max-width:1337px)");

  const handleDownload = async (type, value, pcbType) => {
    try {
      const payload = {
        unitType: hyperlinkpayload.selectedUnit,
        pcbType: pcbType,
        process: value.process,
        date: hyperlinkpayload.selectedDate,
        type: type,
        year: hyperlinkpayload.prodYear,
        sbu: hyperlinkpayload.selectSBU,
        state: hyperlinkpayload.selectedStates,
      };

      // Fetch data from API (or use dummyData for testing)
      const { data } = await axios.post(getHyperlinkDetails, payload);

      if (data?.Status == "OK") {
        const record = data.Data;
        // Build the 2D array
        const excelData = [
          ["Day Wise Report"], // Day Wise
          ["PartNo", "DateTime"], // Header row
          ...record.map((item) => [item.UniqueItemId, item.Datetime]),
        ];

        // Convert 2D array to worksheet
        const ws = XLSX.utils.aoa_to_sheet(excelData);

        // Merge cells for "Day Wise"
        ws["!merges"] = [
          {
            s: { r: 0, c: 0 },
            e: { r: 0, c: 1 },
            style: { ha: "center", va: "center" },
          },
        ];

        // Create a workbook and append the worksheet
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, `Day_Wise_${type}_Report`);

        // Generate and download the Excel file
        XLSX.writeFile(wb, `Day_Wise_Report.xlsx`);
      }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
    }
  };

  return (
    <TableContainer
      component={Paper}
      sx={{
        maxHeight: clsx(isHd ? "50vh" : "68vh"),
        border: "1px solid #dcdcdc",
        borderRadius,
        overflowY: "scroll",
        whiteSpace: "nowrap",
        ...(hideScroll && {
          "&::-webkit-scrollbar": { display: "none" },
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }),
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
      }}
    >
      <Table
        stickyHeader
        sx={{
          borderCollapse: "collapse",
          width: "100%",
        }}
      >
        <TableHead>
          <TableRow
            sx={{
              "& .MuiTableCell-root": {
                backgroundColor: headerColor,
                color: headerTextColor,
                fontWeight: "bold",
                border: "1px solid #9e9e9e",
                textAlign: "center",
                padding: "8px",
                fontSize: "16px",
              },
            }}
          >
            {headers.map((header, i) => (
              <TableCell key={i}>{header}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {records.length === 0 ? (
            <TableRow>
              <TableCell colSpan={headers.length} align="center">
                No data available
              </TableCell>
            </TableRow>
          ) : (
            records.map((item) => {
              return data[item].map((obj, index) => (
                <TableRow
                  key={index}
                  sx={{
                    ...(zebra && {
                      "&:nth-of-type(odd)": { backgroundColor: "#fafafa" },
                    }),
                    "&:hover": { backgroundColor: "#f1f1f1" },
                    "& td": {
                      border: "1px solid #bdbdbd",
                      textAlign: "center",
                      fontSize: "14px",
                    },
                  }}
                >
                  {index === 0 && (
                    <TableCell
                      sx={{
                        fontWeight: "bold",
                        verticalAlign: "middle",
                        padding: "8px",
                        fontSize: "14px",
                      }}
                      rowSpan={data[item]?.length}
                    >
                      {item}
                    </TableCell>
                  )}
                  <TableCell
                    sx={{
                      padding: "8px",
                      fontSize: "14px",
                      fontWeight: "bold",
                    }}
                  >
                    {obj.process}
                  </TableCell>
                  <TableCell
                    sx={{
                      padding: "8px",
                      fontSize: "14px",
                      fontWeight: "bold",
                    }}
                  >
                    {Number(obj.InwordCount) ? (
                      <Link
                        underline="hover"
                        className="text-blue-800 cursor-pointer ml-1"
                        style={{ textDecoration: "underline" }}
                        onClick={() =>
                          handleDownload("Inward Count", obj, item)
                        }
                      >
                        {obj.InwordCount}
                      </Link>
                    ) : (
                      <p className="text-black">{obj.InwordCount}</p>
                    )}
                  </TableCell>
                  <TableCell
                    sx={{
                      padding: "8px",
                      fontSize: "14px",
                      fontWeight: "bold",
                    }}
                  >
                    {Number(obj.OutwordCount) ? (
                      <Link
                        underline="hover"
                        className="text-blue-800 cursor-pointer ml-1"
                        style={{ textDecoration: "underline" }}
                        onClick={() =>
                          handleDownload("Outward Count", obj, item)
                        }
                      >
                        {obj.OutwordCount}
                      </Link>
                    ) : (
                      <p className="text-black">{obj.OutwordCount}</p>
                    )}
                  </TableCell>
                </TableRow>
              ));
            })
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default DayWiseTable;
