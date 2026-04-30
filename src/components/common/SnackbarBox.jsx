import React, { useState } from "react";
import { Snackbar, IconButton, Box, Typography, Paper } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

export default function SnackbarBox() {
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
      <Paper
        elevation={6}
        sx={{
          display: "flex",
          alignItems: "center",
          backgroundColor: "#e3f2fd", // Light blue
          color: "#0d47a1", // Darker blue text
          padding: "12px 16px",
          borderRadius: 2,
          boxShadow: 3,
          minWidth: 300,
        }}
      >
        <CheckCircleIcon sx={{ marginRight: 1, color: "#4caf50" }} />

        <Box sx={{ flex: 1 }}>
          <Typography fontWeight="bold" variant="subtitle1">
            Success!
          </Typography>
          <Typography variant="body2">
            Your action was completed successfully.
          </Typography>
        </Box>

        <IconButton
          size="small"
          onClick={handleClose}
          sx={{ color: "#0d47a1" }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Paper>
    </Snackbar>
  );
}

{
  /* <CustomSnackbar
  open={open}
  onClose={handleClose}
  title="Success!"
  message="Data saved successfully."
  type="success"
/> */
}

// backgroundColor: Change to any color (#2196f3 is blue, for example)

// severity: Still controls the icon (you can change that too if needed)

// variant: Use "standard", "outlined" or "filled"

// sx: Use to style everything – borders, radius, shadow, padding

// action: Add a close button, undo, etc.
