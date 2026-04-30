// FormCheckbox.jsx
import React, { memo } from "react";
import { Controller, useFormContext } from "react-hook-form";
import {
  Checkbox,
  FormControlLabel,
  FormControl,
  FormHelperText,
  Box,
} from "@mui/material";

const FormCheckbox = memo(({ name, label, itemProps = {}, ...props }) => {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  return (
    <Box sx={{ ...itemProps, textAlign: "center" }}>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <FormControl error={!!errors?.[name]}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={!!field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                  {...props}
                />
              }
              label={label}
            />

            {errors?.[name] && (
              <FormHelperText>{errors[name].message}</FormHelperText>
            )}
          </FormControl>
        )}
      />
    </Box>
  );
});

export default FormCheckbox;
