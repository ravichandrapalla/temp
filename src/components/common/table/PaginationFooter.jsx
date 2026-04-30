// components/table/PaginationFooter.jsx
import React from "react";
import { Box, IconButton, MenuItem, Select, Typography } from "@mui/material";
import { ArrowLeftCircle, ArrowRightCircle } from "lucide-react";

const PaginationFooter = ({ table, enablePagination }) => {
  if (!enablePagination) return null;

  const { pageIndex, pageSize } = table.getState().pagination;

  const pageCount = table.getPageCount();

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        p: 1,
        borderTop: "1px solid #ddd",
        backgroundColor: "white",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Typography variant="body2">Rows per page</Typography>
        <Select
          size="small"
          value={pageSize}
          onChange={(e) => table.setPageSize(Number(e.target.value))}
          sx={{ width: 80 }}
        >
          {[5, 10, 15, 25, 50, 100].map((s) => (
            <MenuItem key={s} value={s}>
              {s}
            </MenuItem>
          ))}
        </Select>

        <Typography variant="body2">
          Page <strong>{pageIndex + 1}</strong> of {pageCount || 1}
        </Typography>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <IconButton
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
          size="small"
        >
          <ArrowLeftCircle size={20} />
        </IconButton>
        <IconButton
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
          size="small"
        >
          <ArrowRightCircle size={20} />
        </IconButton>
      </Box>
    </Box>
  );
};

export default PaginationFooter;
