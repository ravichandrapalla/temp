import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  IconButton,
  Paper,
} from "@mui/material";
import { Trash2 } from "lucide-react";
import React from "react";

const FaultObservationTable = ({ rows, onObservationChange, onDelete }) => {
  return (
    <TableContainer
      component={Paper}
      sx={{
        mt: 4,
        maxHeight: 240,
        overflowY: "auto",
      }}
    >
      <Table stickyHeader size="small">
        <TableHead>
          <TableRow sx={{ background: "#e7e7e7" }}>
            <TableCell width="10%" sx={{ background: "#e7e7e7" }}>
              <b>Fault Code</b>
            </TableCell>
            <TableCell width="30%" sx={{ background: "#e7e7e7" }}>
              <b>Description</b>
            </TableCell>
            <TableCell width="45%" sx={{ background: "#e7e7e7" }}>
              <b>Observation *</b>
            </TableCell>
            <TableCell
              width="15%"
              align="center"
              sx={{ background: "#e7e7e7" }}
            >
              <b>Action</b>
            </TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {/* 🔥 No Data State */}
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} align="center">
                No data found
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => (
              <TableRow key={row.FC} hover>
                <TableCell>{row.FC}</TableCell>

                <TableCell>{row.desp}</TableCell>

                <TableCell>
                  <TextField
                    fullWidth
                    size="small"
                    value={row.observation}
                    onChange={(e) =>
                      onObservationChange(row.FC, e.target.value)
                    }
                    error={!row.observation.trim()}
                    helperText={
                      !row.observation.trim() ? "Observation is required" : ""
                    }
                  />
                </TableCell>

                <TableCell align="center">
                  <IconButton color="error" onClick={() => onDelete(row.FC)}>
                    <Trash2 size={18} />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default React.memo(FaultObservationTable);
