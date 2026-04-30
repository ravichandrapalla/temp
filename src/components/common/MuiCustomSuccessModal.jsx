import { Snackbar } from "@mui/material";
import { useEffect, useState } from "react";
import MuiAlert from "@mui/material/Alert";

const MuiCustomSuccessModal = ({ message }) => {
  const { msgHeader, msg, msgType } = message;

  const [open, setOpen] = useState(true);
  useEffect(() => {
    if (message) {
      setOpen(true);
    } else {
      setOpen(false);
    }
  }, [message]);
  return (
    <Snackbar
      open={open}
      autoHideDuration={3000}
      onClose={() => {
        setOpen(false);
        // setmessage("");
      }}
      anchorOrigin={{ vertical: "top", horizontal: "center" }}
    >
      <MuiAlert elevation={6} variant="filled">
        {msg}
      </MuiAlert>
    </Snackbar>
  );
};
export default MuiCustomSuccessModal;
