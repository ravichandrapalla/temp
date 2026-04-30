import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import {
  Box,
  Checkbox,
  FormControlLabel,
  Grid,
  InputLabel,
  useMediaQuery,
} from "@mui/material";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { ArrowBigLeft } from "lucide-react";
import axios from "axios";
import { useSelector } from "react-redux";
import { addUser, getRoles } from "../../../utils/url";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { useNavigate } from "react-router-dom";
import GetButtons from "../../common/ModalButtons";

// Define the schema for validation
const schema = yup.object({
  staffNo: yup
    .string()
    .matches(/^\d{6,8}$/, "Must be a number with 6-8 digits"),
  name: yup.string().required("Name is required"),
  password: yup
    .string()
    .required("Password is required")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\-]).{8,10}$/,
      "Password must contain at least one lowercase letter, one uppercase letter, one number, one special character, and be between 8 and 10 characters long"
    ),
  confirmPassword: yup
    .string()
    .required("Confirm Password is required")
    .oneOf([yup.ref("password"), null], "Confirm password must match password"), // added null so it validates on first render
  sbu: yup.string().required("SBU is required"),
  // incharge: yup.string(),
  // operator: yup.string(),
  // admin: yup.string(),
  // roles: yup.array().of(yup.string()),
});

const AddUser = () => {
  const isHd = useMediaQuery("(max-width:1337px)");
  const navigate = useNavigate();
  const [rolesCheckError, setRolesCheckError] = useState();
  const [availableRoles, setAvailableRoles] = useState({});
  const [successMessage, setSuccessMessage] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const currUserRoles = useSelector((state) => state?.login?.user?.Roles);
  const sbuName = useSelector((state) => state?.login?.login?.sbuName);
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const userStaffNo = useSelector((state) => state?.login?.StaffNo);
  const userRoles = useSelector((state) => state?.login?.user?.Roles);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      staffNo: "",
      name: "",
      password: "",
      confirmPassword: "",
      sbu: sbuName,
    },
    mode: "onChange",
  });
  async function getRolesData() {
    try {
      const resp = await axios.get(getRoles);

      const formattedData = resp.data.data;
      if (typeof formattedData === "object" && formattedData !== null) {
        const keys = Object.keys(formattedData);

        for (const key of keys) {
          if (Array.isArray(formattedData[key])) {
            formattedData[key].forEach((role) => {
              if (typeof role === "object" && role !== null) {
                role.checked = false;
              }
            });
          }
        }
      }

      setAvailableRoles(formattedData);
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
    }
  }
  useEffect(() => {
    getRolesData();
  }, []);

  function getCheckedRoleNames() {
    const checkedRoleNames = [];

    if (typeof availableRoles === "object" && availableRoles !== null) {
      const keys = Object.keys(availableRoles);

      for (const key of keys) {
        if (Array.isArray(availableRoles[key])) {
          availableRoles[key].forEach((role) => {
            if (
              typeof role === "object" &&
              role !== null &&
              role.checked === true
            ) {
              checkedRoleNames.push(role.roleId);
            }
          });
        }
      }
    }

    return checkedRoleNames;
  }

  useEffect(() => {
    const { staffNo, name, password, confirmPassword, sbu } = watch();

    if (getCheckedRoleNames().length === 0 && staffNo) {
      setRolesCheckError("Atleast one role should be assigned");
      return;
    } else {
      setRolesCheckError("");
    }
  }, [getCheckedRoleNames()]);

  const onSubmit = async (data) => {
    const { staffNo, name, password, confirmPassword, sbu, roles } = watch();
    const roleIDs = getCheckedRoleNames();

    if (roleIDs.length === 0) {
      setRolesCheckError("Atleast one role should be assigned");
      return;
    } else {
      setRolesCheckError("");
    }
    const payload = {
      StaffNo: Number(staffNo),
      SbuId: sbuId,
      operatorName: name,
      hashPassword: password,
      CrtdUsr: Number(userStaffNo),
      RoleId: roleIDs,
    };

    try {
      const resp = await axios.post(addUser, payload);
      if (resp.data.Status === "OK") {
        setSuccessMessage({ msg: "User Created Successfully" });
      }
      reset();
      getRolesData();
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      reset();
      const newState = {
        message: {
          header: msgHeader,
          body: msg,
          buttonCode: msgType,
        },
      };
      setPopupMsg(newState);
      setModalOpen(true);
    }
  };
  const handleUserRoleChange = (roleId, roleName, roleHeader, newChecked) => {
    setAvailableRoles((prev) => {
      const changed = availableRoles[roleHeader].map((obj) => {
        if (roleHeader === "Admin" && obj.roleId !== roleId) {
          return { ...obj, checked: false };
        }
        if (obj.roleId === roleId) {
          return { ...obj, checked: newChecked };
        }
        return obj;
      });

      if (roleHeader.includes("Admin")) {
        // const newState = {
        //   ...prev,
        //   [roleHeader]: changed,
        // };
        // return newState;
        const newState = {
          ...prev,
          [roleHeader]: changed,
        };

        Object.keys(prev).forEach((key) => {
          if (key !== roleHeader) {
            newState[key] = prev[key].map((item) => ({
              ...item,
              checked: false,
            }));
          }
          // else {
          //   availableRoles[roleHeader].map((obj) => {
          //     console.log(obj);
          //     if (obj.roleId !== roleId) {
          //       return { ...obj, checked: !newChecked };
          //     }
          //     return obj;
          //   });
          //   // newState[key] = prev[key].map((item) => ({
          //   //   ...item,
          //   //   checked: false,
          //   // }));
          // }
        });

        return newState;
      }

      const isCurrentRoleInchargeOrOperator = roleName.includes("Operator")
        ? "Incharge"
        : roleName.includes("Incharge")
        ? "Operator"
        : null;
      const targetArray = availableRoles[isCurrentRoleInchargeOrOperator];
      const adminTarget = availableRoles["Admin"];

      const updatedReverseTarget = targetArray.map((item) => {
        if (item.checked && item.roleName.includes(roleName.split(" ")[0])) {
          return { ...item, checked: false };
        }
        return item;
      });

      const newState = {
        ...prev,
        [roleHeader]: changed,
        [isCurrentRoleInchargeOrOperator]: updatedReverseTarget,
        Admin: [...adminTarget.map((obj) => ({ ...obj, checked: false }))],
      };

      return newState;
    });
  };
  useEffect(() => {
    "addUser --> ", availableRoles;
  }, [availableRoles.length]);

  return (
    <div className="h-full w-full overflow-hidden flex flex-col justify-center items-center ">
      <div className="h-[100%] w-full flex flex-col justify-center items-center ">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full h-full flex flex-col space-y-4 space-x-4 items-center "
        >
          <div className="flex w-[100%] h-full space-x-0  items-center">
            <div className="w-[50%] flex flex-col items-center justify-center overflow-hidden ">
              <Typography variant="h4" component="h4" gutterBottom>
                Create New User
              </Typography>
              <div className="flex flex-col w-[60%] ">
                <TextField
                  label="Staff Number"
                  variant="outlined"
                  type="number"
                  fullWidth
                  margin="normal"
                  {...register("staffNo")}
                  error={!!errors.staffNo}
                  helperText={errors.staffNo?.message}
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 50,
                    },
                    "& .MuiFormLabel-root": {
                      top: isHd ? "-6px" : "",
                    },
                  }}
                />

                <TextField
                  label="Name"
                  variant="outlined"
                  margin="normal"
                  {...register("name")}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 50,
                    },
                    "& .MuiFormLabel-root": {
                      top: isHd ? "-6px" : "",
                    },
                  }}
                />

                <TextField
                  label="Password"
                  type="password"
                  variant="outlined"
                  fullWidth
                  margin="normal"
                  {...register("password")}
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 50,
                    },
                    "& .MuiFormLabel-root": {
                      top: isHd ? "-6px" : "",
                    },
                  }}
                />

                <TextField
                  label="Confirm Password"
                  type="password"
                  variant="outlined"
                  fullWidth
                  margin="normal"
                  {...register("confirmPassword")}
                  error={!!errors.confirmPassword}
                  helperText={errors.confirmPassword?.message}
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 50,
                    },
                    "& .MuiFormLabel-root": {
                      top: isHd ? "-6px" : "",
                    },
                  }}
                />
                <TextField
                  label="Sbu"
                  type="text"
                  variant="outlined"
                  fullWidth
                  disabled
                  margin="normal"
                  {...register("sbu")}
                  error={!!errors.sbu}
                  helperText={errors.sbu?.message}
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 50,
                    },
                    "& .MuiFormLabel-root": {
                      top: isHd ? "-6px" : "",
                    },
                  }}
                />
              </div>
            </div>
            {/* Active : "Y" roleId : 1 roleName : "Admin" */}
            <div className="w-[50%] flex flex-col items-center justify-center overflow-hidden">
              <div className="flex flex-wrap">
                {Object.keys(availableRoles).length > 0 &&
                  Object.entries(availableRoles)?.map(([roleHeader, roles]) => {
                    const testRole = userRoles;

                    const getIsEnabled = () => {
                      const isCurrentUserAdmin = testRole.some((role) =>
                        role.includes("Admin")
                      );
                      const isCurrentUserIncharge = testRole.some((role) =>
                        role.includes("Incharge")
                      );
                      const isCurrentUserOperator = testRole.some((role) =>
                        role.includes("Operator")
                      );
                      if (isCurrentUserAdmin) return true;
                      if (
                        roleHeader.includes("Incharge") ||
                        roleHeader.includes("Operator")
                      ) {
                        return isCurrentUserIncharge;
                      }
                      if (roleHeader.includes("Operator")) {
                        return !isCurrentUserOperator;
                      }
                    };

                    return (
                      <div
                        className="flex flex-col w-full overflow-hidden"
                        key={roleHeader}
                      >
                        <h2 className="text-xl font-extrabold">{roleHeader}</h2>
                        <FormControl
                          component="fieldset"
                          sx={{
                            display: "flex",
                            flexDirection: "row",
                            flexWrap: "wrap",
                            padding: "0.2rem",
                          }}
                        >
                          {roles.map((role) => (
                            <FormControlLabel
                              sx={{ fontSize: "0.2rem" }}
                              key={role.roleName}
                              control={
                                <Checkbox
                                  disabled={!(getIsEnabled() && isValid)}
                                  checked={role.checked}
                                  onChange={(e) =>
                                    handleUserRoleChange(
                                      role.roleId,
                                      role.roleName,
                                      roleHeader,
                                      e.target.checked
                                    )
                                  }
                                  name={role.roleName}
                                />
                              }
                              label={role.roleName}
                              className="w-[200px] mr-2" // Add some margin between checkboxes
                            />
                          ))}
                        </FormControl>
                      </div>
                    );
                  })}
              </div>
              {rolesCheckError && (
                <p className="text-red-600">{rolesCheckError}</p>
              )}
            </div>
          </div>
          <div className="flex w-[100%] justify-center space-x-4">
            <button type="submit" className="p-0 w-[125px]">
              Submit
            </button>
            <Button
              variant="contained"
              color="error"
              className="hover:bg-red-700 p-0"
              onClick={() => navigate(-1)}
            >
              <ArrowBigLeft />
              Go Back
            </Button>
          </div>
        </form>
      </div>
      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}
      <AppModal
        message={popupMsg}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};

export default AddUser;
