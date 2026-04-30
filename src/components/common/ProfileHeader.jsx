import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../redux/reducers/Display_Login_Reducer";
import IconButton from "@mui/material/IconButton";
import Avatar from "@mui/material/Avatar";
import Menu from "@mui/material/Menu";
import Divider from "@mui/material/Divider";
import MenuItem from "@mui/material/MenuItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import SettingsIcon from "@mui/icons-material/Settings";
import PersonIcon from "@mui/icons-material/PersonAdd";
import LogoutIcon from "@mui/icons-material/Logout";
import { Grid, Tooltip } from "@mui/material";
import { useNavigate } from "react-router-dom";
import {
  Box,
  ChartArea,
  ClipboardCheck,
  TextSearch,
  User,
  UserPlus,
  UserPlus2,
  UserPlusIcon,
  UserRoundPlus,
  UserRoundPlusIcon,
} from "lucide-react";
import { ManageAccounts, ManageSearch } from "@mui/icons-material";

const ProfileHeader = ({ userData }) => {
  const staffNo = useSelector((state) => state?.login?.user?.SMFDBUserName);
  const currUserRoles = useSelector((state) => state?.login?.user?.Roles);

  const userRole = currUserRoles
    ?.map((role) => role.split(" ").filter(Boolean))
    .flat();

  const isOperator = userRole?.includes("Operator");

  const [anchorSt, setAnchorSt] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const open = Boolean(anchorSt);
  const handleClick = (e) => {
    e.preventDefault();
    setAnchorSt(e.currentTarget);
  };
  const handleClose = () => {
    setAnchorSt(null);
  };
  const handleLogout = () => {
    dispatch(logout());
    window.location.href = "/";
  };

  const roles = [
    "INSP Incharge",
    "PCBTS Incharge",
    "FT Incharge",
    "FQA Incharge",
    "Admin",
  ];

  const LotAccess = currUserRoles?.some((role) => roles.includes(role));

  return (
    <div className="flex justify-end items-center">
      <IconButton onClick={handleClick} size="small">
        <Avatar alt="user" src="" sx={{ width: 40, height: 40 }} />
      </IconButton>
      <Menu
        anchorEl={anchorSt}
        open={open}
        onClose={handleClose}
        // onClick={""}
        PaperProps={{
          className: "rounded-xl shadow-lg p-2 w-56 bg-white",
        }}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      >
        {/* <MenuItem onClick={() => ""}>
          <ListItemIcon>
            <PersonIcon fontSize="small" />
          </ListItemIcon>
          View Profile
        </MenuItem>
        <MenuItem onClick={""}>
          <ListItemIcon>
            <SettingsIcon fontSize="small" />
          </ListItemIcon>
          Settings
        </MenuItem> */}

        <MenuItem>
          <ListItemIcon>
            <p className="font-semibold text-gray-800">{staffNo}</p>
          </ListItemIcon>
        </MenuItem>
        {/* <Divider /> */}

        <Grid
          container
          spacing={2}
          columns={{ sm: 3, md: 3 }}
          sx={{ paddingLeft: "0.5rem" }}
        >
          {!isOperator && (
            <Grid item xs={2} sm={2} md={2}>
              <Tooltip title="ADD / UPDATE UESR" placement="bottom">
                <IconButton
                  onClick={() => {
                    navigate("/userActions");
                    handleClose();
                  }}
                >
                  <UserPlus color="#0d9488" />
                </IconButton>
              </Tooltip>
            </Grid>
          )}

          {LotAccess && (
            <Grid item xs={2} sm={2} md={2}>
              <Tooltip title="Lot Screen" placement="bottom">
                <IconButton
                  onClick={() => {
                    navigate("/LotSampleDetails");
                    handleClose();
                  }}
                >
                  <Box color="#0d9488" />
                </IconButton>
              </Tooltip>
            </Grid>
          )}

          {currUserRoles?.includes("Admin") && (
            <>
              <Grid item xs={2} sm={2} md={2}>
                <Tooltip title="Production Statistics" placement="bottom">
                  <IconButton
                    onClick={() => {
                      navigate("/ProductionStatistics");
                      handleClose();
                    }}
                  >
                    <ChartArea color="#0d9488" />
                  </IconButton>
                </Tooltip>
              </Grid>

              <Grid item xs={2} sm={2} md={2}>
                <Tooltip title="Production TestMaster" placement="bottom">
                  <IconButton
                    onClick={() => {
                      navigate("/productionTestMaster");
                      handleClose();
                    }}
                  >
                    <ClipboardCheck color="#0d9488" />
                  </IconButton>
                </Tooltip>
              </Grid>
            </>
          )}

          {/* <Grid item xs={2} sm={2} md={2}>
            <IconButton></IconButton>
          </Grid>
          <Grid item xs={2} sm={2} md={2}>
            <IconButton></IconButton>
          </Grid> */}
        </Grid>

        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" className="text-red-500" />
          </ListItemIcon>
          <span className="text-red-500">Logout</span>
        </MenuItem>
      </Menu>
    </div>
  );
};

export default ProfileHeader;
