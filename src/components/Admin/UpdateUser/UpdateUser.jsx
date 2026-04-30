import {
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { ArrowBigLeft } from "lucide-react";
import {
  getRoles,
  getRolesByStaffNo,
  updateRolesByStaffNo,
} from "../../../utils/url";
import { useSelector } from "react-redux";
import AppModal from "../../common/AppModal";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import { useNavigate } from "react-router-dom";
import GetButtons from "../../common/ModalButtons";

/**
 * Validation
 */
const schema = yup.object().shape({
  staffNo: yup
    .string()
    .required("Staff No is required")
    .matches(/^[0-9]+$/, "Staff No must be a number")
    .min(6, "Staff number must be 6-8 digits")
    .max(8, "Staff number must be 6-8 digits"),
});

const UpdateUser = () => {
  // ====== Change this to simulate the logged-in user's primary role ======
  // Examples: ["FP Incharge"], ["IGQA Admin"], ["Admin"], ["SMT Incharge"], ["FB Operator"]
  // const loggedInUser = ;
  // ========================================================================
  const loggedInUser = useSelector((state) => state.login?.login?.user?.Roles);
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const [roles, setRoles] = useState(null); // master roles grouped by category
  const [successMessage, setSuccessMessage] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [loading, setLoading] = useState(true);
  const [staffDefalutRoleId, setStaffDefalutRoleId] = useState([]);
  const [selectedIdError, setSelectedIdError] = useState();
  const [staffNotFoundError, setStaffNotFoundError] = useState("");
  const [editable, setEditable] = useState(false); // whether Save should be allowed
  const [enabledRoles, setEnabledRoles] = useState([]); // describes which checkboxes are enabled
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isValid },
    reset,
    resetField,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { staffNo: "" },
  });

  const staffNo = watch("staffNo");
  const navigate = useNavigate();

  // -----------------------
  // Fetch master roles (Data)
  // -----------------------
  const fetchRoles = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(getRoles);
      //  const payload = data && data.data ? data.data : data;
      const payload = data && data.data ? data.data : data;
      const rolesWithChecked = {};
      Object.entries(payload).forEach(([category, roleList]) => {
        rolesWithChecked[category] = roleList.map((role) => ({
          ...role,
          checked: false,
        }));
      });

      setRoles(rolesWithChecked);
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  // -----------------------
  // Helper - reset all checkboxes
  // -----------------------
  const resetRolesSelection = () => {
    setRoles((prev) => {
      if (!prev) return prev;
      const updated = {};
      Object.entries(prev).forEach(([category, list]) => {
        updated[category] = list.map((r) => ({ ...r, checked: false }));
      });
      return updated;
    });
  };

  // -----------------------
  // Helper - find roleName by ID using current master roles
  // -----------------------
  const findRoleNameById = (id) => {
    if (!roles) return "";
    for (const [, list] of Object.entries(roles)) {
      const f = list.find((r) => (r.roleID ?? r.roleId) === id);
      if (f) return f.roleName;
    }
    return "";
  };

  // -----------------------
  // Role access logic
  // returns { canEdit, allowedRoles }
  // allowedRoles: ["all"] or ["except_admin"] or [ "<dept> incharge", "<dept> operator" ] or []
  //
  // Rules implemented:
  // 1) Admin => all enabled
  // 2) IGQA Admin => all except main "Admin". If staff has "Admin", then disable all.
  // 3) Incharge (e.g., "FP Incharge") => only "<dept> Incharge" & "<dept> Operator" enabled.
  //    If staff has Admin or IGQA Admin then disable all.
  // 4) Operator => nothing enabled (view-only)
  // -----------------------
  const applyRoleAccess = (staffRoleIds = []) => {
    // map ids -> names safely
    const staffRoleNames = (staffRoleIds || [])
      .map((id) => String(findRoleNameById(id) || "").trim())
      .filter(Boolean);

    const logged = String((loggedInUser && loggedInUser[0]) || "").trim();
    const lowerLogged = logged.toLowerCase();
    const loggedDept = lowerLogged.split(" ")[0];

    const staffHasAdmin = staffRoleNames.some(
      (r) => String(r).toLowerCase() === "admin",
    );
    const staffHasIGQAAdmin = staffRoleNames.some(
      (r) => String(r).toLowerCase() === "igqa admin",
    );

    // default
    let canEdit = false;
    let allowed = [];

    // CASE 1: Admin -> all
    if (lowerLogged === "admin") {
      canEdit = true;
      allowed = ["all"];
    }
    // CASE 2: IGQA Admin -> all except main Admin, but if staff has Admin -> none
    else if (lowerLogged === "igqa admin") {
      if (staffHasAdmin) {
        canEdit = false;
        allowed = [];
      } else {
        canEdit = true;
        // allow everything except roleName === "Admin"
        allowed = ["except_admin"];
      }
    }
    // CASE 3: Incharge -> only same dept incharge + same dept operator (if staff has Admin or IGQA Admin -> none)
    else if (lowerLogged.includes("incharge")) {
      if (staffHasAdmin || staffHasIGQAAdmin) {
        canEdit = false;
        allowed = [];
      } else {
        canEdit = true;
        allowed = [`${loggedDept} incharge`, `operator`];
      }
    }
    // CASE 4: Operator -> none
    else if (lowerLogged.includes("operator")) {
      canEdit = false;
      allowed = [];
    } else {
      // fallback: no edit
      canEdit = false;
      allowed = [];
    }

    return { canEdit, allowedRoles: allowed };
  };

  // -----------------------
  // When staffNo changes -> fetch staffRoles and apply RBAC
  // -----------------------
  useEffect(() => {
    // if staffNo invalid or empty -> clear previous selections and states
    if (!staffNo || staffNo.length < 6) {
      resetRolesSelection();
      setStaffNotFoundError("");
      setEditable(false);
      setEnabledRoles([]);
      return;
    }

    const fetchStaffRoles = async () => {
      try {
        const response = await axios.post(getRolesByStaffNo, {
          StaffNo: Number(staffNo),
          SbuId: sbuId,
        });

        // not found => clear
        if (!response?.data?.data) {
          setStaffNotFoundError("Staff not found");
          resetRolesSelection();
          setEditable(false);
          setEnabledRoles([]);
          return;
        }

        setStaffNotFoundError("");
        const staffData = response?.data?.data;
        const roleIds = (staffData || []).map((r) => r.roleId);
        setStaffDefalutRoleId(response?.data?.data);

        // set checkboxes based on staff roles
        setRoles((prev) => {
          if (!prev) return prev;
          const updated = {};
          Object.entries(prev).forEach(([category, list]) => {
            updated[category] = list.map((role) => ({
              ...role,
              checked:
                roleIds.includes(role.roleID) || roleIds.includes(role.roleId),
            }));
          });
          return updated;
        });

        // apply RBAC
        const { canEdit, allowedRoles } = applyRoleAccess(roleIds);
        setEditable(canEdit);
        setEnabledRoles(allowedRoles);
      } catch (error) {
        const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
        setStaffNotFoundError(msg);
        resetRolesSelection();
        setEditable(false);
        setEnabledRoles([]);
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={msgType} />,
        });
      }
    };

    fetchStaffRoles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staffNo]); // `roles` included because applyRoleAccess uses findRoleNameById which needs roles to be ready

  // -----------------------
  // Checkbox change handler
  // - preserves admin/IGQA exclusivity and prefix uniqueness
  // - clears 'Select at least one role' error immediately
  // -----------------------
  const handleCheckboxChange = (clickedRole) => {
    if (!editable) return;

    setSelectedIdError(null);

    setRoles((prevRoles) => {
      if (!prevRoles) return prevRoles;
      const updated = { ...prevRoles };

      const clickedId = clickedRole.roleID ?? clickedRole.roleId;
      const clickedName = String(clickedRole.roleName || "").toLowerCase();

      const isAdminRole = clickedName.includes("admin");
      const isIgqaAdmin = clickedName === "igqa admin";
      const isIgqaIncharge = clickedName === "igqa incharge";

      // -----------------------------
      // 1️⃣ ADMIN BRANCH
      // -----------------------------
      if (isAdminRole) {
        Object.keys(updated).forEach((cat) => {
          updated[cat] = updated[cat].map((r) => {
            const rId = r.roleID ?? r.roleId;
            const rName = String(r.roleName || "").toLowerCase();

            // Admin-type roles: allow only ONE admin at a time
            if (rName.includes("admin")) {
              if (rId === clickedId) {
                // toggle clicked admin
                return { ...r, checked: !r.checked };
              }
              // other admins off
              return { ...r, checked: false };
            }

            // For main "Admin": clear all non-admins (full power)
            if (clickedName === "admin") {
              return { ...r, checked: false };
            }

            // For "IGQA Admin":
            // - keep other non-admin roles as they are
            // - but we may want to clear some special Incharges:
            if (clickedName === "igqa admin") {
              const originalName = r.roleName || "";
              if (["IG Incharge", "IGQA Incharge"].includes(originalName)) {
                return { ...r, checked: false };
              }
              return r; // keep other non-admins as is
            }

            return r;
          });
        });

        return updated;
      }

      // -----------------------------
      // 2️⃣ NON-ADMIN BRANCH
      // -----------------------------
      Object.keys(updated).forEach((cat) => {
        updated[cat] = updated[cat].map((r) => {
          const rName = String(r.roleName || "").toLowerCase();

          // ✅ Rule 1: clicking NON-ADMIN clears ONLY main "Admin"
          if (rName === "admin") {
            return { ...r, checked: false };
          }

          // ✅ Rule 2: IGQA Admin is unchecked ONLY when IGQA Incharge is clicked
          if (isIgqaIncharge && rName === "igqa admin") {
            return { ...r, checked: false };
          }

          return r;
        });
      });

      // Prefix uniqueness: only 1 selected per prefix group
      const clickedPrefix = (clickedRole.roleName || "").split(" ")[0];

      Object.keys(updated).forEach((cat) => {
        updated[cat] = updated[cat].map((r) => {
          const rPrefix = (r.roleName || "").split(" ")[0];
          const rId = r.roleID ?? r.roleId;

          // same prefix, different role -> uncheck
          if (rPrefix === clickedPrefix && rId !== clickedId) {
            return { ...r, checked: false };
          }

          // clicked role -> toggle
          if (rId === clickedId) {
            return { ...r, checked: !r.checked };
          }

          return r;
        });
      });

      return updated;
    });
  };

  // -----------------------
  // Submit
  // -----------------------
  const onSubmit = async () => {
    if (!editable) {
      alert("You don't have permission to update this staff!");
      return;
    }

    const selected = Object.values(roles || {})
      .flat()
      .filter((r) => r.checked);
    // .map((r) => ({ roleId: r.roleID ?? r.roleId, Active: "Y" }));

    if (!selected || selected.length === 0) {
      setSelectedIdError("Select at least one role.");
      return;
    }

    const findMissingRoles = (currentSelected, staffDefalutRoleId) => {
      const currentSelectedIds = currentSelected.map((item) => item.roleId);
      const missingRoleIds = staffDefalutRoleId
        .map((item) => item.roleId)
        .filter((roleId) => !currentSelectedIds.includes(roleId));
      const missingRoles = missingRoleIds.map((roleId) => ({
        roleId: roleId,
        Active: "N",
      }));
      if (currentSelectedIds.length == 0) {
        setSelectedIdError("Select at least one role.");
      } else {
        setSelectedIdError(null);
        return missingRoles;
      }
    };

    const missingRoles = findMissingRoles(selected, staffDefalutRoleId);

    const makeActiveRoles = selected.map((r) => ({
      roleId: r.roleId,
      Active: "Y",
    }));

    const changedRoles = [...makeActiveRoles, ...missingRoles];

    const changeUnCheck = (list) => {
      list.forEach((role) => {
        setRoles((prevRoles) => {
          if (!prevRoles) return null;
          const updated = {};
          Object.entries(prevRoles).forEach(([category, roleList]) => {
            updated[category] = roleList.map((r) => ({
              ...r,
              checked: false,
            }));
          });
          return updated;
        });
      });
    };

    setSelectedIdError(null);
    const payload = {
      StaffNo: Number(staffNo),
      SbuId: Number(sbuId),
      roleIds: changedRoles,
    };
    // const payload = { staffNo, roleIds: selected };

    console.log("✅ Update Payload:", payload);
    try {
      const res = await axios.post(updateRolesByStaffNo, payload);
      if (res.data.Status === "OK") {
        setSuccessMessage({ msg: "Staff Updated Successfully" });
        changeUnCheck(selected);
        resetField("staffNo");
      }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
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

  // -----------------------
  // Render
  // -----------------------
  const logged = String((loggedInUser && loggedInUser[0]) || "").toLowerCase();

  return (
    <div className="mt-20 w-full overflow-hidden flex flex-col justify-center items-center">
      <div className="w-full flex flex-col justify-center items-center">
        <form
          className="w-full flex flex-col justify-center items-center"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="w-full flex">
            {/* LEFT SIDE */}
            <div className="w-[50%] h-[600px] flex flex-col items-center justify-start">
              <Typography variant="h4" component="h4" gutterBottom>
                Update User
              </Typography>
              <div className="flex flex-col w-[40%]">
                <Controller
                  name="staffNo"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Staff No"
                      fullWidth
                      error={!!errors.staffNo}
                      helperText={errors.staffNo?.message}
                    />
                  )}
                />
              </div>
              {staffNotFoundError && (
                <p className="text-red-500 text-sm font-medium mt-2">
                  {staffNotFoundError}
                </p>
              )}
            </div>

            {/* RIGHT SIDE */}
            <div className="w-[50%] flex flex-col items-stretch justify-center overflow-hidden">
              {loading ? (
                <div className="p-4 flex items-center justify-center h-screen w-full">
                  <CircularProgress />
                </div>
              ) : roles ? (
                <div className="flex flex-wrap ">
                  {Object.entries(roles).map(([category, roleList], ind) => (
                    <div className="flex flex-col  w-full " key={ind}>
                      <h2 className="text-xl font-extrabold">{category}</h2>
                      <Grid container spacing={2}>
                        <FormControl
                          component="fieldset"
                          sx={{
                            display: "flex",
                            flexDirection: "row",
                            flexWrap: "wrap",
                            padding: "10px",
                          }}
                        >
                          {roleList.map((role) => {
                            const name = (role.roleName || "").toLowerCase();

                            // decide whether this checkbox is disabled
                            let disabled = true;

                            if (editable) {
                              // case: Admin logged user => all enabled
                              if (enabledRoles.includes("all")) {
                                disabled = false;
                              }
                              // case: IGQA Admin logged user => all except roleName === 'Admin'
                              else if (enabledRoles.includes("except_admin")) {
                                // only disable the main "Admin" entry
                                disabled = name === "admin";
                              }
                              // case: specific allowed role patterns (incharge/operator for logged dept)
                              else if (enabledRoles.length > 0) {
                                // enabled if any allowed pattern is contained in the name
                                const matched = enabledRoles.some((pattern) =>
                                  name.includes(String(pattern).toLowerCase()),
                                );
                                disabled = !matched;
                              } else {
                                disabled = true;
                              }
                            } else {
                              // not editable (view only)
                              disabled = true;
                            }

                            return (
                              <Grid item xs={12} sm={6} key={role.roleId}>
                                <FormControlLabel
                                  control={
                                    <Checkbox
                                      disabled={disabled}
                                      checked={!!role.checked}
                                      onChange={() =>
                                        handleCheckboxChange(role)
                                      }
                                    />
                                  }
                                  label={role.roleName}
                                  className="w-[200px] mr-2"
                                />
                              </Grid>
                            );
                          })}
                        </FormControl>
                      </Grid>
                    </div>
                  ))}
                  {selectedIdError && (
                    <p className="text-red-500 text-md font-medium">
                      {selectedIdError}
                    </p>
                  )}
                </div>
              ) : (
                <div className="p-4 text-red-500">No roles found</div>
              )}
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex w-[100%] justify-center space-x-4  mt-4">
            <Button
              disabled={!editable || !isValid}
              variant="contained"
              type="submit"
            >
              Update User
            </Button>
            <Button
              variant="contained"
              color="error"
              className="hover:bg-red-700"
              onClick={() => navigate(-1)}
            >
              <ArrowBigLeft />
              Go Back
            </Button>
          </div>
        </form>
        {successMessage.msg && (
          <MuiCustomSuccessModal message={successMessage} />
        )}
        <AppModal
          message={popupMsg}
          open={modalOpen}
          onClose={() => setModalOpen(false)}
        />
      </div>
    </div>
  );
};

export default UpdateUser;
