import React, { useEffect, useState } from "react";
import Modal from "@mui/material/Modal";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

const CustomModal = ({
  header,
  body,
  buttonCode,
  clearPopupData,
  popupMsg,
  msgType = "info",
}) => {
  const [open, setOpen] = useState(true);
  const [message, setMessage] = useState({ header, body, buttonCode });
  useEffect(() => {
    setMessage({ header, body, buttonCode });
    setOpen(true);
  }, [popupMsg]);

  const handleClose = () => {
    setOpen(false);
    setMessage({ header: "", body: "", buttonCode: "" });
    clearPopupData;
  };

  const handleButtonClick = () => {
    handleClose();
  };

  return (
    <div>
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
      >
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "600px",
            backgroundColor: "#fff",
            border: "2px solid #fff",
            boxShadow: 24,
            padding: "20px",
            borderRadius: "1rem",
            display: "flex",
            flexDirection: "column",
            rowGap: "1rem",
            justifyContent: "center",
            alignItems: "center",
            flexWrap: "nowrap",
          }}
        >
          <Typography id="modal-title" variant="h6" component="h2">
            {header}
          </Typography>
          <Typography id="modal-description" variant="h6" component="h2">
            {message?.body}
          </Typography>
          <div className="flex justify-around">
            {buttonCode === 0 && (
              <Button
                variant="contained"
                color="primary"
                onClick={handleButtonClick}
              >
                Ok
              </Button>
            )}
            {buttonCode === 1 && (
              <div className="flex space-x-8 justify-between w-full">
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleButtonClick}
                >
                  Ok
                </Button>
                <Button className="bg-red-800" onClick={handleButtonClick}>
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CustomModal;
