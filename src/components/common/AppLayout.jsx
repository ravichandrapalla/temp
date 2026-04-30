import React, { useCallback, useEffect, useState } from "react";
import { Outlet, replace, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import useAutoLogout from "../../hooks/useAutoLogout";
import { logout } from "../../redux/reducers/Display_Login_Reducer";
import Footer from "./Footer";
import NavbarComponent from "../NavBar/NavbarComponent";
import SafeError from "./SafeError";

const AppLayout = ({ children }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const userLoginDetails = useSelector((state) => state?.login);

  const storeData = useSelector((state) => state?.login?.login);
  const { productionType } = useSelector(
    (state) => state?.productionDetails?.productionDetails
  );

  const [loggedIn, setLoggedIn] = useState(userLoginDetails.isAuthenticated);

  useEffect(() => {
    if (!loggedIn) {
      dispatch(logout());
      return navigate("/login");
    }
  }, [loggedIn]);
  const handleLogout = useCallback(() => {
    dispatch(logout());

    navigate("/login", { replace: true });
  }, [dispatch, navigate]);
  useAutoLogout(handleLogout, 20 * 60 * 1000);

  return (
    <div className="w-full h-screen flex flex-col overflow-hidden ">
      <div className="overflow-hidden ">
        <NavbarComponent />
      </div>

      <div className="flex-1 relative w-full overflow-hidden  flex">
        <SafeError loadingText="Loading dashboard...">
          <Outlet />
        </SafeError>
        <Footer
          data={storeData}
          prodType={productionType}
          userLoginDetails={userLoginDetails}
        />
      </div>
    </div>
  );
};

export default AppLayout;
