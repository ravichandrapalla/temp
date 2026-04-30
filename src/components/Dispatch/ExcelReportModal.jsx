import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
} from "@mui/material";

const ExcelReportModal = ({
  open,
  onClose,
  onSubmit,
  boxNumber,
  onBoxNumberChange,
  boxNumberError,
  isBoxNumberValid,
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2 },
      }}
    >
      <DialogTitle
        sx={{
          backgroundColor: "#1976d2",
          color: "white",
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Typography variant="h6" component="span">
          DISPATCH REPORT
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ mt: 2 }}>
        <TextField
          fullWidth
          sx={{ marginTop: "5px" }}
          label="Box Number"
          value={boxNumber}
          onChange={onBoxNumberChange}
          error={!!boxNumberError}
          variant="outlined"
          size="small"
          autoFocus
          inputProps={{
            maxLength: 5,
            style: { textTransform: "uppercase" },
          }}
        />
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button
          onClick={onClose}
          sx={{ mr: 1 }}
          variant="text"
          color="error"
          className="hover:bg-red-800 hover:text-white"
        >
          Cancel
        </Button>
        <Button
          onClick={onSubmit}
          variant="contained"
          disabled={!isBoxNumberValid}
          sx={{
            backgroundColor: "#1976d2",
            "&:hover": {
              backgroundColor: "#1565c0",
            },
          }}
        >
          Generate Report
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default React.memo(ExcelReportModal);
