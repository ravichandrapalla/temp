import React, {
  useRef,
  useCallback,
  useImperativeHandle,
  forwardRef,
  memo,
} from "react";
import { Controller, useFormContext } from "react-hook-form";
import TextField from "@mui/material/TextField";
import Box from "@mui/material/Box";
import { number } from "yup";

const FormTextField = memo(
  forwardRef(
    (
      {
        name,
        label,
        debounce = false,
        type = "text",
        disabled = false,
        delay = 400,
        width = "100%",
        height = "45px",
        responsive = true,
        automationMode = false,
        onScanComplete,
        max = 0,
        needCapital = false,
        itemProps, // Accept itemProps for grid layout
        ...props
      },
      ref
    ) => {
      const debounceTimer = useRef();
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
          if (!field?.onChange) return;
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
          if (onScanComplete) onScanComplete(field.value);
          field.onChange("");
          requestAnimationFrame(() => inputRef.current?.focus());
        }
      };

      return (
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <div className="h-20" style={itemProps}>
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
                <TextField
                  {...field}
                  inputRef={inputRef}
                  label={label}
                  value={field.value ?? ""}
                  onChange={(e) => {
                    if (!needCapital && type !== "number") {
                      field.onChange(e.target.value.trim());
                      return;
                    }
                    if (type === "number" && max) {
                      if (e.target.value > max) {
                        e.target.value = max;
                        return;
                      }
                    }
                    field.onChange(e.target.value.toUpperCase().trim());
                  }}
                  onFocus={(e) => e.target.select()}
                  onKeyDown={(e) => handleKeyDown(e, field)}
                  error={!!errors?.[name]}
                  helperText={errors?.[name]?.message || ""}
                  type={type}
                  disabled={disabled}
                  size="small"
                  variant="outlined"
                  fullWidth
                  margin="dense"
                  {...props}
                />
              </Box>
            </div>
          )}
        />
      );
    }
  )
);

export default FormTextField;
