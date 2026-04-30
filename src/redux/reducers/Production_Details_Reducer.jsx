import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  productionDetails: {
    productionType: {},
    productionSubTipe: {},
    activeProcessDetails: {},
    processId: "",
    activeProcessCode: "",
    unitType: "",
    isStqcUser: false,
  },
};

const productionDetailsReducer = createSlice({
  name: "productionDetails",
  initialState: initialState,
  reducers: {
    addProductTypeDetails: (state, action) => {
      state.productionDetails.productionType = action.payload.productType;
      state.productionDetails.productionSubType = action.payload.productSubType;
      state.productionDetails.unitType = action.payload.unitType;
    },
    setActiveProdDetails: (state, action) => {
      state.productionDetails.activeProcessDetails = action.payload.prodId;
    },
    setActiveProcessDetails: (state, action) => {
      state.processId = action.payload.processId;
      state.activeProcessCode = action.payload.activeProcessCode;
    },
    setIsStqcUser: (state, action) => {
      state.productionDetails.isStqcUser = action.payload.isStqcUser;
    },
  },
});

export const {
  addProductTypeDetails,
  setActiveProdDetails,
  setActiveProcessDetails,
  setIsStqcUser,
} = productionDetailsReducer.actions;
export default productionDetailsReducer.reducer;
