// FormSelectSearchable.jsx
import React, { memo } from "react";
import { Controller, useFormContext } from "react-hook-form";
import {
  Autocomplete,
  TextField,
  FormControl,
  FormHelperText,
  Box,
} from "@mui/material";

const FormSelectSearchable = memo(
  ({
    name,
    label,
    options = [],
    itemProps = {},
    disabled = false,
    responsive = true,
    width = "100%",
    height = "45px",
    ...props
  }) => {
    const {
      control,
      formState: { errors },
    } = useFormContext();

    return (
      <Box
        sx={{
          ...itemProps,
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
        }}
      >
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <FormControl fullWidth error={!!errors?.[name]}>
              <Autocomplete
                // multiple
                options={options}
                disabled={disabled}
                getOptionLabel={(opt) => opt.label || ""}
                value={options.find((opt) => opt.value === field.value) || null}
                onChange={(_, newValue) => {
                  console.log("onchange -->", newValue, _);
                  field.onChange(newValue ? newValue.value : "");
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={label}
                    size="small"
                    error={!!errors?.[name]}
                  />
                )}
                {...props}
              />

              {errors?.[name] && (
                <FormHelperText>{errors[name].message}</FormHelperText>
              )}
            </FormControl>
          )}
        />
      </Box>
    );
  }
);

export default FormSelectSearchable;
