import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Typography,
  Button,
} from "@mui/material";
import { useDrillDown } from "./DrillDownProvider";

export function DrillDownTable({ item, depth }) {
  const { push, setStack } = useDrillDown();

  // Show loading / error / empty
  if (item.loading) return <CircularProgress />;
  if (item.error) return <Typography color="error">{item.error}</Typography>;
  if (!item.data || item.data.length === 0)
    return <Typography>No data</Typography>;

  const rows = Array.isArray(item.data) ? item.data : [item.data];
  const columns = Object.keys(rows[0] || {});

  const fetchFunction = item.fetchFunction; // your API function

  const handleCellClick = async (value, column, row) => {
    if (!fetchFunction) return;

    const newItem = {
      data: null,
      loading: true,
      title: typeof value === "string" ? value : column,
    };

    // Show loading modal immediately
    push(newItem);

    try {
      const fetchedData = await fetchFunction(value, column, row);
      setStack((prev) => {
        const newStack = [...prev];
        newStack[newStack.length - 1] = {
          ...newItem,
          data: fetchedData,
          loading: false,
        };
        return newStack;
      });
    } catch (err) {
      setStack((prev) => {
        const newStack = [...prev];
        newStack[newStack.length - 1] = {
          ...newItem,
          error: err.message || "Failed to load data",
          loading: false,
        };
        return newStack;
      });
    }
  };

  return (
    <>
      <TableContainer component={Paper} sx={{ maxHeight: "70vh" }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell key={col} sx={{ fontWeight: "bold" }}>
                  {col}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, rowIndex) => (
              <TableRow key={rowIndex} hover>
                {columns.map((col) => {
                  const value = row[col];
                  const isClickable = !!fetchFunction;

                  return (
                    <TableCell
                      key={col}
                      onClick={
                        isClickable
                          ? () => handleCellClick(value, col, row)
                          : undefined
                      }
                      sx={{
                        cursor: isClickable ? "pointer" : "default",
                        color: isClickable ? "primary.main" : "inherit",
                        textDecoration: isClickable ? "underline" : "none",
                        "&:hover": isClickable
                          ? { bgcolor: "action.hover" }
                          : {},
                      }}
                    >
                      {typeof value === "object" && value !== null
                        ? JSON.stringify(value)
                        : String(value)}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {depth > 0 && (
        <Button sx={{ mt: 2 }} onClick={() => pop()}>
          ← Back
        </Button>
      )}
    </>
  );
}
