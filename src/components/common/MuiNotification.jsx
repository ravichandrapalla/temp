import React, { useEffect, useState } from "react";
import Button from "@mui/material/Button";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert"; // Import the Alert component

function MuiNotification({
  // open: openProp = true,
  message,
  severity = "success",
  anchorOrigin = { vertical: "top", horizontal: "center" },
}) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    if (message) {
      setOpen(true);
    } else {
      setOpen(false);
    }
  }, [message]);

  return (
    <div>
      <Snackbar
        open={open}
        autoHideDuration={3000}
        onClose={() => {
          setOpen(false);
          // setmessage("");
        }}
        anchorOrigin={anchorOrigin}
      >
        <MuiAlert elevation={6} variant="filled" severity={severity}>
          {message}
        </MuiAlert>
      </Snackbar>
    </div>
  );
}

export default MuiNotification;
