import { Box, Checkbox, Typography } from "@mui/material";
import { useState, useCallback, memo } from "react";

// Memoized Status Cell Component
const StatusCell = memo(
  ({ rowData, isFormDisabled, onStatusChange }) => {
    const [localStatus, setLocalStatus] = useState(() => {
      if (rowData.Status === "A") return "accept";
      if (rowData.Status === "R") return "reject";
      return null;
    });

    const handleAccept = useCallback(
      (e) => {
        e.stopPropagation();
        const newStatus = localStatus === "accept" ? null : "accept";
        setLocalStatus(newStatus);
        onStatusChange(rowData, newStatus);
      },
      [localStatus, rowData, onStatusChange]
    );

    const handleReject = useCallback(
      (e) => {
        e.stopPropagation();
        const newStatus = localStatus === "reject" ? null : "reject";
        setLocalStatus(newStatus);
        onStatusChange(rowData, newStatus);
      },
      [localStatus, rowData, onStatusChange]
    );

    return (
      <Box sx={{ display: "flex", flexDirection: "column" }}>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Checkbox
            size="small"
            disabled={isFormDisabled}
            checked={localStatus === "accept"}
            onChange={handleAccept}
          />
          <Typography variant="body2">Accept</Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Checkbox
            size="small"
            disabled={isFormDisabled}
            checked={localStatus === "reject"}
            onChange={handleReject}
          />
          <Typography variant="body2">Reject</Typography>
        </Box>
      </Box>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.rowData.SlNo === nextProps.rowData.SlNo &&
      prevProps.rowData.Status === nextProps.rowData.Status &&
      prevProps.isFormDisabled === nextProps.isFormDisabled
    );
  }
);

StatusCell.displayName = "StatusCell";

export default StatusCell;
