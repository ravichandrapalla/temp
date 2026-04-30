import { combineReducers } from "redux";
import { DisplayLoginReducer } from "./reducers/Display_Login_reducer";

const allReducers = combineReducers({
    DisplayLogin: DisplayLoginReducer,
}
);