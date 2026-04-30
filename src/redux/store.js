import { configureStore } from "@reduxjs/toolkit";
import loginReducer from "./reducers/Display_Login_Reducer";
import currentStateReducer from "./reducers/Current_State_Reducer";
import productionReducer from "./reducers/Production_Details_Reducer";
import traceabilityReducer from "./reducers/Traceability_Reducer";

const store = configureStore({
  reducer: {
    login: loginReducer, //Use the "login" key.
    currentState: currentStateReducer,
    productionDetails: productionReducer,
    traceability: traceabilityReducer,
  },
});

export default store;
