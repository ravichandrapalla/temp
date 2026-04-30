import {
  Box,
  Button,
  Dialog,
  DialogContent,
  Icon,
  Typography,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import clsx from "clsx";
import { useEffect, useState } from "react";
import Lottie from "lottie-react";
import ErrorAnimation from "../../animations/error.json";

// import RadiatingBorder from "./RadiatingBorder";

const AppModal = ({ open = true, onClose, type = "error", message }) => {
  const { header, body, buttonCode } = message.message;
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const isSuccessNow = () => {
      const { buttonCode: btnCode } = message.message;

      if (btnCode === 0 || btnCode === 1 || btnCode === 2) return false;
      return true;
    };

    setIsSuccess(isSuccessNow);
  }, [message]);

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogContent
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          borderRadius: "20px solid gray",
        }}
      >
        <Box sx={{ width: "8rem" }}>
          {/* {isSuccess ? (
            <CheckCircleIcon
              sx={{ height: "60px", width: "60px" }}
              color="primary"
            />
          ) : (
            <CancelIcon sx={{ height: "60px", width: "60px" }} color="error" />
          )} */}

          {/* <CancelIcon sx={{ height: "60px", width: "60px" }} color="error" /> */}
          <Lottie animationData={ErrorAnimation} loop={true} />
        </Box>
        <Typography variant="h5" gutterBottom>
          {header}
        </Typography>
        <Typography
          variant="body2"
          color="textSecondary"
          sx={{ marginBottom: "1rem", fontSize: "1rem", textAlign: "center" }}
        >
          {body}
        </Typography>
        {buttonCode === 0 && (
          <div className="w-[30%] flex items-center justify-center">
            <Button variant="contained" fullWidth onClick={onClose}>
              Ok
            </Button>
          </div>
        )}
        {buttonCode === 1 && (
          <div className="w-[90%] flex items-center justify-between space-x-8">
            <Button variant="contained" fullWidth onClick={onClose}>
              Ok
            </Button>
            <Button
              variant="outlined"
              fullWidth
              onClick={onClose}
              color="error"
            >
              Cancel
            </Button>
          </div>
        )}
        {buttonCode === 2 && (
          <div className="w-[90%] flex items-center justify-between space-x-8">
            <Button
              variant="contained"
              fullWidth
              onClick={onClose}
              color="primary"
            >
              Yes
            </Button>
            <Button
              variant="contained"
              fullWidth
              onClick={onClose}
              color="warning"
            >
              No
            </Button>
            <Button
              variant="outlined"
              fullWidth
              onClick={onClose}
              color="error"
            >
              Cancel
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
export default AppModal;
