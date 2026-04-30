// components/table/TableToolbar.jsx
import React from "react";
import { Box, IconButton, Tooltip, TextField } from "@mui/material";
import SearchIcon from "@mui/icons-material/SearchRounded";
import FilterListIcon from "@mui/icons-material/FilterList";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import DownloadIcon from "@mui/icons-material/Download";

const TableToolbar = ({
  enableHeader,
  enableSearch,
  enableColumnFilter,
  enablePdfDownload,
  enableExcelDownload,
  showSearch,
  setShowSearch,
  onOpenColumnFilter,
  onPdfDownload,
  onExcelDownload,
  globalFilter,
  setGlobalFilter,
}) => {
  if (!enableHeader) return null;

  return (
    <>
      <Box
        sx={{
          backgroundColor: "#367f5780",
          padding: "0.5rem",
          display: "flex",
          justifyContent: "flex-end",
          gap: 1,
        }}
      >
        {enableSearch && (
          <Tooltip title="Search">
            <IconButton onClick={() => setShowSearch((s) => !s)} size="small">
              <SearchIcon htmlColor="white" />
            </IconButton>
          </Tooltip>
        )}

        {enableColumnFilter && (
          <Tooltip title="Show / Hide Columns">
            <IconButton onClick={onOpenColumnFilter} size="small">
              <FilterListIcon htmlColor="white" />
            </IconButton>
          </Tooltip>
        )}

        {enablePdfDownload && (
          <Tooltip title="Download PDF">
            <IconButton onClick={onPdfDownload} size="small">
              <PictureAsPdfIcon htmlColor="white" />
            </IconButton>
          </Tooltip>
        )}

        {enableExcelDownload && (
          <Tooltip title="Download Excel">
            <IconButton onClick={onExcelDownload} size="small">
              <DownloadIcon htmlColor="white" />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {enableSearch && showSearch && (
        <Box sx={{ backgroundColor: "#e5e7eb", padding: "0.5rem" }}>
          <TextField
            placeholder="Search..."
            value={globalFilter ?? ""}
            onChange={(e) => setGlobalFilter(e.target.value)}
            size="small"
            fullWidth
          />
        </Box>
      )}
    </>
  );
};

export default TableToolbar;
