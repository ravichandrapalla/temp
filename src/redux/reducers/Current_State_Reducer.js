import { createReducer, createSlice } from "@reduxjs/toolkit";
import React from "react";

const initialState = {
  currentView: "preprod",
};

const currentStateReducer = createSlice({
  name: "currentState",
  initialState: initialState,
  reducers: {
    setCurrentView: (state, action) => {
      state.currentView = action.payload;
    },
  },
});

export const { setCurrentView } = currentStateReducer.actions;
export default currentStateReducer.reducer;
