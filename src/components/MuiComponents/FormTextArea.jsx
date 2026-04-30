import { Box, TextField } from "@mui/material";

import React, {
  useRef,
  useCallback,
  useImperativeHandle,
  forwardRef,
  memo,
} from "react";
import { Controller, useFormContext } from "react-hook-form";

const FormTextArea = memo(
  forwardRef(
    (
      {
        name,
        label,
        rows = 4,
        debounce = false,
        delay = 400,
        disabled = false,
        width = "100%",
        wrapperProps = {},
        needCapital = false,
        automationMode = true,
        onScanComplete,
        itemProps, // Accept itemProps for grid layout
        ...props
      },
      ref
    ) => {
      const debounceTimer = useRef(null);
      const inputRef = useRef();
      const {
        control,
        formState: { errors },
      } = useFormContext();

      useImperativeHandle(ref, () => ({
        focus: () => inputRef.current?.focus(),
        blur: () => inputRef.current?.blur(),
      }));

      const handleDebounce = useCallback(
        (field, value) => {
          if (!debounce) return field.onChange(value);

          clearTimeout(debounceTimer.current);
          debounceTimer.current = setTimeout(() => {
            field.onChange(value);
          }, delay);
        },
        [debounce, delay]
      );

      const handleKeyDown = (e, field) => {
        if (automationMode && e.key === "Enter") {
          e.preventDefault();
          onScanComplete?.(field.value);
          field.onChange("");
          requestAnimationFrame(() => inputRef.current?.focus());
        }
      };

      return (
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <Box
              sx={{
                width,
                ...wrapperProps, // Apply grid wrapper props
                ...itemProps, // Apply grid item props
              }}
            >
              <TextField
                {...field}
                inputRef={inputRef}
                label={label}
                value={field.value ?? ""}
                onChange={(e) => {
                  const val = needCapital
                    ? e.target.value.toUpperCase()
                    : e.target.value;
                  handleDebounce(field, val);
                }}
                onFocus={(e) => e.target.select()}
                onKeyDown={(e) => handleKeyDown(e, field)}
                error={!!errors?.[name]}
                helperText={errors?.[name]?.message || ""}
                disabled={disabled}
                multiline
                rows={rows}
                size="small"
                fullWidth
                variant="outlined"
                {...props}
              />
            </Box>
          )}
        />
      );
    }
  )
);

export default FormTextArea;
