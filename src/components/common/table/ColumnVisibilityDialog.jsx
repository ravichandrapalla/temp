// components/table/ColumnVisibilityDialog.jsx
import React from "react";
import {
  Box,
  Checkbox,
  Fade,
  Modal,
  FormControlLabel,
  Typography,
} from "@mui/material";

const ColumnVisibilityDialog = ({ open, onClose, allColumns }) => {
  return (
    <Modal open={open} onClose={onClose}>
      <Fade in={open}>
        <Box
          sx={{
            p: 3,
            width: 350,
            backgroundColor: "white",
            borderRadius: 2,
            boxShadow: 24,
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            maxHeight: "70vh",
            overflow: "auto",
          }}
        >
          <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
            Show / Hide Columns
          </Typography>

          {allColumns.map((column) => (
            <FormControlLabel
              key={column.id}
              control={
                <Checkbox
                  checked={column.getIsVisible()}
                  onChange={column.getToggleVisibilityHandler()}
                />
              }
              label={String(column.columnDef.header ?? column.id)}
            />
          ))}
        </Box>
      </Fade>
    </Modal>
  );
};

export default ColumnVisibilityDialog;
