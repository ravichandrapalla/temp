import {
  Alert,
  CircularProgress,
  Dialog,
  Snackbar,
  TextField,
  useMediaQuery,
} from "@mui/material";
import Button from "@mui/material/Button";
import axios from "axios";
import {
  ArrowDownNarrowWide,
  ArrowLeftCircleIcon,
  ArrowRightCircleIcon,
  ArrowUpDown,
  ArrowUpNarrowWide,
  Delete,
  Edit,
  LucideEye,
  PlusCircle,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deleteUserManagement, getUserManagement } from "../../utils/url";
import { useSelector } from "react-redux";

const UserManagement = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  // const [sortOrder, setSortOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [openDeactivateDialog, setOpenDeactivateDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const isHd = useMediaQuery("(max-width:1337px)");
  const [snackbar, setSnackbar] = React.useState({
    open: false,
    message: "",
    type: "success",
  });
  // const currUserRoles = useSelector((state) => state?.login?.user?.Roles);
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const getUser = async () => {
    try {
      setLoading(true);
      const response = await axios.get(getUserManagement);
      console.log(response);

      if (response.data && response.data.data) {
        setTableData(response.data.data);
      } else {
        setTableData([]);
      }
      console.log(response.data.data);
    } catch (error) {
      console.log("error while fetching user details", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUser();
  }, [currentPage]);

  // useEffect(() => {
  //   getUser(currentData);
  // }, [currentPage]);

  useEffect(() => {
    setCurrentPage(1); // Reset to first page when search term changes
  }, [searchTerm]);
  // if (!currUserRoles) {
  //   return <div>Loading roles...</div>; // Or an appropriate loading indicator
  // }
  // const userRole = currUserRoles
  //   .map((role) => role.split(" ").filter(Boolean))
  //   .flat();

  // const isIncharge = userRole.includes("Incharge");
  // const isAdmin = userRole.includes("Admin");
  // // const isOperator = userRole.includes("Operator");

  const handleOpenDeactivateDialog = (user) => {
    setSelectedUser(user);
    setOpenDeactivateDialog(true);
  };

  const handleCloseDeactivateDialog = () => {
    setOpenDeactivateDialog(false);
    setSelectedUser(null);
  };

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  const filteredData = tableData.filter((item) =>
    Object.values(item).some((value) =>
      String(value).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );
  // const [isDialogOpen, setIsDialogOpen] = useState(false);
  // const [currentUserModelData, setCurrentUserModelData] = useState({});

  // const viewUser = (item) => {
  //   setCurrentUserModelData(item);
  //   setIsDialogOpen(true);
  // };

  // const handleDialogClose = () => {
  //   setIsDialogOpen(false);
  // };

  const deactivateUser = async () => {
    try {
      setLoading(true);
      const payload = {
        StaffNo: Number(selectedUser.staffNo),
        SbuId: Number(sbuId),
      };
      console.log(payload);

      const response = await axios.put(deleteUserManagement, payload);

      if (response.data.Status === "OK") {
        // Successful deactivation
        setSnackbar({
          open: true,
          message: "User deactivated successfully!",
          type: "success",
        });
        getUser();
        handleCloseDeactivateDialog();
      } else {
        setSnackbar({
          open: true,
          message: "Failed to deactivate user.",
          type: "error",
        });
      }
    } catch (error) {
      console.error("Error deactivating user:", error);
      setSnackbar({
        open: true,
        message: "An error occurred while deactivating user.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const rowsPerPage = 10;
  const totalPage = Math.ceil(tableData.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const currentData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  // const renderRoles = (roles) => {
  //   if (!roles || roles.length === 0) {
  //     return "No Roles";
  //   }
  //   return roles.map((role) => role.roleName).join(", ");
  // };

  // const handleSort = () => {
  //   setLoading(true);
  //   setTableData((prevData) => {
  //     return [...prevData].sort((a, b) => {
  //       if (sortOrder === "asc") {
  //         return b.userName.localeCompare(a.userName);
  //       } else {
  //         return a.userName.localeCompare(b.userName);
  //       }
  //     });
  //   });

  //   setSortOrder(sortOrder === "asc" ? "desc" : "asc");
  //   setLoading(false);
  // };

  const gotoPage = (page) => {
    if (page >= 1 && page <= totalPage) setCurrentPage(page);
  };

  const handleClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbar({ open: false });
  };

  return (
    <>
      <div className="w-full h-[calc(100vh-100px)] bg-blue-50 py-5 px-10">
        <h2 className="text-2xl font-bold flex justify-center">
          USER MANAGEMENT
        </h2>

        <div className="flex justify-center flex-col items-center mt-[-2rem]">
          <div className="flex justify-end w-[70%] mb-2">
            <Button
              variant="contained"
              className="gap-2"
              sx={{
                backgroundColor: "green",
                color: "white",
                "&:hover": {
                  backgroundColor: "darkgreen",
                },
              }}
              onClick={() => navigate("/userActions")}
            >
              <PlusCircle size={18} />
              Add User
            </Button>
          </div>
          <div className="w-[70%] bg-white p-6 border shadow-lg rounded-lg gap-5 justify-start items-center overflow-hidden">
            <div className="flex justify-end">
              <div className="w-[30%]">
                <TextField
                  label="Search"
                  onChange={handleSearch}
                  value={searchTerm}
                  margin="normal"
                  fullWidth
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 45,
                    },
                    "& .MuiFormLabel-root": {
                      top: isHd ? "-6px" : "-4px",
                    },
                  }}
                />
              </div>
            </div>
            <div className="max-h-[60vh] overflow-y-auto">
              <div>
                {loading ? (
                  <CircularProgress />
                ) : (
                  <table className="bg-white boder-collapse w-full ">
                    <thead className="uppercase sticky top-0 bg-[#367f5780]">
                      <tr className="">
                        <th className="w-1/6 px-6 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                          Staff No.
                        </th>
                        <th className="w-2/6 px-10 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                          User Name
                          {/* <button
                            className="bg-transparent hover:bg-transparent text-black transition py-0"
                            onClick={handleSort}
                          >
                            {loading ? (
                              <CircularProgress size={14} />
                            ) : sortOrder === "asc" ? (
                              <ArrowUpNarrowWide size={16} />
                            ) : sortOrder === "desc" ? (
                              <ArrowDownNarrowWide size={16} />
                            ) : (
                              <ArrowUpDown size={16} />
                            )}
                          </button> */}
                        </th>
                        <th className="w-3/6 px-10 py-2 text-black-700 font-semibold border border-gray-800 text-center">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="border border-gray-800 z-1">
                      {currentData.length > 0 ? (
                        currentData.map((item, ind) => {
                          return (
                            <tr
                              key={ind}
                              className="hover:bg-gray-200 transition-colors duration-200"
                            >
                              <td className="px-6 py-2 text-black-600 border font-semibold border-gray-800 text-center">
                                {item.staffNo}
                              </td>
                              <td className="px-10 py-2 text-black-600 border font-semibold border-gray-800 text-center">
                                {item.operatorName}
                              </td>
                              <td className="px-10 py-2 text-black-600 border border-gray-800 text-center">
                                <div className="flex gap-3 justify-center">
                                  <Button
                                    variant="outlined"
                                    color="darkgreen"
                                    className="gap-2"
                                    sx={{
                                      color: "green",
                                      fontWeight: "400",
                                      "&:hover": {
                                        backgroundColor: "darkgreen",
                                        color: "white",
                                        fontWeight: "400",
                                      },
                                    }}
                                    // onClick={() => viewUser(item)}
                                    onClick={() =>
                                      navigate(
                                        `/viewUser?staffNo=${item.staffNo}`
                                      )
                                    }
                                  >
                                    <LucideEye size={18} />
                                    <span className="text-xs">View</span>
                                  </Button>
                                  <Button
                                    variant="outlined"
                                    color="darkblue"
                                    className="gap-2"
                                    sx={{
                                      color: "blue",
                                      fontWeight: "400",
                                      "&:hover": {
                                        backgroundColor: "darkblue",
                                        color: "white",
                                        fontWeight: "400",
                                      },
                                    }}
                                    onClick={() =>
                                      navigate(
                                        `/updateUser?staffNo=${item.staffNo}`
                                      )
                                    }
                                    // disabled={!isIncharge && !isAdmin}
                                  >
                                    <Edit size={18} />
                                    <span className="text-xs">Edit</span>
                                  </Button>
                                  <Button
                                    variant="outlined"
                                    color="darkred"
                                    className="gap-2"
                                    sx={{
                                      color: "red",
                                      fontWeight: "400",
                                      "&:hover": {
                                        backgroundColor: "darkred",
                                        color: "white",
                                        fontWeight: "400",
                                      },
                                    }}
                                    onClick={() =>
                                      handleOpenDeactivateDialog(item)
                                    }
                                    // disabled={!isIncharge && !isAdmin}
                                  >
                                    <Delete size={18} />
                                    <span className="text-xs">De Active</span>
                                  </Button>
                                  <Button
                                    variant="outlined"
                                    color="darkblue"
                                    className="gap-2"
                                    sx={{
                                      color: "blue",
                                      fontWeight: "400",
                                      "&:hover": {
                                        backgroundColor: "darkblue",
                                        color: "white",
                                        fontWeight: "400",
                                      },
                                    }}
                                  >
                                    <span className="text-xs">Reset</span>
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td
                            colSpan="3"
                            className="text-center p-2 font-medium"
                          >
                            No data found..!
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            <div className="flex mt-3 justify-between">
              <button
                onClick={() => gotoPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`transition-all bg-[#367f5780] p-2 rounded-full  ${
                  currentPage === 1
                    ? "cursor-not-allowed hover:bg-[#367f5780]"
                    : "cursor-pointer hover:bg-[#4e7e65]"
                } `}
              >
                <ArrowLeftCircleIcon />
              </button>
              <span className="font-medium">
                Page {currentPage} of {totalPage}
              </span>
              <button
                onClick={() => gotoPage(currentPage + 1)}
                disabled={currentPage === totalPage}
                className={`transition-all bg-[#367f5780] p-2 rounded-full  ${
                  currentPage === totalPage
                    ? "cursor-not-allowed hover:bg-[#367f5780]"
                    : "cursor-pointer hover:bg-[#4e7e65]"
                } `}
              >
                <ArrowRightCircleIcon />
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* <Dialog
        open={isDialogOpen}
        onClose={handleDialogClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        sx={{
          "& .MuiDialog-paper": {
            width: "80%",
            maxWidth: "600px",
          },
        }}
      > */}
      {/* <div>
          <div className="w-full rounded-none text-white text-center bg-[#367f5780] text-2xl py-6 hover:bg-[#367f5780]">
            User Details
          </div>
          <div className="p-10 text-lg font-bold">
            <div>
              <p className="">
                Staff No.:{" "}
                <span className="font-normal">
                  {currentUserModelData.staffNo}
                </span>{" "}
              </p>
              <p>
                Operator Name:{" "}
                <span className="font-normal">
                  {currentUserModelData.operatorName}
                </span>
              </p>
              <p>
                Created By:{" "}
                <span className="font-normal">
                  {currentUserModelData.crtdUsr}
                </span>
              </p>
              <p>
                Created Date:{" "}
                <span className="font-normal">
                  {currentUserModelData.crtDt}
                </span>
              </p>
              <p>
                Active:{" "}
                <span className="font-normal">
                  {currentUserModelData.active}
                </span>
              </p>
              <p>
                Roles:{" "}
                <span className="font-normal">
                  {renderRoles(currentUserModelData.roleResponse)}
                </span> */}
      {/* <ul className="font-normal">
                  {currentUserModelData.roleResponse.map((role) => (
                    <li key={role?.roleId}>{role?.roleName}</li>
                  ))}
                </ul> */}
      {/* </p>
            </div>
          </div> */}
      {/* <hr className="mb-3 ml-2 mr-2" /> */}
      {/* </div>
      </Dialog> */}
      <Dialog
        open={openDeactivateDialog}
        onClose={handleCloseDeactivateDialog}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <div className="p-10">
          <h2 className="text-3xl font-medium mb-6">Deactivate User</h2>
          <p className="text-xl">
            Are you sure you want to deactivate user:{" "}
            <b>{selectedUser?.operatorName}</b>?
          </p>
          <div className="flex justify-end mt-8 gap-2">
            <Button onClick={handleCloseDeactivateDialog} variant="contained">
              Cancel
            </Button>
            <Button
              onClick={deactivateUser}
              variant="contained"
              color="error"
              sx={{
                backgroundColor: "red", // Or any other color
                color: "white", // Change text color if needed
                "&:hover": {
                  backgroundColor: "darkred",
                },
              }}
            >
              Deactivate
            </Button>
          </div>
        </div>
      </Dialog>
      {/* Snackbar */}
      <Snackbar
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleClose}
      >
        <Alert onClose={handleClose} severity={snackbar.type}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default UserManagement;
