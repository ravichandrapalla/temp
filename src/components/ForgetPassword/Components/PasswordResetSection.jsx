import React from "react";
import { Alert, Box, Typography } from "@mui/material";
import CustomTextField from "./CustomTextField";
import { KeyRound, Lock, User } from "lucide-react";
import { useWatch } from "react-hook-form";

const PasswordResetSection = ({
  register,
  errors,
  control,
  verificationResult,
  passwordResetResult,
}) => {
  const watchedValues = useWatch({
    control,
    defaultValue: {
      targetStaffNo: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Get alert severity
  const alertSeverity = passwordResetResult?.status;

  return (
    <Box
      sx={{
        pt: 4,
        pb: 3,
        px: 4,
        border: "1px solid #367f5780",
        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
        borderRadius: 1,
        height: "100%",
        transition: "all 0.3s ease",
      }}
    >
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="subtitle1"
          sx={{ fontWeight: 600, color: "#1e293b", lineHeight: 1 }}
        >
          Set User Password
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Set new password for target user
        </Typography>
      </Box>

      <CustomTextField
        label="Target Staff No"
        name="targetStaffNo"
        register={register}
        errors={errors}
        icon={User}
        type="number"
        maxLength={8}
        helperText={"Enter 6-8 digit Target Staff Number"}
        disable={verificationResult?.status !== "success"}
        fieldError={errors.targetStaffNo}
      />

      <CustomTextField
        label="New Password"
        name="newPassword"
        type="password"
        register={register}
        errors={errors}
        helperText={
          "6 character includes Upper case, lower case, Number, & special character"
        }
        icon={KeyRound}
        disable={
          !watchedValues.targetStaffNo ||
          !!errors.targetStaffNo ||
          passwordResetResult?.status
        }
        fieldError={errors.newPassword}
      />

      <CustomTextField
        label="Confirm Password"
        name="confirmPassword"
        type="password"
        register={register}
        errors={errors}
        helperText={"Re-enter new password"}
        icon={Lock}
        disable={!watchedValues.newPassword || !!errors.newPassword}
        fieldError={errors.confirmPassword}
      />
      {passwordResetResult?.status && (
        <Box sx={{ mb: 2 }}>
          <Alert severity={passwordResetResult?.status}>
            {passwordResetResult?.message}
          </Alert>
        </Box>
      )}
    </Box>
  );
};

export default PasswordResetSection;
