import React, { useEffect } from "react";
import { Alert, Box, Typography, CircularProgress } from "@mui/material";
import CustomDropdown from "./CustomDropdown";
import CustomTextField from "./CustomTextField";
import { BriefcaseBusiness, Lock, User } from "lucide-react";
import { useWatch } from "react-hook-form";

const VerificationSection = ({
  register,
  errors,
  control,
  sbuOptions = [],
  isVerifying,
  verificationResult,
}) => {
  // Watch all fields at once to ensure they're all tracked
  const watchedValues = useWatch({
    control,
    defaultValue: {
      sbu: "",
      loggedInStaffNo: "",
      loggedInPassword: "",
    },
  });

  // Determine if fields should be disabled
  const isVerificationSuccess = verificationResult?.status === "success";

  // Show alert only when verifying OR when we have a result with a message
  const showAlert = isVerifying || verificationResult?.message;

  // Get alert severity
  const alertSeverity = isVerifying ? "info" : verificationResult?.status;

  // Get alert message
  const alertMessage = isVerifying
    ? "Verifying your credentials..."
    : verificationResult?.message;

  // If verification is successful, disable all fields in this section
  const isSectionDisabled = isVerificationSuccess;

  return (
    <Box
      sx={{
        pt: 4,
        pb: 3,
        px: 4,
        border: "1px solid #367f5780",
        boxShadow:
          verificationResult?.status === "success"
            ? "0 4px 20px rgba(0,255,0,0.2)"
            : verificationResult?.status === "error"
            ? "0 4px 20px rgba(255,0,0,0.1)"
            : "0 4px 10px rgba(0,0,0,0.1)",
        borderRadius: 1,
        height: "100%",
        opacity: isSectionDisabled ? 0.9 : 1,
        transition: "all 0.3s ease",
      }}
    >
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="subtitle1"
          sx={{ fontWeight: 600, color: "#1e293b", lineHeight: 1 }}
        >
          Your Verification
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Verify your credentials
        </Typography>
      </Box>

      <CustomDropdown
        label="Select SBU"
        name="sbu"
        register={register}
        errors={errors}
        options={sbuOptions}
        icon={BriefcaseBusiness}
        helperText="Choose your SBU Unit"
        value={watchedValues.sbu}
        disable={isSectionDisabled}
      />

      <CustomTextField
        label="Your Staff No"
        name="loggedInStaffNo"
        register={register}
        errors={errors}
        icon={User}
        type="number"
        maxLength={8}
        helperText="Enter 6-8 digit Staff Number"
        disable={!watchedValues.sbu || isSectionDisabled}
        fieldError={errors.loggedInStaffNo}
      />

      <CustomTextField
        label="Your Password"
        name="loggedInPassword"
        type="password"
        register={register}
        errors={errors}
        icon={Lock}
        helperText="Enter your password"
        fieldError={errors.loggedInPassword}
        disable={
          !watchedValues.loggedInStaffNo ||
          !!errors.loggedInStaffNo ||
          isSectionDisabled
        }
      />

      {/* Show alert only when needed */}
      {showAlert && (
        <Box sx={{ mb: 2 }}>
          <Alert
            severity={alertSeverity}
            icon={isVerifying ? <CircularProgress size={18} /> : undefined}
          >
            {alertMessage}
          </Alert>
        </Box>
      )}
    </Box>
  );
};
export default VerificationSection;
