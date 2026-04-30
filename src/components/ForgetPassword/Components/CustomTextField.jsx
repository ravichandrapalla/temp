import React, { useState } from "react";
import { TextField, InputAdornment, styled } from "@mui/material";
import { Eye, EyeOff } from "lucide-react";
const StyledIcon = styled("div")({
  display: "flex",
  alignItems: "center",
  "& svg": {
    width: "16px",
    height: "16px",
  },
});
const CustomTextField = ({
  label,
  name,
  register,
  helperText = "",
  errors,
  fieldError, // Add this prop
  type = "text",
  icon: Icon,
  iconPosition = "start",
  maxLength,
  disable = false,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);

  // Use fieldError if provided, otherwise get from errors object
  const error = fieldError || errors?.[name];

  // Handle number input to prevent exceeding maxLength
  const handleNumberInput = (e) => {
    if (type === "number" && maxLength) {
      const value = e.target.value;
      if (value.length > maxLength) {
        e.target.value = value.slice(0, maxLength);
      }
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <TextField
      fullWidth
      size="small"
      label={label}
      type={type === "password" ? (showPassword ? "text" : "password") : type}
      variant="outlined"
      sx={{ mb: 4 }}
      {...register(name)}
      error={!!error}
      helperText={error?.message || helperText}
      disabled={disable}
      InputProps={{
        ...(Icon && {
          [`${iconPosition}Adornment`]: (
            <InputAdornment position={iconPosition}>
              <StyledIcon>
                <Icon
                  style={{
                    color: error ? "#d32f2f" : "rgba(0, 0, 0, 0.54)",
                  }}
                />
              </StyledIcon>
            </InputAdornment>
          ),
        }),
        endAdornment: type === "password" && (
          <InputAdornment position="end">
            <StyledIcon onClick={togglePasswordVisibility}>
              {showPassword ? (
                <EyeOff
                  style={{
                    color: error ? "#d32f2f" : "rgba(0, 0, 0, 0.54)",
                  }}
                />
              ) : (
                <Eye
                  style={{
                    color: error ? "#d32f2f" : "rgba(0, 0, 0, 0.54)",
                  }}
                />
              )}
            </StyledIcon>
          </InputAdornment>
        ),
        inputProps: {
          maxLength: type === "number" ? maxLength : undefined,
          ...(type === "number" && {
            onInput: handleNumberInput,
          }),
        },
      }}
      {...props}
    />
  );
};
export default CustomTextField;
