import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Box,
} from "@mui/material";

const FormSelect = React.memo(
  ({
    name,
    label,
    options = [],
    itemProps,
    MenuProps,
    width = "100%",
    height = "45px",
    boxHeight = "20px",
    responsive = true,
    ...props
  }) => {
    const {
      control,
      formState: { errors },
    } = useFormContext();
    return (
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <div className={boxHeight} style={itemProps}>
            <Box
              sx={{
                width: responsive ? width : undefined,
                minWidth: responsive ? width : undefined,
                "& .MuiInputBase-root": {
                  height,
                  alignItems: "center",
                },
                "& .MuiFormHelperText-root": {
                  minHeight: "1em",
                },
                "& .css-xanwcj-MuiFormControl-root-MuiTextField-root": {
                  marginTop: "0px",
                  marginBottom: "0px",
                },
                // Apply grid item props here
              }}
            >
              <FormControl fullWidth size="small" error={!!error}>
                <InputLabel>{label}</InputLabel>
                <Select
                  size="small"
                  MenuProps={MenuProps}
                  {...field}
                  label={label}
                  value={field.value ?? ""}
                  {...props}
                >
                  {options?.map((opt) => (
                    <MenuItem
                      key={opt.id ? opt.id : opt.value}
                      value={opt.value}
                    >
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
                {error && <FormHelperText>{error.message}</FormHelperText>}
              </FormControl>
            </Box>
          </div>
        )}
      />
    );
  },
);

export default FormSelect;
