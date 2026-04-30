import * as yup from "yup";

export const forgetPasswordSchema = yup.object().shape({
  sbu: yup.string().required("Select SBU is required"),

  loggedInStaffNo: yup
    .string()
    .required("Staff number is required")
    .matches(/^[0-9]{6,8}$/, "Staff number must be 6-8 digits only"),

  loggedInPassword: yup
    .string()
    .required("Your password is required")
    .min(8, "Password must be at least 8 characters")
    .max(10, "Password must be at max 10 characters")
    .matches(/[a-z]/, "Must contain at least one lowercase letter")
    .matches(/[A-Z]/, "Must contain at least one uppercase letter")
    .matches(/[0-9]/, "Must contain at least one number")
    .matches(
      /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
      "Must contain at least one special character"
    ),

  targetStaffNo: yup
    .string()
    .required("Target staff number is required")
    .matches(/^[0-9]{6,8}$/, "Target staff number must be 6-8 digits only"),

  newPassword: yup
    .string()
    .required("New password is required")
    .min(8, "Password must be at least 8 characters")
    .max(10, "Password must be at max 10 characters")
    .matches(/[a-z]/, "Must contain at least one lowercase letter")
    .matches(/[A-Z]/, "Must contain at least one uppercase letter")
    .matches(/[0-9]/, "Must contain at least one number")
    .matches(
      /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
      "Must contain at least one special character"
    ),

  confirmPassword: yup
    .string()
    .required("Please confirm your password")
    .oneOf([yup.ref("newPassword")], "Passwords must match"),
});
