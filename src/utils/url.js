// export const base_url = "http://172.193.9.167:5000"; // Kartick
export const base_url = "http://172.193.9.245:5000"; // Rakesh
// export const base_url = "http://172.193.9.182:5000"; // sai
// export const base_url = "http://172.193.8.255:5000"; // Server
// export const base_url = "http://172.193.9.229:5000"; // madhu
// export const base_url = "";

export const fetchVersion = `${base_url}/CC/versionInfo`;

export const addUser = `${base_url}/User/createUser`;

export const getFlcuVersion = `${base_url}/ft/getFlcuVersion`;
export const getRoles = `${base_url}/User/getRoles`;
export const getUserManagement = `${base_url}/User/getAllUsers`;
export const deleteUserManagement = `${base_url}/User/softDeleteUser`;

// FORGET PASSWORD
export const getLoggedInUserRoles = `${base_url}/User/isValidUser`;
export const getTargetstaffNoRoles = `${base_url}/User/getAllrolesBystaffnum`;
export const resetPassword = `${base_url}/User/resetPassword`;

//preprod

export const getIgqaInfo = `${base_url}/PreProduction/getIGQAAndQCStatusforSMFIGREFNo`;
export const getIgqaInfoUpdatedApi = `${base_url}/PreProduction/getIGQAStatusforSMFIGREFNo`;
export const approveIgqaStatus = `${base_url}/PreProduction/ApproveIGQAStatus`;
export const getPartNumbersByStockType = `${base_url}/PreProduction/getPartNumbersByStockType`;
export const getPartDescriptionByPartNo = `${base_url}/PreProduction/getPartDescriptionByPartNo`;
export const createSmfReference = `${base_url}/PreProduction/createSmfReference`;
export const isValidbelPartNo = `${base_url}/PreProduction/isValidbelPartNo`;
export const isValidSmfNoPreProd = `${base_url}/PreProduction/isValidSmfNo`;
export const transferSmfReference = `${base_url}/PreProduction/transferSmfReference`;
export const getOldSMFIGRefNoDetails = `${base_url}/PreProduction/getOldSMFIGRefNoDetails`;

//inserapis
export const insert_lm = `${base_url}/LM/inwardLmIn`;
export const insert_lm_opr_1 = `${base_url}/LM/insertLmOpr1`;
export const insert_lm_out = `${base_url}/LM/outwardLmOut`;
export const insert_fp_in = `${base_url}/FP/inwardFpIn`;
export const insert_fp_opr1 = `${base_url}/FP/insertFpOpr1`;
export const outward_fp = `${base_url}/FP/outwardFpOut`;

// Insepction
export const insert_insp = `${base_url}/Insp/insertInspectionIN`;
export const insert_insp_opr_1 = `${base_url}/Insp/insertInspectionOPR1`;
export const insert_insp_opr_2 = `${base_url}/Insp/insertInspectionOPR2`;
export const insert_insp_out = `${base_url}/Insp/insertInspectionOUT`;

//Pcb Testing
export const insert_pcbts = `${base_url}/pcbts/pcbtsIN`;
export const insert_pcbts_opr_1 = `${base_url}/pcbts/insertPcbtsOPR1`;
export const insert_pcbts_opr_2 = `${base_url}/pcbts/insertPcbtsOPR2`;
export const insert_pcbts_opr_3 = `${base_url}/pcbts/insertPcbtsOPR3`;
export const insert_pcbts_out = `${base_url}/pcbts/pcbtsOUT`;
export const getSelectedfaults = `${base_url}/pcbts/getSelectedfaults`;

//FT
export const insert_ft = `${base_url}/ft/ftIN`;
export const insert_ft_opr_1 = `${base_url}/ft/insertFTOPR1`;
export const insert_ft_opr_2 = `${base_url}/ft/insertFTOPR2`;
export const insert_ft_opr_3 = `${base_url}/ft/insertFTOPR3`;
export const insert_ft_out = `${base_url}/ft/ftOUT`;

//FQA
export const insert_fqa = `${base_url}/fqa/fqaIN`;
export const insert_fqa_opr_1 = `${base_url}/fqa/insertFQAOPR1`;
export const insert_fqa_opr_2 = `${base_url}/fqa/insertFQAOPR2`;
export const insert_fqa_out = `${base_url}/fqa/fqaOUT`;

export const get_model_details_url = `${base_url}/Login/getModelDetails`;
export const get_state_details_url = `${base_url}/Login/getStateDetails`;
export const get_sbu_details_url = `${base_url}/Login/getSbuDetails`;
export const get_prodYear_details_url = `${base_url}/Login/getProductionYear`;
export const onlogin_details_url = `${base_url}/Login/onLoginSubmit`;
export const get_SMFIGRefNoDetails_details_url = `${base_url}/PreProduction/getSMFIGRefNoDetails`;
export const get_IGQAAndQCStatusforSMFIGREFNo_details_url = `${base_url}/PreProduction/getIGQAAndQCStatusforSMFIGREFNo`;
export const get_login_server_timings_url = `${base_url}/Login/getServerTimings`;
export const get_unit_names = `${base_url}/Production/getUnitDetails`;
export const get_pcb_names = `${base_url}/Production/getSubUnitDetails`;
// export const get_Backend_status = `${base_url}/Login/getStateDetails`;

//GENERAL

export const isBackendWorkingApi = `${base_url}/CC/isActive`;
export const isAllPartNoConfigured = `${base_url}/CC/isAllPartNoConfigured`;
export const getProcessDetails = `${base_url}/CC/getProcessDetailsByProcessCode`;
export const getProductionDetails = `${base_url}/CC/getProductionDetails`;
export const getOperationDetails = `${base_url}/CC/getOperationDetailsByOprName`;
export const getInsufficientMaterialDetails = `${base_url}/CC/getInsufficientFacilityTransDetails`;
export const getMeterialAndFacilityTransDetails = `${base_url}/CC/getMeterialAndFacilityTransDetails`;
export const getConfigDetials = `${base_url}/CC/getConfigRefNonDetails`;
export const postInwardOperation = `${base_url}/CC/inwardOpeartion`;
export const postOutwardOperation = `${base_url}/CC/outwardOpeartion`;
export const updateConfiguration = `${base_url}/CC/updateConfiguration`;
export const postOperationOne = `${base_url}/CC/insertOprOneOperation`;
export const postOperationTwo = `${base_url}/CC/insertOprTwoOperation`;
export const getReworkOptionsApi = `${base_url}/CC/getFaultDetails`;
export const getMaterialDetails = `${base_url}/CC/getMaterialDetails`;
export const getReworkDetails = `${base_url}/RW/getReworkDetails`;
export const postReworkOperation = `${base_url}/RW/insertReworkRecord`;
export const postRectifyReworkRecord = `${base_url}/RW/rectifyReworkRecord`;
export const reworkSmfValidation = `${base_url}/RW/smfig-refno/validate`;
export const getFailedOperationName = `${base_url}/CC/getFailedOperationName`;
export const isValidUadmNumber = `${base_url}/CC/isValidUadmNumber`;
export const isAllprocessCompleted = `${base_url}/CC/isAllprocessCompleted`;
export const isStqcUser = `${base_url}/CC/isStqcUser`;
export const getAllProcessDetails = `${base_url}/CC/getProcessDetails`;
export const getReworkProcessDetails = `${base_url}/CC/getReworkProcessDetails`;
export const getProcessDetailsByUnitId = `${base_url}/CC/getProcessDetailsByUnitId`;

// export const getLotOperations = `${base_url}/CC/getLotOperations/LOT/getAllLots`;

//Lots
export const getAllLots = `${base_url}/LOT/getAllLots`;
export const getPcbNoBelongsToLot = `${base_url}/LOT/isPCBNumberBelongsToThisLot`;
export const insertOrUpdateLot = `${base_url}/LOT/insertOrUpdateLot`;
export const getLotOperations = `${base_url}/CC/getLotOperations`;
export const getLotTestDetails = `${base_url}/LOT/getLotTestDetails`;
export const confirmLotApproval = `${base_url}/LOT/submitLotAcceptance`;
export const submitRCAData = `${base_url}/LOT/submitRCAData`;

//VALIDATION
export const validPcbNumber = `${base_url}/CC/isValidPcbNumber`;
export const checkSMFIGRefNoValidity = `${base_url}/FP/checkSmfRefNoValidity`;
export const isValidSMFIGRefNoByPcbNo = `${base_url}/CC/isValidSMFIGRefNoByPcbNo`;
export const isPcbNoRejected = `${base_url}/CC/isPCBRejected`;
export const checkSumInfo = `${base_url}/CC/checkSumInfo`;

//SMT

export const getpaletteCount = `${base_url}/CC/paletteCount`;
export const getInitialSMFIGMainNoDetails = `${base_url}/SMT/getInitialSMFIGMainNoDetails`;
export const getSMFIGRefNoDetails = `${base_url}/SMT/getSMFIGRefNoDetails`;
// export const updateSmtConfiguration = `${base_url}/SMT/updateSmtConfiguration`;
export const inwardSmtIn = `${base_url}/SMT/inwardSmtIn`;
export const insertSmtOprOne = `${base_url}/SMT/insertSmtOpr1`;
export const insertSmtOprTwo = `${base_url}/SMT/insertSmtOpr2`;
export const getRolesByStaffNo = `${base_url}/User/getRolesByStaffNo`;
export const updateRolesByStaffNo = `${base_url}/User/updateRolesByStaffNo`;
export const insertSmtOut = `${base_url}/SMT/outwardSmtOut`;

// Dispatch
export const getByPcbNo = `${base_url}/dispatch/getByPcbNo`;
export const getBoxNumber = `${base_url}/dispatch/getBoxNumber`;
export const insertDispatchOPR1 = `${base_url}/dispatch/insertDispatchOPR1`;
export const getDetailsByDate = `${base_url}/dispatch/getDetailsByDate`;
export const getDetailsByBoxNumber = `${base_url}/dispatch/getDetailsByBoxNumber`;

// DSC
export const insertDscIN = `${base_url}/dsc/insertDscIN`;
export const insertDscOUT = `${base_url}/dsc/insertDscOUT`;

//
export const getProductionCountsByUnitType = `${base_url}/counts/getProductionCountsByUnitType`;
export const getAllUsers = `${base_url}/User/getAllUsers`;

// PRODUCTION STATISTICS
export const getByUnit = `${base_url}/statistics/getByUnit`;
export const getByProcess = `${base_url}/statistics/getByProcess`;
export const getByDate = `${base_url}/statistics/getByDate`;
export const getByWeek = `${base_url}/statistics/getByWeek`;
export const getHyperlinkDetails = `${base_url}/dispatch/getHyperlinkDetails`;

// MA
export const inwardMaIn = `${base_url}`;

// Re Association
export const validatePcbNoForReAssociation = `${base_url}/CC/isValidPcbNumberForReAssociation`;
export const reAssociationOperation = `${base_url}/CC/reAssociationOperation`;

//PDF
export const getPcbNosByTestAndLotNo = `${base_url}/PDF/getPcbNosByTestAndLotNo`;
export const getPcbDetailsByPcbNo = `${base_url}/PDF/getPcbDetailsByPcbNo`;
export const uploadOrDownloadPdf = `${base_url}/PDF/uploadOrDownloadPdf`;
export const getLotOperationsAndFileExistence = `${base_url}/PDF/getLotOperationsAndFileExistence`;

// SENSOR

// GENRAL
export const getBundleId = `${base_url}/sensor/getBundleId`;
export const getisAllPartNoConfigured = `${base_url}/sensor/isAllSensorPartNoConfigured`;
export const isValidPLEDOrDLED = `${base_url}/sensor/isValidPLEDOrDLED`;
export const insertMAOperations = `${base_url}/sensor/insertMAOperations`;
export const isValidPMSensorNumber = `${base_url}/sensor/isValidSensorNumberForPM`;

// WS_CE
export const getSensorConfigRefNonDetails = `${base_url}/sensor/getSensorConfigRefNonDetails`;
export const getMeterialAndSensorFacilityTransDetails = `${base_url}/sensor/getMeterialAndSensorFacilityTransDetails`;
export const getSMFIGRefOrBundleIdDetails = `${base_url}/sensor/getSMFIGRefOrBundleIdDetails`;
export const updateSensorConfiguration = `${base_url}/sensor/updateSensorConfiguration`;
export const getProdIdForFRXOrFTX = `${base_url}/sensor/getProdIdForFRXOrFTX`;

// SENSOR DET
export const insertSensorOpr1 = `${base_url}/sensor/insertSensorOpr1`;
export const getBundleIdDetails = `${base_url}/sensor/getBundleIdDetails`;
export const getSensorNumbers = `${base_url}/sensor/getSensorNumbers`;
export const insertSensorOpr2 = `${base_url}/sensor/insertSensorOpr2`;
export const insertSensorOpr3 = `${base_url}/sensor/insertSensorOpr3`;
export const validSensorNumber = `${base_url}/sensor/isValidSensorNumber`;

// DASHBOARD

export const getTotalProductionCount = `${base_url}/dashboard/getTotalProductionCount`;
export const getAllReworkProcessCods = `${base_url}/dashboard/getAllReworkProcessCods`;
export const getReworkSummaryDataDashboard = `${base_url}/dashboard/getTotalExecutionAndReworkCountByProcessCode`;
export const getProcessWiseReworkData = `${base_url}/dashboard/getTotalExecutionAndReworkCountByProcessCode_1`;
export const getReworkAnalysis = `${base_url}/dashboard/getReworkAnalysis`;

// PRODUCTION TEST MASTER
export const insertProductionTestMaster = `${base_url}/testAutomation/insertProductionTestMaster`;
