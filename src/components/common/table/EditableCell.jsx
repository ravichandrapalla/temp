// components/table/EditableCell.jsx
import React from "react";
import {
  TextField,
  FormControl,
  Select,
  MenuItem,
  FormHelperText,
  Checkbox,
  Box,
} from "@mui/material";
import { useFormContext } from "react-hook-form";

/**
 * Props:
 * - columnConfig: config for this column
 * - rowIndex: row index in fieldArray
 * - fieldPath: "items.0.qty" etc
 * - value: current value (from row)
 * - error: error message (if any)
 */
const EditableCell = ({
  columnConfig,
  rowIndex,
  fieldPath,
  value,
  error,
  register,
  dense,
}) => {
  const { setValue } = useFormContext();
  const {
    cellType = "text",
    editable = false,
    type = "text",
    options = [],
  } = columnConfig;

  // Non-editable: just display value
  if (!editable && cellType !== "checkbox") {
    return (
      <Box
        sx={{
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {value ?? ""}
      </Box>
    );
  }

  // Select input
  if (cellType === "select") {
    return (
      <FormControl fullWidth size="small" error={!!error}>
        <Select
          {...register(fieldPath)}
          value={value ?? ""}
          onChange={(e) => setValue(fieldPath, e.target.value)}
        >
          {options.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </Select>
        {error && <FormHelperText>{error}</FormHelperText>}
      </FormControl>
    );
  }

  // Checkbox input
  if (cellType === "checkbox") {
    return (
      <Checkbox
        checked={!!value}
        onChange={(e) => setValue(fieldPath, e.target.checked)}
      />
    );
  }

  // Default: TextField (text/number)
  return (
    <TextField
      {...register(fieldPath)}
      type={type}
      size="small"
      fullWidth
      value={value ?? ""}
      error={!!error}
      helperText={error || " "}
      sx={{
        "& .MuiInputBase-root": {
          height: dense ? 34 : 40,
          fontSize: "0.8rem",
        },
        "& .MuiFormHelperText-root": {
          marginTop: "2px",
          fontSize: "0.7rem",
        },
      }}
    />
  );
};

export default EditableCell;
