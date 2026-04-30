// src/components/Safe.jsx
import React, { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
// import { DotLottiePlayer } from "@lottiefiles/dotlottie-react";
import { Backdrop, Box, Typography, Button, Paper } from "@mui/material";
import {
  Refresh as RefreshIcon,
  Error as ErrorIcon,
  BugReport as BugIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

// Put your .lottie file in public/lottie/loader.lottie
const Loader = ({ text = "Loading..." }) => (
  <Backdrop
    open
    sx={{
      zIndex: 9999,
      backdropFilter: "blur(12px)",
      background: "rgba(255,255,255,0.9)",
    }}
  >
    <Box textAlign="center">
      {/* <DotLottiePlayer
        src="/lottie/loader.lottie"
        autoplay
        loop
        style={{ width: 120, height: 120 }}
      /> */}
      <Error />
      <Typography variant="h6" mt={2}>
        {text}
      </Typography>
    </Box>
  </Backdrop>
);

const ErrorScreen = ({ error, resetErrorBoundary }) => (
  <Backdrop
    open
    sx={{
      zIndex: 9999,
      backdropFilter: "blur(12px)",
      background: "rgba(0,0,0,0.8)",
    }}
  >
    <Paper sx={{ p: 5, maxWidth: "70%", textAlign: "center" }}>
      <BugIcon sx={{ fontSize: 70, color: "error.main" }} />
      <Typography variant="h5" color="error" gutterBottom>
        Something broke
      </Typography>

      <Box
        bgcolor="#000"
        color="#fff"
        p={2}
        borderRadius={1}
        textAlign="left"
        my={2}
        fontSize="0.85rem"
        overflow="auto"
        maxHeight="70%"
      >
        <strong>{error.message}</strong>
        <br />
        <br />
        {error.stack?.split("\n").slice(0, 10).join("\n")}
      </Box>

      <Box mt={3} gap={2} display="flex" justifyContent="center">
        <Button
          variant="contained"
          startIcon={<RefreshIcon />}
          onClick={resetErrorBoundary}
        >
          Try Again
        </Button>
        <Button variant="outlined" onClick={() => (window.location.href = "/")}>
          Go Home
        </Button>
      </Box>
    </Paper>
  </Backdrop>
);

const SafeError = ({ children, loadingText }) => {
  const navigate = useNavigate();
  return (
    <ErrorBoundary
      FallbackComponent={ErrorScreen}
      onError={(error, info) => console.error("Safe caught →", error, info)}
      //   onReset={() => window.location.reload()}
      onReset={() => {
        navigate(-1);
      }}
    >
      <Suspense fallback={<Loader text={loadingText} />}>{children}</Suspense>
    </ErrorBoundary>
  );
};

export default SafeError;
