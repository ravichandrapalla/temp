// import React, { useState, useContext } from "react";
// import {
//   AppBar,
//   Toolbar,
//   IconButton,
//   Avatar,
//   Menu,
//   MenuItem,
//   ListItemIcon,
//   //   ExitToAppIcon,
// } from "@mui/material";
// import PersonIcon from "@mui/icons-material/Person";
// import SettingsIcon from "@mui/icons-material/Settings";
// import { useAuth } from "../../AuthProvider/AuthContext"; // Custom Auth Hook (explained below)
// import { Link } from "react-router-dom"; // Assuming you're using react-router-dom

// function UserProfileMenu({ style }) {
//   const { user, logout } = useAuth();
//   const [anchorEl, setAnchorEl] = useState(null);

//   const handleClick = (event) => {
//     setAnchorEl(event.currentTarget);
//   };

//   const handleClose = () => {
//     setAnchorEl(null);
//   };

//   const handleSettingsClick = () => {
//     handleClose();
//     // Navigate to settings page (assuming you have a route named "/settings")
//     // Or implement a settings modal/component here
//     // See the Notes section below for how to manage this.
//     <Link to="/settings" />;
//   };

//   const handleLogoutClick = () => {
//     handleClose();
//     logout(); // Call the logout function from your AuthContext
//   };

//   return (
//     <React.Fragment>
//       <Toolbar style={style}>
//         <IconButton
//           color="inherit"
//           onClick={handleClick}
//           aria-label="user profile"
//           aria-haspopup="true"
//         >
//           {user ? (
//             <Avatar alt={user.name} src={user.avatar} /> // If user is logged in
//           ) : (
//             <PersonIcon /> // If user is not logged in, show a generic person icon
//           )}
//         </IconButton>
//       </Toolbar>
//       <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
//         {user && ( // Only show options if the user is logged in
//           <>
//             <MenuItem onClick={handleSettingsClick}>
//               <ListItemIcon>
//                 <SettingsIcon />
//               </ListItemIcon>
//               Settings
//             </MenuItem>
//             <MenuItem onClick={handleLogoutClick}>
//               <ListItemIcon>
//                 <ExitToAppIcon />
//               </ListItemIcon>
//               Logout
//             </MenuItem>
//           </>
//         )}
//       </Menu>
//     </React.Fragment>
//   );
// }

// export default UserProfileMenu;
