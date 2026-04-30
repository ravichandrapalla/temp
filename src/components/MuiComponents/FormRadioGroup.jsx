// FormRadioCheckboxGroup.jsx
import React, { memo } from "react";
import { Controller, useFormContext } from "react-hook-form";
import {
  Checkbox,
  FormControlLabel,
  FormControl,
  FormLabel,
  FormHelperText,
  Box,
  Stack,
} from "@mui/material";

const FormRadioGroup = memo(
  ({ name, label, options = [], itemProps = {}, disabled = false }) => {
    const {
      control,
      formState: { errors },
    } = useFormContext();

    return (
      <Box sx={{ ...itemProps }}>
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <FormControl error={!!errors?.[name]} component="fieldset">
              {label && <FormLabel component="legend">{label}</FormLabel>}

              <Stack spacing={1}>
                {options.map((opt) => (
                  <FormControlLabel
                    key={opt.value}
                    control={
                      <Checkbox
                        checked={field.value === opt.value}
                        disabled={disabled}
                        onChange={() =>
                          field.onChange(
                            field.value === opt.value ? "" : opt.value
                          )
                        }
                      />
                    }
                    label={opt.label}
                  />
                ))}
              </Stack>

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

export default FormRadioGroup;
