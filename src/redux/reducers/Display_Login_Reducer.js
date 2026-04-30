//   export const DisplayLoginReducer = (
//   state = {
//     SbuId: 0,
//     StateId: 0,
//     User: "",
//     StaffNo: "",
//     Password: "",
//     isLoggedIn: false,
//     ModelId: "",
//     ProdYear: 0,
//     logintime: "",
//     ipAddress: "",

//   },
//   action
// ) => {
//   switch (action.type) {
//     case "DISPLAY_LOGIN":
//       state = { ...action.payload };
//       return state;
//     default:
//       return state;
//   }
// };
// src/redux/features/loginSlice.js

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  sbuId: 0,
  sbuName: null,
  StateId: 0,
  User: "",
  StaffNo: 0,
  Password: "",
  isLoggedIn: false,
  ModelId: 0,
  ProdYear: 0,
  logintime: "",
  ipAddress: "",
  user: null,
  serverTime: "",
};

export const loginSlice = createSlice({
  name: "login",
  initialState,
  reducers: {
    login: (state, action) => {
      //Renamed to 'login' for clarity
      state.isLoggedIn = true;
      state.ModelId = action.payload.ModelId;
      state.StaffNo = action.payload.StaffNo;
      state.ProdYear = action.payload.ProdYear;
      state.StateId = action.payload.StateId;
      state.sbuId = action.payload.sbuId;
      state.sbuName = action.payload.sbuName;
      state.login = action.payload;
      state.user = action.payload.user;
      state.modelName = action.payload.modelName;
      state.isAuthenticated = true;
      state.loading = false;
      state.error = null;
      state.serverTime = action.payload.serverTime;
      // ... set other properties from action.payload
    },
    logout: (state) => {
      state.isLoggedIn = false;
      state.ModelId = null;
      state.StaffNo = null;
      state.ProdYear = null;
      state.StateId = null;
      state.modelName = null;
      state.sbuId = null;
      state.login = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      state.serverTime = "";
    },
    displayLogin: (state, action) => {
      //Allows existing functionality to work if it's needed.
      return { ...state, ...action.payload };
    },
    loginFailure: (state, action) => {
      state.login = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = action.payload; // Store the error message
    },
    setLoading: (state, action) => {
      state.loading = action.payload; // Set loading state (true or false)
    },
  },
});

export const { login, logout, displayLogin, loginFailure } = loginSlice.actions;
export default loginSlice.reducer;
