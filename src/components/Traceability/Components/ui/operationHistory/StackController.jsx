import React, { useState } from "react";
import { Box, Paper, IconButton, Modal, Dialog } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

export default function StackController({ initialLayer, renderTable }) {
  const [stack, setStack] = useState([initialLayer]);

  const pushLayer = (layer) =>
    setStack((s) => [...s, { ...layer, id: Date.now() }]);

  const popLayer = () => setStack((s) => s.slice(0, s.length - 1));

  return (
    <Box sx={{ position: "relative", height: "100%" }}>
      {stack?.map((layer, index) => {
        const isFirst = index === 0;
        const depth = stack.length - 1 - index;
        const isTop = index === stack.length - 1;

        if (isFirst) {
          return (
            <Paper
              key={layer?.id || 0}
              sx={{
                // position: "absolute",
                inset: 0,
                zIndex: index + 1,
                display: isTop ? "block" : "none",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  bgcolor: "#1976d2",
                }}
              >
                {stack.length > 1 && (
                  <IconButton onClick={popLayer} sx={{ color: "#fff" }}>
                    <CloseIcon />
                  </IconButton>
                )}
              </Box>

              {renderTable(layer, { pushLayer, popLayer })}
            </Paper>
          );
        } else if (stack?.length > 1) {
          return (
            <Box>
              <Modal
                key={layer.id}
                open
                BackdropProps={{
                  sx: {
                    backgroundColor: "rgba(0,0,0,0.2)",
                  },
                }}
                onClose={popLayer}
              >
                <Box
                  sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    bgcolor: "transparent",
                    boxShadow: 24,

                    borderRadius: 2,
                    outline: "none",
                    minWidth: "80vw",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "flex-end",
                      bgcolor: "#1976d2",
                    }}
                  >
                    {stack.length > 1 && (
                      <IconButton onClick={popLayer} sx={{ color: "#fff" }}>
                        <CloseIcon />
                      </IconButton>
                    )}
                  </Box>

                  {renderTable(layer, { pushLayer, popLayer })}
                </Box>

                {/* <Paper
                key={layer?.id || 0}
                elevation={isTop ? 12 : 1}
                sx={{
                  position: "absolute",
                  inset: 0,
                  zIndex: index + 1,
                  m: depth * 2.5,
                  // display: isTop ? "block" : "none",
                  pointerEvents: isTop ? "auto" : "none",
                }}
              >
                
              </Paper> */}
              </Modal>
            </Box>
          );
        }
      })}
    </Box>
  );
}

{
  /* <Box sx={{ position: "relative", height: "70vh" }}>
      {stack?.map((layer, index) => {
        const isTop = index === stack.length - 1;

        return (
          <Paper
            key={layer?.id || 0}
            sx={{
              position: "absolute",
              inset: 0,
              zIndex: index + 1,
              display: isTop ? "block" : "none",
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                bgcolor: "#1976d2",
              }}
            >
              {stack.length > 1 && (
                <IconButton onClick={popLayer} sx={{ color: "#fff" }}>
                  <CloseIcon />
                </IconButton>
              )}
            </Box>

            {renderTable(layer, { pushLayer, popLayer })}
          </Paper>
        );
      })}
    </Box> */
}
