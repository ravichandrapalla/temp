// import React from "react";
// import {
//   BrowserRouter as Router,
//   Routes,
//   Route,
//   Navigate,
//   useNavigate,
//   HashRouter,
// } from "react-router-dom";
// import LoginComponent from "./components/Login/LoginComponent";
// import { useSelector } from "react-redux";
// import { Provider } from "react-redux";
// import store from "./redux/store";
// import { useState } from "react";
// import Mainmenu from "./components/MainMenu/Mainmenu";
// // Import your components
// import PreProd from "./components/pre-prod/PreProd";
// import IGStores from "./components/IGStores/IGStores";
// import QAComponent from "./components/IGQA/QAComponent";
// import NavbarComponent from "./components/NavBar/NavbarComponent";
// import { AuthProvider } from "./AuthProvider/AuthContext";

// const wrapSuspense = (Component) => {
//   return React.Suspense(Component);
// };

// const ProductionRoutes = () => {
//   const [isLoggedIn, setIsLoggedIn] = useState(false);
//   return (
//     <>
//       <NavbarComponent />
//       <AuthProvider>
//         <Provider store={store}>
//           <HashRouter>
//             <Routes>
//               <Route path="/" element={<LoginComponent />} />
//               <Route path="/menu" element={<Mainmenu />} />
//               {/* Redirect to MainMenu if logged in */}
//               {isLoggedIn && <Route path="*" element={<Mainmenu />} />}
//               {/* <Route path="/user" element={<UserProfileMenu />} /> */}
//               {/* <UserProfileMenu style={{ marginLeft: "auto" }} /> */}
//               <Route path="/preprod" element={<PreProd />} />
//               <Route path="/igstores" element={<IGStores />} />
//               <Route path="/qa" element={<QAComponent />} />
//               <Route path="/preprod/igstores" element={<IGStores />} />
//             </Routes>
//           </HashRouter>
//         </Provider>
//       </AuthProvider>
//     </>
//   );
// };

// export default ProductionRoutes;
