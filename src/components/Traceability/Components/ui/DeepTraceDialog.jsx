//The reusable dialog used for both OSD and SMFIGRefNo drilldowns. It accepts sections as raw Data arrays (BEL details, OEM, IGQA, tests), and renders them stacked with optional actions.

import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import OperatorDetailsTable from "./OperatorDetailTable";
import OperationDetailsTable from "./OperationDetailsTable";

export default function DeepTraceDialog({
  open,
  title,
  sections = [],
  onClose,
  onSMFIGRefClick,
}) {
  console.log("getting pros -->", title, sections);
  return (
    <Dialog fullWidth maxWidth="xl" open={open} onClose={onClose}>
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between" }}>
        {sections?.[0]?.configReqNo || title}
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 2 }}>
        {/* {sections.map((sec, index) => (
          <Paper key={index} sx={{ p: 2, mb: 3 }}>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              {sec.title}
            </Typography>

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {sec.headers.map((h, i) => (
                      <TableCell
                        key={i}
                        sx={{ bgcolor: "#1976d2", color: "white" }}
                      >
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {sec?.rows?.map((row, ri) => (
                    <TableRow key={ri}>
                      {row.map((cell, ci) => (
                        <TableCell key={ci}>{cell}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        ))} */}
        {sections?.[0]?.rows?.length > 0 && title.includes("OSD") ? (
          <OperationDetailsTable
            rows={sections?.[0]?.rows}
            onSMFIGRefClick={onSMFIGRefClick}
          />
        ) : (
          <OperatorDetailsTable rows={sections?.[0]?.rows} />
        )}

        {/* {sections?.[0]?.rows?.length > 0 && (
          <OperatorDetailsTable rows={sections?.[0]?.rows} />
        )} */}
        {/* // {sections?.[0]?.rows?.length > 0 && (
          
        // )} */}
      </DialogContent>
    </Dialog>
  );
}
