import React from "react";
import { TextField, MenuItem, InputAdornment } from "@mui/material";

const CustomDropdown = React.memo(
  ({
    label,
    name,
    register,
    errors,
    disable = false,
    options = [],
    helperText = "",
    icon: Icon,
    iconPosition = "start",
    ...props
  }) => {
    return (
      <TextField
        fullWidth
        size="small"
        label={label}
        variant="outlined"
        select
        sx={{ mb: 4 }}
        {...register(name)}
        error={!!errors[name]}
        helperText={errors[name]?.message || helperText}
        disabled={disable}
        SelectProps={{
          displayEmpty: true,
          renderValue: (selected) => {
            if (!selected || selected === "") {
              return "";
            }
            return selected;
          },
        }}
        InputProps={{
          ...(Icon && {
            [`${iconPosition}Adornment`]: (
              <InputAdornment position={iconPosition}>
                <Icon
                  style={{
                    width: 18,
                    height: 18,
                    color: errors[name] ? "#d32f2f" : "rgba(0, 0, 0, 0.54)",
                  }}
                />
              </InputAdornment>
            ),
          }),
        }}
        {...props}
      >
        {options.map((option, index) => (
          <MenuItem key={index} value={option}>
            {option}
          </MenuItem>
        ))}
      </TextField>
    );
  }
);

export default CustomDropdown;
