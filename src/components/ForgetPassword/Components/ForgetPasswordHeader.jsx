import React from "react";
import { Box, Typography } from "@mui/material";

const ForgetPasswordHeader = React.memo(() => {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" sx={{ fontWeight: 700, color: "#1e293b" }}>
        Forget Password
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Reset password for another user
      </Typography>
    </Box>
  );
});

ForgetPasswordHeader.displayName = "ForgetPasswordHeader";
export default ForgetPasswordHeader;
