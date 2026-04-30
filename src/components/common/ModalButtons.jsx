import { Button } from "@mui/material";

const GetButtons = ({
  btnCode,
  onClose = () => {
    modal.close();
  },
  onSuccess = () => {},
  onFailure = () => {},
}) => {
  const handleSuccess = () => {
    onSuccess();
    onClose();
  };

  const handleFailure = () => {
    onClose();
    onFailure();
  };
  if (btnCode === 0) {
    return (
      <div>
        <Button variant="contained" fullWidth onClick={handleSuccess}>
          Ok
        </Button>
      </div>
    );
  } else if (btnCode === 1) {
    return (
      <div className="w-[90%] flex items-center justify-between space-x-8">
        <Button variant="contained" fullWidth onClick={handleSuccess}>
          Ok
        </Button>
        <Button variant="outlined" fullWidth onClick={onClose} color="error">
          Cancel
        </Button>
      </div>
    );
  } else if (btnCode === 2) {
    return (
      <div className="w-[90%] flex items-center justify-between space-x-8">
        <Button
          variant="contained"
          fullWidth
          onClick={handleSuccess}
          color="primary"
        >
          Yes
        </Button>
        <Button
          variant="contained"
          fullWidth
          onClick={handleFailure}
          color="warning"
        >
          No
        </Button>
        <Button variant="outlined" fullWidth onClick={onClose} color="error">
          Cancel
        </Button>
      </div>
    );
  }
};
export default GetButtons;

// const getDynamicButtons = (buttonCode) => {
//   //   const filteredButtonsFragment =   {buttonCode === 0 && (
//   //         )}
//   //         {buttonCode === 1 && (
//   //         )}
//   //         {buttonCode === 2 && (
//   //         )}
//   //   return();
// };
