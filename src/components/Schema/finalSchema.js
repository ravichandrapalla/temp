import * as yup from "yup";

import {
  pcbNo,
  smfigRefNo,
  pcbType,
  operationType,
  operatorId,
  operationStatus,
  qty,
  lmOperation,
  facilityName,
  inwardReason,
  inwardRemarks,
  outwardReason,
  outwardRemarks,
  passedQty,
  failedQuanity,
  outwardStatus,
  operation,
  lotNo,
  lotSize,
  stageType,
  testingFacility,
  osd,
  comPort,
  confirmTrunk,
  trunkSize,
  warehouseNo,
  boxNo,
  pcbNos,
  singleBoard,
  pcbSide,
  lineNo,
  grNo,
  partNo,
  batchNo,
  description,
  dataCode,
  oem,
  authDistributor,
  bombId,
  igstoreId,
  igMainId,
  inchargeId,
  uadmNo,
  smtOperationType,
  dcNo,
  pled,
  dled,
  fallSensorSerialNo,
  depleteSensorSerialNo,
  contrastSensorSerialNo,
  lengthSensorSerialNo,
  bundleId,
  qty_with_0,
  partType,
  stringVarientOne,
  faultCode,
  serialNumber,
  tPcbNo,
  unitNoFromFlcu,
  flcuNo,
  partNoSn,
  sensorNo,
} from "./baseSchemas";

// LM
export const LM_OPR1_Schema = yup.object({
  pcbNo,
  operationType,
  operatorId,
  inwardReason,
  pcbType,
  operationStatus,
  qty,
  operation: lmOperation,
});

// FP
export const FP_IN_Schema = yup.object({
  smfigRefNo,
  qty,
  facilityName,
  pcbType,
  operatorId,
  inwardReason,
});

export const FP_OPR1_Schema = yup.object({
  smfigRefNo,
  pcbType,
  operationType,
  operationStatus,
  passedQty,
  failedQuanity,
});

export const FP_OUT_Schema = yup.object({
  smfigRefNo,
  qty,
  facilityName,
  pcbType,
  operatorId,
  outwardStatus,
  outwardRemarks,
});

// SMT
export const SMT_IN_Schema = yup.object({
  singleBoard,
  pcbNo,
  qty,
  facilityName,
  pcbType,
  inchargeId,
  inwardReason,
  inwardRemarks,
});

export const SMT_CE_Schema = yup.object({
  smfigRefNo,
  pcbSide,
  lineNo,
  grNo,
  partNo,
  batchNo,
  description,
  dataCode,
  qty: qty_with_0,
  oem,
  authDistributor,
  bombId,
  igstoreId,
  igMainId,
});

export const SMT_OPR1_Schema = yup.object({
  singleBoard,
  pcbSide,
  lineNo,
  pcbNo,
  pcbType,
  operationType: smtOperationType,
  operationStatus,
  operation,
});

export const SMT_OPR2_Schema = yup.object({
  pcbSide,
  pcbNo,
  operationStatus,
  operationType,
  pcbType,
  operation,
});

export const SMT_OUT_Schema = yup.object({
  pcbNo,
  qty,
  facilityName,
  pcbType,
  inchargeId,
  outwardReason,
  outwardRemarks,
});

// WS
export const WS_IN_Schema = yup.object({
  singleBoard,
  pcbNo,
  qty,
  facilityName,
  pcbType,
  operatorId,
  inwardReason,
  // inwardRemarks,
});

export const WS_CE_Schema = yup.object({
  smfigRefNo,
  pcbSide,
  lineNo,
  grNo,
  partNo,
  batchNo,
  description,
  dataCode,
  qty: qty_with_0,
  oem,
  authDistributor,
  bombId,
  igstoreId,
  igMainId,
});

export const S_WS_CE_SCHEMA = yup.object({
  smfigRefNo: bundleId,
  pcbSide,
  lineNo,
  qty: qty_with_0,
  facilityName,
});

export const WS_OPR1_Schema = yup.object({
  singleBoard,
  pcbSide,
  lineNo,
  pcbNo,
  pcbType,
  operationType,
  operationStatus,
  operation,
});

export const S_WS_OPR1_Schema = yup.object({
  lineNo,
  pcbSide,
  operationType,
  bundleId,
  qty: qty_with_0,
  operation,
});

export const S_WS_OPR2_Schema = yup.object({
  lineNo,
  pcbSide,
  operationType,
  bundleId,
  qty: qty_with_0,
  operation,
  operationStatus,
});

export const WS_OPR2_Schema = yup.object({
  pcbSide,
  pcbNo,
  operationStatus,
  operationType,
  pcbType,
  operation: lmOperation,
});

export const WP_OUT_Schema = yup.object({
  pcbNo,
  qty,
  facilityName,
  pcbType,
  operatorId,
  outwardReason,
  outwardRemarks,
});

// INSP
export const INSP_IN_Schema = yup.object({
  pcbNo,
  qty,
  facilityName,
  pcbType,
  operatorId,
  inwardReason,
  inwardRemarks,
});

export const INSP_OPR1_Schema = yup.object({
  pcbNo,
  operationType,
  pcbType,
  operationStatus,
  operation,
});

export const INSP_OPR2_Schema = yup.object({
  lotNo,
  lotSize,
  stageType,
  testingFacility,
  pcbNo,
  operationType,
  pcbType,
  operationStatus,
  osd,
});

export const INSP_OUT_Schema = yup.object({
  pcbNo,
  qty,
  facilityName,
  pcbType,
  operatorId,
  outwardReason,
  outwardRemarks,
});

// PCBTS
export const PCBTS_IN_Schema = yup.object({
  pcbNo,
  qty,
  facilityName,
  pcbType,
  operatorId,
  inwardReason,
  inwardRemarks,
});

export const PCBTS_OPR1_Schema = {
  pcbNo,
  pcbType,
  operationType,
  operationStatus,
};

export const PCBTS_OPR2_Schema = yup.object({
  pcbNo,
  pcbType,
  operationType,
  operationStatus,
  operation,
  faultCode,
});

export const PCBTS_OPR3_Schema = yup.object({
  pcbNo,
  pcbType,
  operationType,
  comPort,
  operationStatus,
  operation,
});

export const PCBTS_OUT_Schema = yup.object({
  pcbNo,
  qty,
  facilityName,
  pcbType,
  operatorId,
  outwardReason,
  outwardRemarks,
});

// MA
export const MA_IN_Schema = yup.object({
  uadmNo,
  qty,
  facilityName,
  pcbType,
  inwardReason,
});

export const MA_CE_Schema = yup.object({
  smfigRefNo,
  pcbSide,
  lineNo,
  grNo,
  partNo,
  batchNo,
  description,
  dataCode,
  qty,
  oem,
  authDistributor,
  bombId,
  igstoreId,
  igMainId,
});

export const MA_OPR1_Schema = yup.object({
  uadmNo,
  pcbSide,
  lineNo,
  pcbType,
  operationType,
  operationStatus,
  operation,
});

export const S_MA_OPR1_Schema = yup.object({
  lineNo,
  operationType,
  pcbSide,
  bundleId,
  qty: qty_with_0,
  operation,
});

export const S_MA_OPR2_Schema = yup.object({
  sensorType: operationType,
  lineNo,
  bundleId,
  operationType,
  qty: qty_with_0,
  fromPartNo: operationType,
  toPartNo: operationType,
});

export const S_MA_OPR3_Schema = yup.object({
  partNo: sensorNo,
  operationType,
  operationStatus,
});

export const MA_OPR3_Schema = yup.object({
  pcbNo,
  operationType,
  pcbType,
  pled,
  dled,
  operationStatus,
});

export const MA_OPR4_Schema = yup.object({
  pcbNo,
  operationType,
  pcbType,
  fallSensorSerialNo: sensorNo,
  depleteSensorSerialNo: sensorNo,
  contrastSensorSerialNo: sensorNo,
  lengthSensorSerialNo: sensorNo,
  operationStatus,
});

export const MA_OPR5_Schema = yup.object({
  pcbNo,
  operationType,
  pcbType,
  operationStatus,
});

export const MA_OUT_Schema = yup.object({
  uadmNo,
  qty,
  facilityName,
  pcbType,
  inchargeId,
  outwardReason,
  outwardRemarks,
});

// DSC
export const DSC_IN_Schema = yup.object({
  pcbNo,
  qty,
  facilityName,
  pcbType,
  operatorId,
  inwardReason,
  inwardRemarks,
});

export const DSC_OUT_Schema = yup.object({
  pcbNo,
  qty,
  facilityName,
  pcbType,
  operatorId,
  outwardReason,
  outwardRemarks,
});

// FT
export const FT_IN_Schema = yup.object({
  pcbNo,
  qty,
  facilityName,
  pcbType,
  operatorId,
  inwardReason,
  inwardRemarks,
});

export const FT_OPR1_Schema = yup.object({
  pcbNo,
  operationType,
  pcbType,
  operationStatus,
  operation,
});

export const FT_OPR2_Schema = yup.object({
  lotNo,
  lotSize,
  stageType,
  testingFacility,
  pcbNo,
  operationType,
  pcbType,
  operationStatus,
  osd,
});

export const FT_OPR3_Schema = yup.object({
  pcbNo,
  flcuNo: flcuNo,
  unitNoFromFlcu: unitNoFromFlcu,
  flcuStatus: operationStatus,
});

export const FT_OUT_Schema = yup.object({
  pcbNo,
  qty,
  facilityName,
  pcbType,
  operatorId,
  outwardReason,
  outwardRemarks,
});

// FQA
export const FQA_IN_Schema = yup.object({
  pcbNo,
  qty,
  facilityName,
  pcbType,
  operatorId,
  inwardReason,
  inwardRemarks,
});

export const FQA_OPR1_Schema = yup.object({
  pcbNo,
  operationType,
  pcbType,
  operationStatus,
  operation,
});

export const FQA_OPR2_Schema = yup.object({
  lotNo,
  lotSize,
  stageType,
  testingFacility,
  pcbNo,
  operationType,
  pcbType,
  operationStatus,
  osd,
});

export const FQA_OUT_Schema = yup.object({
  pcbNo,
  qty,
  facilityName,
  pcbType,
  operatorId,
  outwardReason,
  outwardRemarks,
});

// DISPATCH
export const DISP_OPR1_Schema = yup.object({
  confirmTrunk,
  maxTrunkSize: yup.number().required,
  trunkSize: yup
    .number()
    .required("Trunk Size is required")
    .max(yup.ref("maxTrunkSize"), "Remaining Package Qty high"),
  SMF_IGREF: smfigRefNo,
  warehouseNo,
  boxNo,
  pcbNos,
});

export const V_DISP_OPR1_Schema = yup.object({
  trunkSize,
  SMF_IGREF: smfigRefNo,
  warehouseNo,
  boxNo,
  pcbNo,
});

// Reassciation
export const REASSOCITION_SCHEMA = yup.object({
  board: operation,
  oldNo: tPcbNo,
  parentNo: tPcbNo,
  newNo: tPcbNo,
  remark: outwardRemarks,
});

// LOT APPORVAL
export const LOT_APPORVAL_SCHEMA = yup.object({
  model: pcbType,
  prodYear: pcbType,
  unitType: pcbType,
  sbu: pcbType,
  lot: pcbType,
  startPcbNo: pcbType,
  endPcbNo: pcbType,
});

export const IG_STORE_CREATE_SMF_SCHEMA = yup.object({
  partType,
  partNo: partNoSn,
  dateCode: stringVarientOne,
  partDescription: stringVarientOne,
  qty: qty_with_0,
  batchCode: stringVarientOne,
  packageCount: qty_with_0,
  // smfigRefNo: smfigRefNo,
});

export const searchSerialNo = yup.object({
  serial: tPcbNo,
});

export const searchSerialNoDynamic = yup.object({
  serial: tPcbNo,
});

export const traceabilityPcbNoVal = yup.object({
  pcbNo: tPcbNo,
});

export const SMT_OUT_PDF = yup.object({
  pcbNo: pcbNo,
  testType: yup.string().required("This field is required"),
});

export const pcbNoValidationSchema = yup.object({
  pcbNo: tPcbNo,
});

export const IG_QAQC_SCHEMA = yup.object({
  searchText: smfigRefNo,
});

// DASHBOARD
export const REWORK_ANALYSIS_SCHEMA = yup.object({
  model: pcbType,
  unitType: pcbType,
  pcbType: pcbType,
  processType: pcbType,
  category: pcbType,
});
