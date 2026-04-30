import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { styled, useMediaQuery } from "@mui/system";
import React from "react";
import clsx from "clsx";

const StyledTableCell = styled(TableCell)`
  color: black;
  border: 1px solid #808080;
  paddingx: 25px;
  paddingy: 8px;
  white-space: nowrap;
  font-size: 16px;
  text-align: center;
`;

const header = [
  "UNIT",
  "PROCESS",
  "INWARD-TODAY",
  "INWARD-CUMULATIVE",
  "OUTWARD-TODAY",
  "OUTWARD-CUMULATIVE",
];

const ProcessWiseTable = ({ data, hideScroll = true, zebra = true }) => {
  const isHd = useMediaQuery("(max-width:1337px)");
  return (
    <TableContainer
      component={Paper}
      sx={{
        maxHeight: clsx(isHd ? "50vh" : "65vh"),
        border: "1px solid #dcdcdc",
        borderRadius: "10px",
        overflowY: "scroll",
        whiteSpace: "nowrap",
        ...(hideScroll && {
          "&::-webkit-scrollbar": { display: "none" },
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }),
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
          <TableRow>
            {header.map((head, i) => (
              <StyledTableCell
                key={i}
                align="center"
                sx={{
                  fontWeight: "bold",
                  // marginTop: "2rem",
                  backgroundColor: "#1b5e20",
                  color: "white",
                  padding: "8px",
                  fontSize: "14px",
                }}
              >
                {head}
              </StyledTableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {Object.entries(data).map(([unit, values]) => {
            return values?.map((obj, ind) => {
              return (
                <TableRow
                  key={ind}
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
                  {ind === 0 && (
                    <StyledTableCell
                      rowSpan={values.length}
                      sx={{
                        fontWeight: "bold",
                        padding: "5px",
                        fontSize: "14px",
                      }}
                    >
                      {unit}
                    </StyledTableCell>
                  )}

                  <StyledTableCell
                    sx={{
                      padding: "6px",
                      fontSize: "14px",
                      fontWeight: "bold",
                    }}
                  >
                    {obj.process}
                  </StyledTableCell>
                  <StyledTableCell
                    sx={{
                      padding: "6px",
                      fontSize: "14px",
                      fontWeight: "bold",
                    }}
                  >
                    {obj.Inward_Today}
                  </StyledTableCell>
                  <StyledTableCell
                    sx={{
                      padding: "6px",
                      fontSize: "14px",
                      fontWeight: "bold",
                    }}
                  >
                    {obj.Inward_Cumulative}
                  </StyledTableCell>
                  <StyledTableCell
                    sx={{
                      padding: "6px",
                      fontSize: "14px",
                      fontWeight: "bold",
                    }}
                  >
                    {obj.Outward_Today}
                  </StyledTableCell>
                  <StyledTableCell
                    sx={{
                      padding: "6px",
                      fontSize: "14px",
                      fontWeight: "bold",
                    }}
                  >
                    {obj.Outward_Cumulative}
                  </StyledTableCell>
                </TableRow>
              );
            });
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default ProcessWiseTable;
