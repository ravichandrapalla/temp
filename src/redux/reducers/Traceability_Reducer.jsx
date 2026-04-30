import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  TraceabilityDetails: {
    currentSelectedMenu: "",
  },
};

const TraceabilityDetailsReducer = createSlice({
  name: "Traceability",
  initialState: initialState,
  reducers: {
    addSelectedMenu: (state, action) => {
      state.TraceabilityDetails.currentSelectedMenu =
        action.payload.selectedMenu;
    },
    clearSelectedMenu: (state) => {
      state.TraceabilityDetails.currentSelectedMenu = "";
    },
  },
});

export const { addSelectedMenu, clearSelectedMenu } =
  TraceabilityDetailsReducer.actions;
export default TraceabilityDetailsReducer.reducer;
