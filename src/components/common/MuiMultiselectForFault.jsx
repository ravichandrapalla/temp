import React from "react";
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
} from "@mui/material";
import { Controller } from "react-hook-form";

const MultiSelectMuiFault = ({
  name,
  control,
  label,
  faultMap, // Pass the faultMap prop
  usedCircuits = [],
  onChange,
}) => {
  // Create an array of objects with value (FaultID) and label (FaultDescription)
  const displayOptions = Object.entries(faultMap).map(([key, value]) => ({
    value: parseInt(key, 10), // Ensure key is an integer
    label: value,
  }));

  const MenuProps = {
    PaperProps: {
      style: {
        maxHeight: 250,
      },
    },
  };

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={[]}
      render={({ field }) => {
        const value = field.value || [];
        const handleSelectionChange = (e) => {
          const selected = e.target.value;

          const filtered = selected.filter((v) => !usedCircuits.includes(v));

          field.onChange([...new Set(filtered)]);

          // Call the onChange prop passed from the parent component
          if (onChange) {
            onChange(selected);
          }
        };

        return (
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>{label}</InputLabel>
            <Select
              multiple
              value={value}
              label={label}
              onChange={handleSelectionChange}
              MenuProps={MenuProps}
              renderValue={(selected) =>
                selected.map((id) => faultMap[id] || "Unknown Fault").join(", ")
              }
            >
              {displayOptions.map((option) => (
                <MenuItem
                  key={option.value}
                  value={option.value}
                  disabled={usedCircuits.includes(option.value)}
                >
                  <Checkbox
                    checked={
                      usedCircuits.includes(option.value) ||
                      value.includes(option.value)
                    }
                  />
                  <ListItemText primary={option.label} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );
      }}
    />
  );
};

export default React.memo(MultiSelectMuiFault);
