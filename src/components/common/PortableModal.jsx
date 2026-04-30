import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Box,
  CircularProgress,
} from "@mui/material";
import {
  Close as CloseIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
} from "@mui/icons-material";
import GetButtons from "./ModalButtons";

let resolvePromise;
let isOpen = false;

const statusConfig = {
  success: { icon: SuccessIcon, color: "#4caf50" },
  error: { icon: ErrorIcon, color: "#f44336" },
  failure: { icon: ErrorIcon, color: "#f44336" },
  warning: { icon: WarningIcon, color: "#ff9800" },
  loading: { icon: CircularProgress, color: "#1976d2", size: 24 },
  info: { icon: InfoIcon, color: "#2196f3" },
};

const Modal = () => {
  const [config, setConfig] = React.useState({
    open: false,
    header: "",
    msg: "",
    footer: null,
    onClose: () => {},
    status: "info", // default
  });

  const handleClose = () => {
    if (isOpen) {
      isOpen = false;
      setConfig((prev) => ({ ...prev, open: false }));
      config.onClose?.();
      if (resolvePromise) resolvePromise();
    }
  };

  React.useEffect(() => {
    window.modal = {
      show: (options) => {
        return new Promise((resolve) => {
          resolvePromise = resolve;
          isOpen = true;
          setConfig({
            open: true,
            header: options.header || "",
            msg: options.msg || "",
            footer: options.footer || null,
            onClose: options.onClose || (() => {}),
            status: (options.status || "info").toLowerCase(),
          });
        });
      },
      close: handleClose,
    };
  }, []);

  const StatusIconComponent = statusConfig[config.status]?.icon || InfoIcon;
  const iconColor = statusConfig[config.status]?.color || "#2196f3";
  const iconSize = config.status === "loading" ? statusConfig.loading.size : 28;

  return (
    <Dialog
      open={config.open}
      onClose={handleClose}
      PaperProps={{ sx: { minWidth: { xs: "90%", sm: 400 }, maxWidth: 600 } }}
    >
      {/* Header with Status Icon */}
      {config.header && (
        <DialogTitle sx={{ m: 0, p: 2 }}>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
          >
            <Box display="flex" alignItems="center" gap={1.5}>
              {config.status !== "neutral" && (
                <StatusIconComponent
                  sx={{
                    color: iconColor,
                    fontSize: iconSize,
                    ...(config.status === "loading" && {
                      color: "primary.main",
                    }),
                  }}
                />
              )}
              <Typography variant="h6">{config.header}</Typography>
            </Box>
            {/* <IconButton aria-label="close" onClick={handleClose}>
              <CloseIcon />
            </IconButton> */}
          </Box>
        </DialogTitle>
      )}

      {/* Body */}
      <DialogContent dividers>
        {typeof config.msg === "string" ? (
          <Typography>{config.msg}</Typography>
        ) : (
          config.msg
        )}
      </DialogContent>

      {/* Footer */}
      {config.footer ? (
        <DialogActions>{config.footer}</DialogActions>
      ) : (
        <div className=" p-2 flex justify-end">
          <GetButtons btnCode={0} />
        </div>
      )}
    </Dialog>
  );
};

export default Modal;
