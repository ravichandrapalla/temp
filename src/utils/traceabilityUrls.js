import { base_url } from "./url";

//Traceability
export const getDetailsBySerialNumberApi = `${base_url}/TC/getDetailsBySerialNo`;
export const getOperationLogsByPcbApi = `${base_url}/TC/getOperationLogsByPcb`;
export const getOpearatorDetailsByStaffNo = `${base_url}/TC/getOpearatorDetailsByStaffNo`;
export const getConfigDetailsByReqNo = `${base_url}/TC/getConfigDetailsByReqNo`;
export const getSmfIgRefNoCompleteDetails = `${base_url}/TC/getSmfIgRefNoCompleteDetails`;
export const getComponentDetailsByPcbOrUnitTypeApi = `${base_url}/TC/getComponentDetailsByPcbOrUnitType`;
export const getSearchOperatorDetails = `${base_url}/TC/searchOperator`;
export const getReworkReplacementData = `${base_url}/TC/getReworkReplacementData`;
export const getUnitHistoryDetails = `${base_url}/TC/getUnitHistoryDetails`;
export const getMaterialAndIgstoreMaindDetails = `${base_url}/TC/getMaterialAndIgstoreMaindDetails`;
export const getSmfUtilizationDetails = `${base_url}/TC/getSmfUtilizationDetails`;
export const getDaywiseUnitDetails = `${base_url}/TC/getDaywiseUnitDetails`;
export const getSerialwiseUnitDetails = `${base_url}/TC/getSerialwiseUnitDetails`;
export const getUnitDetailsBySmfIgRefNo = `${base_url}/TC/getUnitDetailsBySmfIgRefNo`;
export const getSmfUtilizedAndNonUtilizedDetails = `${base_url}/TC/getSmfUtilizedAndNonUtilizedDetails`;

// /TC/getComponentDetailsByPcbOrUnitType?pcbNo=CTNAD09002&modelId=1&sbuId=1&prodYear=2025&prodId=4&pcbOrUnitType=TG
