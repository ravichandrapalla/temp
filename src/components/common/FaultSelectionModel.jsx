import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Checkbox,
  FormControlLabel,
  Box,
} from "@mui/material";

const FaultSelectionModal = ({
  open,
  onClose,
  faultMap,
  selectedFaults,
  onSave,
}) => {
  const [localSelection, setLocalSelection] = useState([]);

  useEffect(() => {
    setLocalSelection(selectedFaults || []);
  }, [selectedFaults, open]);

  const toggleFault = (id) => {
    setLocalSelection((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Select Faults</DialogTitle>

      <DialogContent dividers>
        <Box display="flex" flexDirection="column" height={280}>
          {Object.entries(faultMap).map(([id, desp]) => (
            <FormControlLabel
              key={id}
              control={
                <Checkbox
                  checked={localSelection.includes(Number(id))}
                  onChange={() => toggleFault(Number(id))}
                />
              }
              label={`${desp}`}
            />
          ))}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={() => {
            onSave(localSelection);
            onClose();
          }}
        >
          Apply
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default React.memo(FaultSelectionModal);
