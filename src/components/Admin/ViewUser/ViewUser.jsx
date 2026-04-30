import {
  Breadcrumbs,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  getRoles,
  getRolesByStaffNo,
  getUserManagement,
} from "../../../utils/url";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useSelector } from "react-redux";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowBigLeft } from "lucide-react";
import GetButtons from "../../common/ModalButtons";

const schema = yup.object().shape({
  staffNo: yup
    .string()
    .required("Staff No is required")
    .matches(/^[0-9]+$/, "Staff No must be a number")
    .min(6, "Staff number must be 6-8 digit")
    .max(8, "Staff number must be 6-8 digit"),
});

const ViewUser = () => {
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const [roles, setRoles] = useState(null);
  const [loading, setLoading] = useState(true);
  const [staffnotfountError, setStaffnotfountError] = useState();
  const [data, setData] = useState([]);
  const [staffNoToView, setstaffNoToView] = useState(null);
  const [initialRoles, setInitialRoles] = useState(null); // Store initial roles
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { staffNo: "" },
  });

  const staffNo = watch("staffNo");

  useEffect(() => {
    const staffNo = searchParams.get("staffNo");
    if (staffNo) {
      setstaffNoToView(staffNo);
      setValue("staffNo", staffNo); // Auto-fill the form field
    }
  }, [searchParams, setValue]);

  const fetchRoles = async () => {
    try {
      const { data } = await axios.get(getRoles);
      const payload = data && data.data ? data.data : data;
      const rolesWithChecked = {};
      Object.entries(payload).forEach(([category, roleList]) => {
        rolesWithChecked[category] = roleList.map((role) => ({
          ...role,
          checked: false,
        }));
      });
      setInitialRoles(rolesWithChecked); // Store initial roles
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

  const getUser = async () => {
    try {
      setLoading(true);
      const response = await axios.get(getUserManagement);
      console.log(response);
      if (response.data && response.data.data) {
        setData(response.data.data);
      } else {
        setData([]);
      }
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
    getUser();
  }, [getUserManagement]);

  // Filter the data based on staffNoToView
  const filteredData = data?.filter(
    (item) => item.staffNo.toString() === staffNoToView
  ); // Compare as strings
  console.log(filteredData[0]?.staffNo);

  let newString = filteredData[0]?.crtDt;
  let newDate = new Date(newString);
  const formattedDate = newDate.toLocaleDateString();

  useEffect(() => {
    if (!staffNo) return;
    if (staffNo.length < 6) return;

    const fetchStaffRoles = async () => {
      try {
        const response = await axios.post(getRolesByStaffNo, {
          StaffNo: Number(watch("staffNo")),
          SbuId: sbuId,
        });
        if (response.status !== 200) {
          throw new Error("Request failed with status: " + response.status);
        }

        setStaffnotfountError("");

        if (response.data?.data === undefined) {
          return;
        } else {
          const data = response.data.data;
          if (Array.isArray(data) && data.length > 0) {
            const selectedIDs = data.map((r) => r.roleId);
            setRoles((prevRoles) => {
              if (!prevRoles) return null;
              const updated = {};
              Object.entries(prevRoles).forEach(([category, roleList]) => {
                updated[category] = roleList.map((r) => ({
                  ...r,
                  checked: selectedIDs.includes(r.roleId),
                }));
              });

              return updated;
            });
          } else {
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
          }
        }
      } catch (error) {
        // console.log("Error while fetching staff no", error);
        // if (error.response?.data?.ShowMessage?.msg) {
        //   setStaffnotfountError(error.response.data.ShowMessage.msg);
        // } else {
        //   setStaffnotfountError("An error occurred fetching staff roles.");
        // }
        const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={msgType} />,
        });
      }
    };
    fetchStaffRoles();
  }, [staffNo, initialRoles]);

  if (loading) return <div className="p-4">Loading...</div>;
  if (!roles) return <div className="p-4 text-red-500">No roles found</div>;

  const breadcrumbsItems = [
    { path: "/mainmenu", label: "Dashboard" },
    { path: "/userManagement", label: "User Management" },
    { path: "/viewUser", label: "View User" },
  ];

  return (
    <>
      <div className="mt-2">
        <Breadcrumbs separator=">" aria-label="breadcrumb" sx={{ ml: 3 }}>
          {breadcrumbsItems.map((item, index) => (
            <Link
              key={index}
              component={Link} // Use Link component from react-router-dom
              to={item.path}
              color="inherit"
              className="text-black font-medium text-xl"
            >
              {item.label}
            </Link>
          ))}
        </Breadcrumbs>
      </div>
      <div className="flex flex-col justify-center items-center h-[80vh]">
        <div className="w-full flex flex-col justify-center items-center">
          <form className="w-full flex flex-col justify-center items-center">
            <div className="w-full flex">
              <div className="w-[50%] m-4 flex flex-col items-center justify-start">
                <Typography variant="h4" component="h4" gutterBottom>
                  View User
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
                        disabled
                        error={!!errors.staffNo}
                        helperText={errors.staffNo?.message}
                      />
                    )}
                  />
                </div>
                {staffnotfountError && (
                  <p className="text-red-500 text-sm font-medium mt-2">
                    {staffnotfountError}
                  </p>
                )}
                <div className="w-[40%] rounded text-center bg-[#367f5780] text-2xl py-6 mt-8">
                  <div className="font-semibold text-3xl">User Details</div>
                  <div className="p-10 text-lg font-bold  ">
                    {filteredData?.map((item, index) => {
                      return (
                        <div className="text-left space-y-6" key={index}>
                          <p>
                            Operator Name:{" "}
                            <span className="font-normal">
                              {item.operatorName}
                            </span>
                          </p>
                          <p>
                            Created Date:{" "}
                            <span className="font-normal">{formattedDate}</span>
                          </p>
                          <p>
                            Active:{" "}
                            <span className="font-normal">{item.active}</span>
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="w-[50%] overflow-hidden h-[600px] flex flex-col p-4">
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
                            padding: "1rem",
                          }}
                        >
                          {roleList.map((role) => (
                            <Grid item xs={12} sm={6} key={role.roleId}>
                              <FormControlLabel
                                control={<Checkbox checked={role.checked} />}
                                label={role.roleName}
                              />
                            </Grid>
                          ))}
                        </FormControl>
                      </Grid>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex w-[100%] justify-center space-x-4">
              <Button
                variant="contained"
                color="error"
                className="hover:bg-red-700 "
                onClick={() => navigate(-1)}
              >
                <ArrowBigLeft />
                Go Back
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default ViewUser;
