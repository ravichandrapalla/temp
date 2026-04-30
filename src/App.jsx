import { lazy, Suspense, useState } from "react";
import "./App.css";
import LoginComponent from "./components/Login/LoginComponent";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Outlet,
} from "react-router-dom";
import NavbarComponent from "./components/NavBar/NavbarComponent";
import Mainmenu from "./components/MainMenu/Mainmenu";
import PreProd from "./components/pre-prod/preprod";
import IGStores from "./components/IGStores/IGStores";
import QAComponent from "./components/IGQA/QAComponent";

import SideBar from "./components/SideBar.jsx/SideBar";
import { Provider } from "react-redux";
import store from "./redux/store";
import MainMenu from "./components/MainMenu/Mainmenu";
import Footer from "./components/common/Footer";
import Prod from "./components/production/Prod";
import CustomModal from "./components/common/CustomModal";
import QATestStatus from "./components/IGQA/QATestStatus";
import Login from "./components/Login/Login";
import AddUser from "./components/Admin/UserActions";
import UserActions from "./components/Admin/UserActions";
import AppLayout from "./components/common/AppLayout";
import UpdateUser from "./components/Admin/UpdateUser/UpdateUser";
import ViewUser from "./components/Admin/ViewUser/ViewUser";
import UserManagement from "./components/UserManagement/UserManagement";
import ProductionStatistics from "./components/ProductionStatistics/ProductionStatistics";
import LotSampleDetails from "./components/LotSample/LotSampleDetails";
import { ErrorBoundary } from "react-error-boundary";

import TraceabilityHome from "./components/Traceability/TraceabilityHome";
import ForgetPassword from "./components/ForgetPassword/ForgetPassword";
import DashBoardHome from "./components/Dashboard/DashBoardHome";
import TestMasterSteps from "./components/ProductionTestMaster/Components/TestMasterSteps";
import ProductionTestMasterHome from "./components/ProductionTestMaster/ProductionTestMasterHome";

function App() {
  return (
    <div className="w-screen h-screen overflow-hidden">
      <div className="h-full w-full flex flex-col ">
        <ErrorBoundary fallback={<p>something went wrong at root level</p>}>
          <Suspense fallback={<p>Routes loading.....</p>}>
            <Provider store={store}>
              <div className="h-full w-full">
                <Router>
                  <Routes>
                    <Route path="/login" element={<LoginComponent />} />
                    <Route
                      path="/forgetPassword"
                      element={<ForgetPassword />}
                    />
                    <Route path="/" element={<AppLayout />}>
                      <Route path="/mainmenu" element={<MainMenu />} />
                      <Route path="/userActions" element={<UserActions />} />
                      <Route path="/preprod" element={<PreProd />} />
                      <Route path="/customModal" element={<CustomModal />} />
                      <Route path="/production" element={<Prod />} />
                      <Route
                        path="/traceability"
                        element={<TraceabilityHome />}
                      />
                      <Route path="/dashboard" element={<DashBoardHome />} />
                      <Route path="/igstores" element={<IGStores />} />
                      <Route path="/preprod/igstores" element={<IGStores />} />
                      <Route path="/qa" element={<QAComponent />} />
                      <Route path="/qateststatus" element={<QATestStatus />} />
                      <Route path="/updateUser" element={<UpdateUser />} />
                      <Route path="/viewUser" element={<ViewUser />} />
                      <Route
                        path="/userManagement"
                        element={<UserManagement />}
                      />
                      <Route
                        path="/lotSampleDetails"
                        element={<LotSampleDetails />}
                      />
                      <Route
                        path="/ProductionStatistics"
                        element={<ProductionStatistics />}
                      />
                      <Route
                        path="/productionTestMaster"
                        element={<ProductionTestMasterHome />}
                      />
                    </Route>
                  </Routes>
                </Router>
              </div>
            </Provider>
          </Suspense>
        </ErrorBoundary>
      </div>
    </div>
  );
}

export default App;
