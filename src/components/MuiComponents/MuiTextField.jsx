import { TextField } from "@mui/material";
import { forwardRef, useImperativeHandle, useRef } from "react";

const CustomTextField = forwardRef((props, ref) => {
  const inputRef = useRef(null);

  useImperativeHandle(ref, () => ({
    focus: () => {
      inputRef.current?.focus();
    },
    blur: () => {
      inputRef.current?.blur();
    },
  }));

  return (
    <TextField
      {...props}
      inputRef={inputRef} // Pass the ref to the TextField
    />
  );
});
export default CustomTextField;
