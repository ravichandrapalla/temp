import React, { createContext, useContext, useState } from "react";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";

const SnackbarContext = createContext();

export function SnackbarProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [type, setType] = useState("success"); // 'success', 'error', 'info', 'warning'

  const showSnackbar = (message, type = "success") => {
    setMessage(message);
    setType(type);
    setOpen(true);
  };

  const hideSnackbar = () => {
    setOpen(false);
  };

  const value = {
    showSnackbar,
    hideSnackbar,
    open,
    message,
    type,
  };

  return (
    <SnackbarContext.Provider value={value}>
      <Snackbar open={open} autoHideDuration={6000} onClose={hideSnackbar}>
        <Alert severity={type}>{message}</Alert>
      </Snackbar>
      {children}
    </SnackbarContext.Provider>
  );
}

export const useSnackbar = () => useContext(SnackbarContext);
