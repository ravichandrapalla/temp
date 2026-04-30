import { Box } from "@mui/material";
import clsx from "clsx";
import React from "react";

/**
 * A reusable, responsive grid layout for form fields.
 * Children can define their own `gridColumn` / `gridRow` using the `itemProps` prop.
 */
const FormLayout = ({
  children,
  cols = 2,
  rows,
  gap = 2,
  className = "",
  columnGap = gap ? gap : 1,
  rowGap = gap ? gap : 1,
  responsive = true,
}) => {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: responsive
          ? {
              xs: "1fr",
              sm: `repeat(${Math.min(cols, 2)}, 1fr)`,
              md: `repeat(${cols}, 1fr)`,
            }
          : `repeat(${cols}, 1fr)`,
        gridTemplateRows: rows ? `repeat(${rows}, auto)` : "auto",
        gap: (theme) => theme.spacing(gap),
        alignItems: "start",
      }}
      className={clsx("w-full", className)}
    >
      {React.Children.map(children, (child) => {
        // if the child passes layout props, apply them
        if (child?.props?.itemProps) {
          return (
            <Box sx={{ ...child.props.itemProps }}>
              {React.cloneElement(child, { itemProps: undefined })}
            </Box>
          );
        }
        return child;
      })}
    </Box>
  );
};

export default FormLayout;
