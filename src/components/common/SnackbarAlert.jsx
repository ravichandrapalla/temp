import React, { useState } from "react";
import { Snackbar, Alert, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

export default function SnackbarAlert() {
  const [open, setOpen] = useState(true);

  const handleClose = (_, reason) => {
    if (reason === "clickaway") return;
    setOpen(false);
  };

  return (
    <Snackbar
      open={open}
      autoHideDuration={4000}
      onClose={handleClose}
      anchorOrigin={{ vertical: "top", horizontal: "right" }}
    >
      <Alert
        onClose={handleClose}
        severity="success"
        variant="filled"
        sx={{
          backgroundColor: "#2196f3", // Custom blue
          color: "white",
          boxShadow: 3,
          borderRadius: 2,
          fontSize: "1rem",
        }}
        action={
          <IconButton
            size="small"
            aria-label="close"
            color="inherit"
            onClick={handleClose}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        }
      >
        🎉 Operation completed successfully!
      </Alert>
    </Snackbar>
  );
}
