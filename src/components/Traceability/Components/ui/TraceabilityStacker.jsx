import React, { useState, useCallback } from "react";
import {
  Box,
  Paper,
  Breadcrumbs,
  Link as MuiLink,
  Typography,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";

// -----------------------------------------------
// Reusable Trace Table (example implementation)
// Replace this with your real table / DataGrid
// -----------------------------------------------
function MockTable({ title, filter, onDrillDown }) {
  // Fake data – in real app you would fetch based on filter
  const getRows = () => {
    if (filter.level === "batch") {
      return [
        { id: "M001", name: "Steel coil 1.2mm", type: "Raw material" },
        { id: "M002", name: "Aluminium sheet", type: "Raw material" },
        { id: "M003", name: "Paint batch X7", type: "Coating" },
      ];
    }
    if (filter.level === "material") {
      return [
        { id: "P001", name: "Cutting operation", date: "2026-01-15" },
        { id: "P002", name: "Welding step A", date: "2026-01-16" },
        { id: "P003", name: "Painting", date: "2026-01-20" },
      ];
    }
    return [
      {
        id: "B001",
        name: "Product A-2026-001",
        qty: 1200,
        status: "Completed",
      },
      {
        id: "B002",
        name: "Product A-2026-002",
        qty: 850,
        status: "In progress",
      },
      { id: "B003", name: "Product B-2026-001", qty: 450, status: "Completed" },
    ];
  };

  const rows = getRows();

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name / Operation</TableCell>
              {filter.level === "root" && <TableCell>Quantity</TableCell>}
              {filter.level === "root" && <TableCell>Status</TableCell>}
              <TableCell align="right">Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow
                key={row.id}
                hover
                sx={{
                  cursor: "pointer",
                  "&:hover": { backgroundColor: "#f5f5f5" },
                }}
                onClick={() => {
                  // Example drill-down logic
                  let nextFilter;
                  if (filter.level === "root") {
                    nextFilter = { level: "batch", batchId: row.id };
                  } else if (filter.level === "batch") {
                    nextFilter = { level: "material", materialId: row.id };
                  }
                  if (nextFilter) onDrillDown(nextFilter);
                }}
              >
                <TableCell>{row.id}</TableCell>
                <TableCell>{row.name}</TableCell>
                {filter.level === "root" && <TableCell>{row.qty}</TableCell>}
                {filter.level === "root" && <TableCell>{row.status}</TableCell>}
                <TableCell align="right">
                  <MuiLink component="button" underline="hover">
                    View details ?
                  </MuiLink>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

// -----------------------------------------------
// Main Stacked Traceability View
// -----------------------------------------------
function TraceabilityStack() {
  const [stack, setStack] = useState([
    {
      id: "root-" + Date.now(),
      title: "Finished Goods / Batches",
      filter: { level: "root" },
    },
  ]);

  const pushLevel = useCallback((newFilter) => {
    const newTitle =
      newFilter.level === "batch"
        ? `Batch ${newFilter.batchId || "??"} – Components`
        : newFilter.level === "material"
        ? `Material ${newFilter.materialId || "??"} – Process steps`
        : "Overview";

    const newLevel = {
      id: "l-" + Date.now() + Math.random().toString(36).slice(2, 8),
      title: newTitle,
      filter: newFilter,
    };

    setStack((prev) => [...prev, newLevel]);
  }, []);

  const popLevel = useCallback(() => {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const goToLevel = useCallback((index) => {
    setStack((prev) => prev.slice(0, index + 1));
  }, []);

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        // bgcolor: "#f8f9fa",
        overflow: "hidden",
      }}
    >
      {/* Breadcrumbs */}
      <Paper elevation={2} sx={{ p: 1.5, borderRadius: 0 }}>
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="traceability breadcrumb"
        >
          {stack.map((level, idx) => {
            const isLast = idx === stack.length - 1;
            return isLast ? (
              <Typography
                key={level.id}
                color="text.primary"
                fontWeight="medium"
              >
                {level.title}
              </Typography>
            ) : (
              <MuiLink
                key={level.id}
                underline="hover"
                color="inherit"
                sx={{ cursor: "pointer" }}
                onClick={() => goToLevel(idx)}
              >
                {level.title}
              </MuiLink>
            );
          })}
        </Breadcrumbs>
      </Paper>

      {/* Stacked tables area */}
      <Box sx={{ flex: 1, position: "relative", overflow: "hidden" }}>
        {stack.map((level, idx) => {
          const isTop = idx === stack.length - 1;
          const depth = stack.length - 1 - idx;

          return (
            <Paper
              key={level.id}
              elevation={isTop ? 12 : 1}
              sx={{
                position: "absolute",
                inset: 0,
                m: depth * 2.5,
                borderRadius: isTop ? 3 : 2,
                overflow: "hidden",
                transition: "all 0.4s ease",
                // transform: isTop ? "scale(1)" : "scale(0.9)",
                // opacity: isTop ? 1 : 0.45 + depth * 0.08,
                pointerEvents: isTop ? "auto" : "none",
                zIndex: idx,
                // backgroundColor: isTop ? "#ffffff" : "#f0f0f5",

                // Dull / behind-modal effect for background layers
                // "&::after": !isTop && {
                //   content: '""',
                //   position: "absolute",
                //   inset: 0,
                //   background: "rgba(30, 30, 60, 0.48)",
                //   pointerEvents: "none",
                //   zIndex: 1,
                // },
              }}
            >
              {/* Close button */}
              {idx > 0 && (
                <IconButton
                  size="small"
                  onClick={popLevel}
                  sx={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    zIndex: 10,
                    bgcolor: "background.paper",
                    boxShadow: 1,
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              )}

              <MockTable
                title={level.title}
                filter={level.filter}
                onDrillDown={pushLevel}
              />
            </Paper>
          );
        })}
      </Box>
    </Box>
  );
}
export default TraceabilityStack;

// -----------------------------------------------
// Example usage – just drop this into your app
// -----------------------------------------------
// export default function ManufacturingTraceability() {
//   return <TraceabilityStack />;
// }
