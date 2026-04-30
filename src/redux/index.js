import { combineReducers } from "redux";
import { DisplayLoginReducer } from "./reducers/Display_Login_Reducer";

const allReducers = combineReducers({
  DisplayLogin: DisplayLoginReducer,
});

export default allReducers;
