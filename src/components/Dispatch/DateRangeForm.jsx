import React, { useEffect } from "react";
import { Box, Grid } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { isAfter, isFuture } from "date-fns";

const DateRangeForm = ({
  fromDate,
  toDate,
  onFromDateChange,
  onToDateChange,
  onValidationChange,
}) => {
  // Get today's date at midnight for consistent comparison
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Checks if a given date is in the future
  const isFutureDate = (date) => {
    return date && isFuture(date);
  };

  //Checks if from date is after to date
  const isFromAfterTo = (from, to) => {
    return from && to && isAfter(from, to);
  };

  // Gets error message for from date field
  const getFromDateError = () => {
    if (isFutureDate(fromDate)) {
      return "❌ From date cannot be the future";
    }
    if (toDate && isFromAfterTo(fromDate, toDate)) {
      return "❌ From date must be before or equal to To date";
    }
    return "";
  };

  // Gets error message for to date field
  const getToDateError = () => {
    if (isFutureDate(toDate)) {
      return "❌ To date cannot be the future";
    }
    if (fromDate && isFromAfterTo(fromDate, toDate)) {
      return "❌ To date must be after or equal to From date";
    }
    return "";
  };

  const fromDateError = getFromDateError();
  const toDateError = getToDateError();

  // Check if form is valid (no errors and both dates selected)
  const isValid = fromDate && toDate && !fromDateError && !toDateError;

  // Notify parent about validation state whenever it changes
  useEffect(() => {
    onValidationChange?.(isValid);
  }, [isValid, onValidationChange]);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ mt: 2 }}>
        <Grid container spacing={2}>
          {/* From Date Field - Updated Grid syntax */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <DatePicker
              label="From Date"
              value={fromDate}
              onChange={onFromDateChange}
              maxDate={toDate || today}
              format="dd/MM/yyyy"
              slotProps={{
                textField: {
                  fullWidth: true,
                  size: "small",
                  error: !!fromDateError,
                  helperText: fromDateError || " ",
                  InputProps: {
                    sx: {
                      cursor: "text",
                      "& input": {
                        cursor: "text",
                      },
                    },
                  },
                },
              }}
            />
          </Grid>

          {/* To Date Field - Updated Grid syntax */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <DatePicker
              label="To Date"
              value={toDate}
              onChange={onToDateChange}
              minDate={fromDate || undefined}
              maxDate={today}
              format="dd/MM/yyyy"
              slotProps={{
                textField: {
                  fullWidth: true,
                  size: "small",
                  error: !!toDateError,
                  helperText: toDateError || " ",
                  InputProps: {
                    sx: {
                      cursor: "text",
                      "& input": {
                        cursor: "text",
                      },
                    },
                  },
                },
              }}
            />
          </Grid>
        </Grid>
      </Box>
    </LocalizationProvider>
  );
};

export default React.memo(DateRangeForm);
