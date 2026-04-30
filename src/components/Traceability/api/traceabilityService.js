import axios from "axios";
import {
  mapToNewPayload,
  mapLinkPayload,
  mapComponentPayload,
} from "../utils/payloadMapper";
import {
  getComponentDetailsByPcbOrUnitTypeApi,
  getConfigDetailsByReqNo,
  getDetailsBySerialNumberApi,
  getOpearatorDetailsByStaffNo,
  getOperationLogsByPcbApi,
  getSmfIgRefNoCompleteDetails,
} from "../../../utils/traceabilityUrls";
import { Button } from "@mui/material";

/**
 * get details by serial number (initial / LINK)
 * old API path variable you provided (replace with real)
 */
export const getDetailsBySerialNumber = async (payload) => {
  // payload: { serialNumber, SbuID, Model, prodYear }
  const { pcbNo, modelId, sbuId, prodYear, label } = payload;

  // const body = mapToNewPayload(payload);
  // const res = await axios.get(
  //   `${getDetailsBySerialNumberApi}?pcbNo=${pcbNo}&modelId=${modelId}&sbuId=${sbuId}&prodYear=${prodYear}&key=${label}`
  // );
  const passingPayload = {
    pcbNo: pcbNo,
    modelId: modelId,
    sbuId: sbuId,
    prodYear: prodYear,
    key: label,
  };
  try {
    const res = await axios.post(
      `${getDetailsBySerialNumberApi}`,
      passingPayload
    );

    return res.data;
  } catch (error) {
    console.log("error", error);
    throw error;
  }
};

export const getOperationLogsByPcb = async (payload) => {
  const {
    uniqueItemId,
    modelId,
    sbuId,
    prodYear,
    prodId,
    key,
    boardType,
    stateId,
  } = payload;
  console.log("payload value --> ", payload);
  // const res = await axios.get(
  //   `${getOperationLogsByPcbApi}?pcbNo=${uniqueItemId}&modelId=${modelId}&sbuId=${sbuId}&prodYear=${prodYear}&prodId=${prodId}&boardType=${
  //     key || boardType
  //   }`
  // );
  const finalPaylaod = {
    stateId,
    pcbNo: uniqueItemId,
    modelId: modelId,
    sbuId: sbuId,
    prodYear: prodYear,
    prodId: prodId,
    boardType: key || boardType,
  };
  try {
    const res = await axios.post(`${getOperationLogsByPcbApi}`, finalPaylaod);
    return res.data;
  } catch (error) {
    console.log("error", error);
    throw error;

    // const { msgHeader, msg, msgType } = error.ShowMessage;
    // if (msg) {
    //   modal.show({
    //     header: msgHeader,
    //     msg: msg,
    //     status: "error",
    //     footer: null,
    //   });
    // }
  }
};

export const getDetailsBySerialNumberLink = async (payload) => {
  // payload includes processType for LINK
  const body = mapLinkPayload(payload);

  const res = await axios.post("/traceability/searchBySerialNumber", body);
  return res.data;
};

export const getComponentDetails = async (payload) => {
  const body = mapComponentPayload(payload);
  const res = await axios.post("/traceability/searchBySerialNumber", body);
  return res.data;
};

export const getOperatorInfo = async (payload) => {
  const { staffNo, modelId, sbuId } = payload;
  const finalPayload = {
    staffNo,
    modelId,
    sbuId,
  };
  try {
    const res = await axios.post(
      `${getOpearatorDetailsByStaffNo}`,
      finalPayload
    );
    return res.data;
  } catch (error) {
    console.log("error", error);
    throw error;
  }
};

export const getOSDDetails = async (payload) => {
  // type: 'CONFIG', ConfigID, PartSlNo
  const { configReqNo, modelId, sbuId, prodYear, prodId, stateId } = payload;
  const finalPayload = {
    stateId,
    configReqNo: configReqNo,
    modelId: modelId,
    sbuId: sbuId,
    prodYear: prodYear,
    prodId: prodId,
  };

  try {
    const res = await axios.post(`${getConfigDetailsByReqNo}`, finalPayload);
    return res.data;
  } catch (error) {
    console.log("error", error);
    throw error;
  }
};

export const getSmfIgRefNoCompleteDetailsFn = async (payload) => {
  const { smfIgRefNo, modelId, sbuId, prodYear, prodId } = payload;
  const finalPayload = {
    smfIgRefNo: smfIgRefNo,
    modelId: modelId,
    sbuId: sbuId,
    prodYear: prodYear,
    prodId: prodId,
  };
  try {
    const res = await axios.post(
      `${getSmfIgRefNoCompleteDetails}`,
      finalPayload
    );
    return res.data;
  } catch (error) {
    console.log("error", error);
    throw error;
  }
};
export const getComponentDetailsByPcbOrUnitTypeFn = async (payload) => {
  // const { pcbNo, modelId, sbuId, prodYear, prodId, pcbOrUnitType } = payload;
  console.log("traces -->", payload);
  const { pcbNo, modelId, sbuId, prodYear, prodId, pcbOrUnitType, stateId } =
    payload;
  const finalPayload = {
    pcbNo: pcbNo,
    modelId: modelId,
    sbuId: sbuId,
    prodYear: prodYear,
    prodId: prodId,
    pcbOrUnitType: pcbOrUnitType,
    stateId: stateId,
  };
  try {
    const res = await axios.post(
      `${getComponentDetailsByPcbOrUnitTypeApi}`,
      finalPayload
    );
    return res.data;
  } catch (error) {
    console.log("error", error);
    throw error;
  }
};
