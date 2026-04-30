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

const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: "20vh",
    },
  },
};

const MultiSelectMui = ({
  name,
  control,
  label,
  options = [],
  usedCircuits = [],
}) => {
  console.log("options", options);
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={[]}
      render={({ field }) => {
        const value = field.value || [];

        return (
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>{label}</InputLabel>
            <Select
              MenuProps={MenuProps}
              multiple
              value={value}
              label={label}
              onChange={(e) => {
                const selected = e.target.value;

                // Prevent selecting locked circuits
                const filtered = selected.filter(
                  (v) => !usedCircuits.includes(v)
                );

                field.onChange([...new Set(filtered)]);
              }}
              renderValue={(selected) => selected.join(", ")}
            >
              {options?.length > 0 &&
                options.map((circuit) => {
                  const locked = usedCircuits.includes(circuit);

                  return (
                    <MenuItem key={circuit} value={circuit} disabled={locked}>
                      <Checkbox checked={locked || value.includes(circuit)} />
                      <ListItemText primary={circuit} />
                    </MenuItem>
                  );
                })}
            </Select>
          </FormControl>
        );
      }}
    />
  );
};

export default MultiSelectMui;
