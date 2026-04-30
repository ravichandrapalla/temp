import { TextField } from "@mui/material";
import { useEffect, useState, useCallback, memo } from "react";

// Memoized Remarks Cell Component
const RemarksCell = memo(
  ({ value, onBlur, disabled, rowId }) => {
    const [localValue, setLocalValue] = useState(value ?? "");

    useEffect(() => {
      setLocalValue(value ?? "");
    }, [value]);

    const handleBlur = useCallback(() => {
      onBlur(localValue);
    }, [localValue, onBlur]);

    return (
      <TextField
        size="small"
        variant="outlined"
        label="Enter Remark"
        disabled={disabled}
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        onBlur={handleBlur}
        fullWidth
      />
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.value === nextProps.value &&
      prevProps.disabled === nextProps.disabled &&
      prevProps.rowId === nextProps.rowId
    );
  }
);

RemarksCell.displayName = "RemarksCell";

export default RemarksCell;