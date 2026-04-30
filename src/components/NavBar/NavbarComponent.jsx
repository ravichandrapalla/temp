import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Navbar.css";
import logo from "../../assets/Bellcon.png";

import { useDispatch, useSelector } from "react-redux";

import RealTimeClock from "./components/RealTimeClock";
import { ArrowBigDownIcon, ArrowBigUpIcon, LogOut } from "lucide-react";

import { logout } from "../../redux/reducers/Display_Login_Reducer";
import ProfileHeader from "../common/ProfileHeader";
import clsx from "clsx";
import useBackend from "../../hooks/useBackend";
import { base_url, get_login_server_timings_url } from "../../utils/url";
import ServerClock from "../common/ServerClock";

// const UserProfile = ({ userData }) => {
//   const dispatch = useDispatch();

//   const userInitial = userData.charAt(0);
//   const [isProfileOpen, setIsProfileOpen] = useState(false);

//   const handleLogout = (command) => {
//     if (command === "Logout") {
//       dispatch(logout());

//       window.location.href = "/";
//     }
//   };

//   return (
//     <>
//       <div className="w-12 h-12 rounded-full  text-xl font-semibold grid place-content-center text-white cursor-pointer relative">
//         <button
//           onClick={() => setIsProfileOpen((prev) => !prev)}
//           className="rounded-full w-12 h-12 grid place-content-center"
//         >
//           {userInitial}
//         </button>
//         {isProfileOpen && (
//           <div className="fixed w-[150px] h-[120px] right-[22px] top-[4rem] bg-[#367f57c9] z-[1000] rounded-lg shadow-lg p-4">
//             <div className="absolute top-[-12px] right-2.5">
//               <svg
//                 xmlns="http://www.w3.org/2000/svg"
//                 width="24"
//                 height="24"
//                 viewBox="0 0 24 24"
//                 fill="#367f57c9"
//                 stroke="currentColor"
//                 stroke-width="0"
//                 stroke-linecap="round"
//                 stroke-linejoin="round"
//                 class="lucide lucide-arrow-big-up"
//                 aria-hidden="true"
//               >
//                 <path d="M9 18v-6H5l7-7 7 7h-4v6H9z"></path>
//               </svg>
//             </div>
//             {["Logout", "option 2"].map((item) => (
//               <button
//                 key={item}
//                 className="bg-transparent p-1 m-0 hover:bg-none"
//                 onClick={() => handleLogout(item)}
//               >
//                 {item === "Logout" ? <LogOut /> : item}
//               </button>
//             ))}
//           </div>
//         )}
//       </div>
//     </>
//   );
// };

const NavbarComponent = () => {
  //incoming time from backend is inthe format - "11:04:01"
  const { isBackendWorking } = useBackend({ url: base_url });
  const [time, setTime] = useState(
    useSelector((state) => {
      return state.login.serverTime;
    })
  );

  const userData = useSelector((state) => state?.login?.user?.SMFDBUserName);
  const { isAuthenticated } = useSelector((state) => state.login);
  const serverTime = useSelector((state) => {
    return state.login.serverTime;
  });

  const navigate = useNavigate();

  return (
    <nav className="w-full bg-[#367f5780] flex justify-between items-center overflow-hidden">
      <div
        className="logo-container cursor-pointer h-[7vh]"
        onClick={() => navigate("/mainmenu")}
      >
        <img src={logo} alt="Logo" className="logo" />
      </div>

      {/* <UserProfileMenu style={{ marginRight: "20px" }} />{" "} */}
      {/* Add the UserProfileMenu */}
      <div className="flex items-center space-x-2 mr-5">
        <div
          className={clsx(
            "w-[2rem] h-[2rem] mr-2 rounded-full grid place-content-center animate-pulse",
            isBackendWorking
              ? " shadow-[0_0_8px_8px_green] "
              : " shadow-[0_0_4px_4px_red]"
          )}
        >
          {isBackendWorking ? (
            <ArrowBigUpIcon fill="green" color="green" />
          ) : (
            <ArrowBigDownIcon fill="red" color="red" />
          )}
        </div>
        {!!isAuthenticated && (
          <>
            {serverTime && (
              <ServerClock serverTimeUrl={get_login_server_timings_url} />
            )}
            {userData && <ProfileHeader userData={userData} />}
          </>
        )}
      </div>
    </nav>
  );
};

export default NavbarComponent;
