import React from "react";
import { Card, Box } from "@mui/material";
import ForgetPasswordHeader from "./ForgetPasswordHeader";

const MainLayoutContainer = React.memo(({ children }) => {
  return (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#f5f5f5",
        p: 2,
        overflow: "auto",
      }}
    >
      <Card
        className="border border-[#367f5780]"
        sx={{
          maxWidth: 1200,
          width: "100%",
          p: 5,
          borderRadius: 2,
          boxShadow: "0px 0px 5px 5px #367f5780",
          my: "auto",
        }}
      >
        <ForgetPasswordHeader />
        {children}
      </Card>
    </Box>
  );
});

export default MainLayoutContainer;
