import React, { useCallback, useEffect, useState, useRef } from "react";
import { Box, Grid, Button } from "@mui/material";
import NavbarComponent from "../NavBar/NavbarComponent";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { forgetPasswordSchema } from "./Components/forgetPasswordSchema";
import VerificationSection from "./Components/VerificationSection";
import PasswordResetSection from "./Components/PasswordResetSection";
import MainLayoutContainer from "./Components/MainLayoutContainer";
import { ArrowBigLeft, ArrowLeft, Key, RefreshCcw } from "lucide-react";
import axios from "axios";
import { checkPasswordChangePermission } from "./Components/roleUtils";
import {
  getLoggedInUserRoles,
  getTargetstaffNoRoles,
  get_sbu_details_url,
  resetPassword,
} from "../../utils/url";
import GetButtons from "../common/ModalButtons";
import MuiCustomSuccessModal from "../common/MuiCustomSuccessModal";
import { useNavigate } from "react-router-dom";

// Custom debounce function
const useDebounce = (callback, delay) => {
  const timeoutRef = useRef(null);

  const debouncedCallback = useCallback(
    (...args) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        callback(...args);
      }, delay);
    },
    [callback, delay]
  );

  // Cleanup function
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedCallback;
};

const ForgetPassword = () => {
  // ---- State Variables
  const [sbuDetails, setSbuDetails] = useState([]);
  const [sbuID, setSbuID] = useState(null);
  const [sbuOptions, setSbuOptions] = useState([]);
  const [loggedInRole, setLoggedInRole] = useState([]);
  const [targetUserRole, setTargetUserRole] = useState([]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [passwordResetResult, setPasswordResetResult] = useState(null);

  const [successMessage, setSuccessMessage] = useState({});

  const navigate = useNavigate();

  // ----- UseForm
  const {
    register,
    handleSubmit,
    formState: { isValid, errors, isDirty },
    reset,
    clearErrors,
    control,
    watch,
    trigger,
    resetField,
  } = useForm({
    resolver: yupResolver(forgetPasswordSchema),
    mode: "onChange",
    defaultValues: {
      sbu: "",
      loggedInStaffNo: "",
      loggedInPassword: "",
      targetStaffNo: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const {
    sbu,
    loggedInStaffNo,
    loggedInPassword,
    targetStaffNo,
    newPassword,
    confirmPassword,
  } = watch();

  // API CALL FOR GETTING SBU DETAILS
  useEffect(() => {
    const getSBUDetails = async () => {
      try {
        const { data } = await axios.get(get_sbu_details_url);
        if (data.Status === "OK") {
          setSbuDetails(data.data);
          const value = data.data.map((i) => i.SbuName);
          setSbuOptions(value);
        }
      } catch (error) {
        const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={msgType} />,
        });
        setSbuOptions([]);
      }
    };

    getSBUDetails();
  }, []);

  // SET SBU ID WHEN SBU CHNAGES
  useEffect(() => {
    if (!sbu) return;
    const { SbuId } = sbuDetails.find((item) => item.SbuName == sbu);
    setSbuID(SbuId);
    resetField("loggedInStaffNo");
    resetField("loggedInPassword");
  }, [sbu]);

  // API call function
  const verifyUser = useCallback(
    async (sbu, staffNo, password) => {
      if (!sbu || !staffNo || !password) return;
      setIsVerifying(true);
      const payload = {
        sbuId: sbuID,
        staffNum: Number(staffNo),
        password: password,
      };

      try {
        const { data } = await axios.post(getLoggedInUserRoles, payload);

        if (data.Status === "OK" && data.valid === true) {
          setLoggedInRole(data.data);

          if (data.data.length === 1) {
            const userRole = data.data[0];

            // Check if role is OPERATOR or STQC (no permission)
            if (userRole.includes("Operator") || userRole.includes("STQC")) {
              setVerificationResult({
                status: "error",
                message: `${userRole} has no permission to change password`,
              });
            } else {
              setVerificationResult({
                status: "success",
                message: "Verification Success",
              });
            }
          } else {
            setVerificationResult({
              status: "success",
              message: "Verification Success",
            });
          }
        } else {
          setVerificationResult({
            status: "error",
            message: "Invalid Credentials",
          });
        }
      } catch (error) {
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      } finally {
        setIsVerifying(false);
      }
    },
    [sbuID]
  );

  // Create debounced of verifyLoggedInUser
  const debounceVerifyLoggedInUser = useDebounce(verifyUser, 500);

  // Trigger verification when password field changes
  useEffect(() => {
    const validateAndVerify = async () => {
      const isValid = await trigger("loggedInPassword");
      if (isValid) {
        debounceVerifyLoggedInUser(sbu, loggedInStaffNo, loggedInPassword);
      }
    };

    // Clear verification result when fields are empty
    if (!sbu || !loggedInStaffNo || !loggedInPassword) {
      setVerificationResult(null);
      return;
    }

    validateAndVerify();
  }, [loggedInPassword]);

  // Function to get Target user details
  const getTargetUserDetails = useCallback(async () => {
    if (!targetStaffNo) {
      setPasswordResetResult(null);
      setTargetUserRole([]);
      return;
    }
    const valid = await trigger("targetStaffNo");
    if (valid) {
      const payload = {
        StaffNo: Number(targetStaffNo),
        SbuId: sbuID,
      };

      try {
        const { data } = await axios.post(getTargetstaffNoRoles, payload);
        if (data.Status === "OK" && data.Valid) {
          setTargetUserRole(data.data);
        } else {
          setPasswordResetResult({
            status: "error",
            message: "Invalid Staff No",
          });
        }
      } catch (error) {
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      }
    } else {
      setTargetUserRole([]);
      setPasswordResetResult(null);
    }
  }, [targetStaffNo]);

  // API call to get
  useEffect(() => {
    getTargetUserDetails();
  }, [getTargetUserDetails]);

  // VALIDATE ROLES
  useEffect(() => {
    if (targetUserRole.length < 1) {
      setPasswordResetResult(null);
      return;
    }
    const permission = checkPasswordChangePermission(
      loggedInRole,
      targetUserRole
    );
    if (permission.canChange) {
      // setPasswordResetResult({
      //   status: "success",
      //   message: permission.message,
      // });
    } else {
      setPasswordResetResult({
        status: "error",
        message: permission.message,
      });
    }
  }, [loggedInRole, targetUserRole]);

  // Form Submit API
  const onSubmit = async () => {
    const payload = {
      StaffNo: Number(targetStaffNo),
      password: confirmPassword,
    };
    try {
      const { data } = await axios.post(resetPassword, payload);
      if (data.Status === "OK") {
        setSuccessMessage({ msg: "Password Updated Sucessfully" });
        setTimeout(() => {
          navigate("/");
        }, 1000);
      }
    } catch (error) {
      const { msgHeader, msg } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
    } finally {
      handleReset();
    }
  };

  // Reset Form
  const handleReset = () => {
    reset();
    clearErrors();
    setVerificationResult(null);
    setPasswordResetResult(null);
    setTargetUserRole([]);
    setLoggedInRole([]);
    setSbuID(null);
    setIsVerifying(false);
  };

  useEffect(() => {}, [errors]);

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <NavbarComponent />
      <MainLayoutContainer>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid
            container
            spacing={4}
            sx={{
              display: "flex",
              flexWrap: "nowrap",
            }}
          >
            <Grid sx={{ flexBasis: "50%", maxWidth: "50%" }}>
              <VerificationSection
                register={register}
                errors={errors}
                sbuOptions={sbuOptions}
                control={control}
                isVerifying={isVerifying}
                verificationResult={verificationResult}
              />
            </Grid>
            <Grid sx={{ flexBasis: "50%", maxWidth: "50%" }}>
              <PasswordResetSection
                register={register}
                errors={errors}
                control={control}
                verificationResult={verificationResult}
                passwordResetResult={passwordResetResult}
              />
            </Grid>
          </Grid>

          {/* Submit Button */}
          <Box
            sx={{ mt: 5, display: "flex", justifyContent: "center", gap: 2 }}
          >
            <Button
              variant="contained"
              color="error"
              startIcon={<ArrowLeft size={16} />}
              onClick={() => navigate("/", { replace: true })}
              className="hover:bg-red-700"
            >
              BACK TO LOGIN
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="success"
              disabled={!isValid || isVerifying}
              startIcon={<Key size={16} />}
              className="hover:bg-green-700"
            >
              CHANGE PASSWORD
            </Button>
            <Button
              variant="contained"
              onClick={handleReset}
              startIcon={<RefreshCcw size={14} />}
              disabled={!isDirty}
            >
              RESET FORM
            </Button>
          </Box>
        </form>
        {successMessage.msg && (
          <MuiCustomSuccessModal message={successMessage} />
        )}
      </MainLayoutContainer>
    </Box>
  );
};

export default ForgetPassword;
