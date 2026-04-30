import React, { createContext, useContext, useState } from "react";
import {
  Modal,
  Box,
  IconButton,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Button,
  Stack,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

// ---------- Context ----------
const DrillDownContext = createContext(null);

// ---------- Provider ----------
export function DrillDownProvider({ children }) {
  const [stack, setStack] = useState([]);

  const setRoot = (item) => setStack([item]);
  const push = (item) => setStack((prev) => [...prev, item]);
  const pop = () => setStack((prev) => prev.slice(0, -1));
  const closeAllModals = () =>
    setStack((prev) => (prev.length > 0 ? [prev[0]] : []));
  const clearAll = () => setStack([]);

  const value = {
    stack,
    setRoot,
    push,
    pop,
    closeAllModals,
    clearAll,
    setStack,
  };

  return (
    <DrillDownContext.Provider value={value}>
      {children}
    </DrillDownContext.Provider>
  );
}

// ---------- Hook ----------
export function useDrillDown() {
  const context = useContext(DrillDownContext);
  if (!context) {
    throw new Error("useDrillDown must be used inside DrillDownProvider");
  }
  return context;
}
