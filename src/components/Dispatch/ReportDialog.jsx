import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Alert,
  Typography,
} from "@mui/material";
import DateRangeForm from "./DateRangeForm";
import ResultsTable from "./ResultsTable";
import ExcelReportModal from "./ExcelReportModal";

// Date Selection Modal
export const DateSelectionModal = ({
  open,
  onClose,
  onSubmit,
  loading,
  fromDate,
  toDate,
  isFormValid,
  setFromDate,
  setToDate,
  setIsFormValid,
  error,
}) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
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
          Select Date Range
        </Typography>
      </DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2, mt: 1 }}>
            {error}
          </Alert>
        )}
        <DateRangeForm
          fromDate={fromDate}
          toDate={toDate}
          onFromDateChange={setFromDate}
          onToDateChange={setToDate}
          onValidationChange={setIsFormValid} // Passes validation status to parent
        />
      </DialogContent>
      <DialogActions>
        <Button
          onClick={onClose}
          variant="contained"
          color="error"
          className="hover:bg-red-800"
        >
          Cancel
        </Button>
        <Button
          onClick={onSubmit}
          variant="contained"
          disabled={!isFormValid || loading}
        >
          {loading ? "Generating..." : "Generate Excel Report"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Format date for display
const formatDisplayDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-GB"); // DD/MM/YYYY format
};

// Results Modal
export const ResultsModal = ({
  open,
  onClose,
  onBack,
  data,
  loading,
  fromDate,
  toDate,
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { maxHeight: "90vh" },
      }}
    >
      <div className="flex gap-10 mt-5 mx-10">
        <Box className="font-semibold">
          From Date : {formatDisplayDate(fromDate)}
        </Box>
        <Box className="font-semibold">
          To Date : {formatDisplayDate(toDate)}
        </Box>
      </div>

      <DialogContent>
        <ResultsTable data={data} loading={loading} />
      </DialogContent>

      <DialogActions className="mr-5 mb-2">
        <Button onClick={onBack} className="hover:bg-red-800 hover:text-white">
          Back
        </Button>
        <Button
          onClick={onClose}
          variant="contained"
          color="error"
          className="hover:bg-red-800"
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Main component that manages both modals - Acts as container for the two modals
const ReportDialog = ({ dispatchDialog }) => {
  // Receives hook instance as prop
  const {
    open, // Date modal visibility state
    resultsOpen, // Results modal visibility state
    excelModalOpen,
    fromDate, // Selected from date
    toDate, // Selected to date
    loading, // API call loading state
    error, // Error message if any
    tableData, // Fetched data from API
    isFormValid, // Whether date form passes validation
    setFromDate, // Setter for from date
    setToDate, // Setter for to date
    setIsFormValid, // Setter for form validation status
    handleClose, // Closes both modals and resets state
    handleSubmitDates, // Submits dates and fetches data
    handleBack, // Returns from results to date modal

    boxNumber,
    boxNumberError,
    isBoxNumberValid,
    handleExcelClose,
    handleExcelSubmit,
    handleBoxNumberChange,
  } = dispatchDialog; // Destructure all values from hook

  return (
    <>
      {/* Date Selection Modal - Visible when open is true */}
      <DateSelectionModal
        open={open}
        onClose={handleClose}
        onSubmit={handleSubmitDates}
        loading={loading}
        fromDate={fromDate}
        toDate={toDate}
        isFormValid={isFormValid}
        setFromDate={setFromDate}
        setToDate={setToDate}
        setIsFormValid={setIsFormValid}
        error={error}
      />

      {/* Results Modal - Visible when resultsOpen is true */}
      <ResultsModal
        open={resultsOpen}
        onClose={handleClose}
        onBack={handleBack}
        data={tableData}
        loading={loading}
        fromDate={fromDate}
        toDate={toDate}
      />

      <ExcelReportModal
        open={excelModalOpen}
        onClose={handleExcelClose}
        onSubmit={handleExcelSubmit}
        boxNumber={boxNumber}
        onBoxNumberChange={handleBoxNumberChange}
        boxNumberError={boxNumberError}
        isBoxNumberValid={isBoxNumberValid}
      />
    </>
  );
};

export default ReportDialog;
