import React from "react";
import { Modal, Box, Stack, IconButton, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useDrillDown } from "./DrillDownProvider";
import { DrillDownTable } from "./DrillDownTable";

export function DrillDownStackRenderer() {
  const { stack, pop } = useDrillDown();

  if (stack.length === 0) return null;

  const baseItem = stack[0];
  const nestedItems = stack.slice(1);

  return (
    <>
      {/* Base table (shown directly on the page) */}
      <Box sx={{ p: 3, maxWidth: 1400, mx: "auto", mt: 4 }}>
        <DrillDownTable item={baseItem} depth={0} />
      </Box>

      {/* Nested levels → each in a modal */}
      {nestedItems.map((item, index) => (
        <Modal
          key={index}
          open={true}
          onClose={pop}
          closeAfterTransition
          sx={{ zIndex: 1300 + index + 1 }}
        >
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: { xs: "95%", sm: "90%", md: "85%", lg: "80%" },
              maxWidth: 1400,
              maxHeight: "90vh",
              bgcolor: "background.paper",
              boxShadow: 24,
              p: 4,
              borderRadius: 2,
              overflow: "auto",
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
            >
              {item.title && <Typography variant="h5">{item.title}</Typography>}
              <IconButton onClick={pop}>
                <CloseIcon />
              </IconButton>
            </Stack>
            <DrillDownTable item={item} depth={index + 1} />
          </Box>
        </Modal>
      ))}
    </>
  );
}
