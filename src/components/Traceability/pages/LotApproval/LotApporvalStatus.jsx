import { yupResolver } from "@hookform/resolvers/yup";
import { Button, Card } from "@mui/material";
import { useEffect, useState, useMemo, useCallback } from "react";
import { useForm } from "react-hook-form";
import AppModal from "../../../common/AppModal";
import MuiCustomSuccessModal from "../../../common/MuiCustomSuccessModal";
import { LOT_APPORVAL_SCHEMA } from "../../../Schema/finalSchema";
import { Check, Download, Eye, Loader } from "lucide-react";
import TableSection from "./components/TableSection";
import RcaSection from "./components/RcaSection";
import FormSection from "./components/FormSection";
import { useSelector } from "react-redux";
import {
  confirmLotApproval,
  get_sbu_details_url,
  get_unit_names,
  getAllLots,
  getLotTestDetails,
  getRolesByStaffNo,
} from "../../../../utils/url";
import axios from "axios";
import GetButtons from "../../../common/ModalButtons";
import generateLotApprovalPdf from "./components/generateLotApprovalPdf";
import { getServerTime } from "../../../common/ServerTime";

const LotApporvalStatus = () => {
  // Models
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const [successMessage, setSuccessMessage] = useState({});
  const [modalOpen, setModalOpen] = useState(false);

  // States
  const [unitDetails, setUnitDetails] = useState([]);
  const [sbuDetails, setSbuDetails] = useState([]);
  const [lotDetails, setLotDetails] = useState([]);
  const [rowDetails, setrowDetails] = useState([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [modifiedRows, setModifiedRows] = useState(new Set());
  const [isFormDisabled, setIsFormDisabled] = useState(false);
  const [loggedInUserRole, setLoggedInUserRole] = useState("");
  const [showTable, setShowTable] = useState({
    table: false,
    viewButton: false,
  });
  const [rcaTable, setRcaTable] = useState({
    tableDetails: [],
    showTable: false,
  });
  const [finalStatus, setFinalStatus] = useState("");
  const [selectedRowDisable, setSelectedRowDisable] = useState({});

  // Redux (using dummy data instead of Redux for demo)
  const sbuName = useSelector((state) => state?.login?.login?.sbuName);
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const prodYear = useSelector((state) => state.login?.login?.prodYear);
  const { ModelId } = useSelector((state) => state?.login?.modelName);
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const staffName = useSelector(
    (state) => state?.login?.login?.user?.SMFDBUserName,
  );
  const [loadingStatus, setLoadingStatus] = useState({
    viewButtonStatus: false,
    confirmButtonStatus: false,
  });

  const formMethods = useForm({
    resolver: yupResolver(LOT_APPORVAL_SCHEMA),
    defaultValues: {
      model: sbuName,
      prodYear: prodYear,
      unitType: "",
      sbu: "",
      lot: "",
      startPcbNo: "",
      endPcbNo: "",
    },
    mode: "onChange",
  });

  const { handleSubmit, watch, reset, resetField, setValue, trigger } =
    formMethods;

  const { unitType, sbu, lot, startPcbNo, endPcbNo } = watch();

  // ========================= OPTIMIZED HANDLERS =========================
  // Handles status change (Accept/Reject) for table rows
  // Updates row status and tracks changes for submit
  const handleStatusChange = useCallback(
    (rowData, status) => {
      if (isFormDisabled) return;

      setrowDetails((prev) =>
        prev.map((row) =>
          row.SlNo === rowData.SlNo
            ? {
                ...row,
                Status:
                  status === "accept" ? "A" : status === "reject" ? "R" : "",
              }
            : row,
        ),
      );

      setHasChanges(true); // Mark that changes have been made
      setModifiedRows((prev) => new Set(prev).add(rowData.SlNo));

      // const payload = {
      //   ...rowData,
      //   Status: status === "accept" ? "A" : status === "reject" ? "R" : "",
      // };

      // console.log("rowData", payload);
    },
    [isFormDisabled],
  );

  // Handles remarks input blur event for table rows
  // Updates remarks and tracks changes for submit
  const handleRemarksBlur = useCallback(
    (rowData, value) => {
      if (isFormDisabled) return; // Prevent changes if form is disabled

      setrowDetails((prev) =>
        prev.map((row) =>
          row.SlNo === rowData.SlNo ? { ...row, Remarks: value } : row,
        ),
      );

      setHasChanges(true); // Mark that changes have been made
      setModifiedRows((prev) => new Set(prev).add(rowData.SlNo)); // Track modified row
    },
    [isFormDisabled],
  );

  // Calculates dropdown options from state data to prevent unnecessary re-renders
  const derivedValues = useMemo(() => {
    // Filters and maps unit details to create unit type dropdown options
    const unitoption = unitDetails
      .filter(
        (val) => val.UnitName && val.UnitName.toLowerCase().includes("unit"),
      )
      .map((item) => ({
        label: item.UnitName,
        value: item.UnitName,
      }));

    // Maps SBU details to create SBU dropdown options
    const sbuOptions = sbuDetails.map((item) => ({
      label: item.SbuName,
      value: item.SbuName,
    }));

    // Maps lot details to create lot dropdown options
    const lots = lotDetails.map((item) => ({
      label: item.LotNumber,
      value: item.LotNumber,
    }));

    // Finds the currently selected lot from lotDetails
    const selectedLot = lotDetails.find((item) => item.LotNumber === lot);
    const selectedUnit = unitDetails.find((unit) => unit.UnitName === unitType);
    const selectedSBU = sbuDetails.find((unit) => unit.SbuName == sbu);

    return {
      unitoption,
      sbuOptions,
      lots,
      selectedLot,
      selectedUnit,
      selectedSBU,
    };
  }, [unitDetails, sbuDetails, lotDetails, lot]);

  // ========================= EVENT HANDLERS =========================
  // Memoized handlers to prevent unnecessary re-creations on each render
  const handlers = useMemo(() => {
    // Handles form submission for the upper filter form
    const formSubmit = async () => {
      const payload = {
        model: watch("model"),
        prodYear: prodYear,
        unitType: unitType,
        sbu,
        selectedLot: lot,
      };
    };

    // Handles table data submission (CONFIRM LOT APPROVAL button)
    // Submits only modified rows and shows success message
    const handleTableSubmit = () => {
      // make loader
      setLoadingStatus((prv) => ({ ...prv, confirmButtonStatus: true }));
      // First, get all modified rows
      const updatedRows = rowDetails.filter((row) =>
        modifiedRows.has(row.SlNo),
      );

      // Filter for problematic rows: No status but has remarks
      const NotCheckedRows = updatedRows.filter(
        (unit) =>
          unit.Status == "" && unit.Remarks !== null && unit.Remarks !== "",
      );

      if (NotCheckedRows.length > 0) {
        // Get all SeqNo (SlNo) of problematic rows
        const problemSeqNos = NotCheckedRows.map((row) => row.SlNo)
          .sort((a, b) => a - b) // Sort in ascending order
          .join(", ");

        // Create dynamic error message with SeqNos
        let errorMessage = "PLEASE CHECK THE STATUS OF ALL ROWS";

        if (problemSeqNos) {
          if (NotCheckedRows.length === 1) {
            errorMessage = `PLEASE CHECK THE STATUS OF ROW WITH SEQ NO: ${problemSeqNos}`;
          } else {
            errorMessage = `PLEASE CHECK THE STATUS OF ROWS WITH SEQ NOS: ${problemSeqNos}`;
          }
        }

        modal.show({
          header: "ERROR",
          msg: errorMessage,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
        return;
      }

      // Now filter for actual rows to submit: those with a status (A or R) OR with remarks
      const rowsToSubmit = updatedRows.filter(
        (row) =>
          row.Status === "A" ||
          row.Status === "R" ||
          (row.Remarks !== null && row.Remarks !== ""),
      );

      const payload = {
        lotSize: Number(derivedValues.selectedLot?.LotSize),
        sbuId: Number(derivedValues.selectedSBU?.SbuId),
        unitId: Number(derivedValues.selectedUnit?.UnitId),
        operatorId: Number(staffNo),
        lotStatus: derivedValues.selectedLot?.Stage || "",
        approvalStatus:
          finalStatus === "Accepted"
            ? "A"
            : finalStatus === "Partial"
              ? "P"
              : finalStatus === "Rejected"
                ? "R"
                : finalStatus === "Pending"
                  ? ""
                  : "",
        lotNumber: lot,
        prodYear: prodYear,
        testDetails: rowsToSubmit,
        unitName: unitType,
      };

      const submitLotAprrovalTable = async () => {
        try {
          const { data } = await axios.post(confirmLotApproval, payload);

          if (data.Status === "OK") {
            getLotTestTable(); // Refresh table data

            setSuccessMessage({ msg: "Updated Successfully" });
          }
        } catch (error) {
          const showMessage = error?.response?.data?.ShowMessage;
          if (showMessage) {
            const { msgHeader, msg, msgType } = showMessage;
            setPopupMsg({
              message: { header: msgHeader, body: msg, buttonCode: msgType },
            });
            setModalOpen(true);
          }
        } finally {
          setHasChanges(false);
          setModifiedRows(new Set());
          setLoadingStatus((prv) => ({ ...prv, confirmButtonStatus: false }));
        }
      };

      submitLotAprrovalTable();

      // In real implementation: API call to submit updatedRows would go here
    };

    return {
      handleStatusChange,
      handleRemarksBlur,
      formSubmit,
      handleTableSubmit,
    };
  }, [
    watch,
    prodYear,
    unitType,
    sbu,
    lot,
    rowDetails,
    modifiedRows,
    finalStatus,
    derivedValues,
    staffNo,
  ]);

  // ========================= API FUNCTIONS =========================

  // Fetches all unit type options from API
  const getUnitType = async () => {
    try {
      const { data } = await axios.get(get_unit_names);
      if (data.data) {
        setUnitDetails(data.data);
      }
    } catch (error) {
      console.error("Error while fetching UnitType -->", error);
    }
  };

  // Fetches SBU details based on selected unit type
  const fetchSbuData = async () => {
    try {
      const response = await axios.get(get_sbu_details_url);

      if (response.data.Status === "OK") {
        setSbuDetails(response.data.data);
      }
    } catch (error) {
      console.error("Error While Fetching SBU Details-->", error);
    } finally {
      resetField("sbu");
    }
  };

  // Fetches lot details based on selected SBU
  const getLotDetails = async () => {
    const selectedUnit = unitDetails.find((unit) => unit.UnitName === unitType);
    const selectedSBU = sbuDetails.find((unit) => unit.SbuName == sbu);

    const payload = {
      prodId: 0,
      unitId: Number(selectedUnit?.UnitId || 0),
      SbuId: Number(selectedSBU?.SbuId || 0),
      modelId: Number(ModelId),
    };

    try {
      const { data } = await axios.post(getAllLots, payload);

      if (data.Status === "OK") {
        if (data.data.length > 0) {
          setLotDetails(data.data);
        } else {
          setShowTable({ table: false, viewButton: false });
        }
      }
    } catch (error) {
      const showMessage = error?.response?.data?.ShowMessage;
      if (showMessage) {
        const { msgHeader, msg, msgType } = showMessage;
        setPopupMsg({
          message: { header: msgHeader, body: msg, buttonCode: msgType },
        });
        setModalOpen(true);
      }
    } finally {
      resetField("lot");
    }
  };

  // Fetches table data when VIEW button is clicked
  const getLotTestTable = async () => {
    setLoadingStatus((prv) => ({ ...prv, viewButtonStatus: true }));
    const selectedUnit = unitDetails.find((unit) => unit.UnitName === unitType);

    const payload = {
      unitName: unitType,
      prodYear,
      unitId: Number(selectedUnit?.UnitId || 0),
      lotName: lot,
      sbuId: sbuId,
      startfrom: startPcbNo,
      endTo: endPcbNo,
      lotStatus: derivedValues.selectedLot?.Stage || "",
      user: loggedInUserRole,
      lotSize: Number(derivedValues.selectedLot?.LotSize || 0),
    };

    try {
      const resp = await axios.post(getLotTestDetails, payload);

      if (resp.data.Status === "OK") {
        setrowDetails(resp?.data?.data?.StatusData || []);
        setShowTable({ table: true, viewButton: false });
        setFinalStatus("");

        const initialStatusMap = {};
        resp?.data?.data?.StatusData.forEach((row) => {
          if (row.Status === "A" || row.Status === "R") {
            initialStatusMap[row.SlNo] = row.Status;
          }
        });
        setSelectedRowDisable(initialStatusMap);
        if (resp?.data?.ShowMessage) {
          const { msgHeader, msg } = resp.data.ShowMessage;
          modal.show({
            header: msgHeader,
            msg: msg,
            status: "warning",
            footer: <GetButtons btnCode={0} />,
          });
        }
      } else {
        setShowTable({ table: false, viewButton: true });
      }
    } catch (error) {
      setShowTable({ table: false, viewButton: true });
      const showMessage = error?.response?.data?.ShowMessage;
      if (showMessage) {
        const { msgHeader, msg, msgType } = showMessage;
        setPopupMsg({
          message: { header: msgHeader, body: msg, buttonCode: msgType },
        });
        setModalOpen(true);
      }
    } finally {
      setLoadingStatus((prv) => ({ ...prv, viewButtonStatus: false }));
    }
  };

  // Fetches user role/permissions to determine if form should be editable
  const fetchUserRole = async () => {
    const selectedSBU = sbuDetails.find((unit) => unit.SbuName == sbu);

    const payload = {
      StaffNo: Number(staffNo),
      SbuId: Number(selectedSBU?.SbuId || 0),
    };

    try {
      const { data } = await axios.post(getRolesByStaffNo, payload);

      if (data.Status == "OK") {
        const role = data.data.filter((role) => {
          // return role.roleId == 1 || role.roleId == 31; // 1 for Admin && 31 is for STQC
          return role.roleId == 31; // 1 for Admin && 31 is for STQC
        });

        if (role.length >= 1) {
          if (derivedValues.selectedLot?.Status === "A") {
            modal.show({
              header: "ATHENTICATION",
              msg: "Selected Lot is Already Accepted, So User can only view",
              status: "warning",
              footer: <GetButtons btnCode={0} />,
            });
            setIsFormDisabled(true);
          } else if (derivedValues.selectedLot?.Status === "R") {
            modal.show({
              header: "ATHENTICATION",
              msg: "Selected Lot is Already Rejected, So User can only view",
              status: "warning",
              footer: <GetButtons btnCode={0} />,
            });
            setIsFormDisabled(true);
          } else {
            setIsFormDisabled(false);
          }
        } else {
          setIsFormDisabled(true);
          modal.show({
            header: "ATHENTICATION",
            msg: "Only STQC is Authorized to do the Operation!!!!!",
            status: "warning",
            footer: <GetButtons btnCode={0} />,
          });
        }
        if (role[0]?.roleId == 31) {
          setLoggedInUserRole("STQC");
        } else {
          setLoggedInUserRole("Bel");
        }
      }
    } catch (error) {
      const { msg } = error.response?.data?.ShowMessage || {
        msg: "Error fetching roles",
      };
      modal.show({
        header: "Error While Fetching Staff Roles",
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
    }
  };

  // ========================= UI HANDLERS =========================

  // Handles VIEW button click - triggers table data fetch
  const handleViewtable = () => {
    getLotTestTable();
  };

  // ========================= EFFECT HOOKS =========================

  // Fetch unit types on component mount
  useEffect(() => {
    getUnitType();
  }, []);

  // Fetch SBU data when unitType changes
  useEffect(() => {
    if (!unitType) {
      reset();
      return;
    }
    fetchSbuData();
  }, [unitType, reset, resetField]);

  // Fetch lot details when SBU changes
  useEffect(() => {
    if (!sbu) {
      resetField("lot");
      setLotDetails([]);
      return;
    } else {
      setLotDetails([]);
    }
    getLotDetails();
  }, [sbu, unitType, unitDetails, sbuDetails]);

  // Update PCB number fields when lot is selected
  useEffect(() => {
    if (!lot) {
      resetField("startPcbNo");
      resetField("endPcbNo");
      setShowTable({ table: false, viewButton: false });
      setRcaTable({ tableDetails: [], showTable: false });
      setFinalStatus(""); // Reset final status
      return;
    }

    // Update form fields with selected lot's PCB numbers
    if (derivedValues.selectedLot) {
      setValue("startPcbNo", derivedValues.selectedLot.StartFrom);
      setValue("endPcbNo", derivedValues.selectedLot.EndTo);
      trigger();
      setShowTable({ table: false, viewButton: true });
      setRcaTable({ tableDetails: [], showTable: false });
      fetchUserRole();
      setHasChanges(false);
    }
  }, [lot, derivedValues.selectedLot, resetField, setValue, trigger]);

  // To Show RCA Table Based on REJECT Condition At only First Time
  useEffect(() => {
    if (!rowDetails.length > 0 || modifiedRows.size !== 0) return;

    const rcaRows = rowDetails.filter((row) => row.Status == "R");

    if (rcaRows.length > 0) {
      setRcaTable({ showTable: true, tableDetails: rcaRows });
    } else {
      setRcaTable({ showTable: false, tableDetails: [] });
    }
  }, [rowDetails]);

  // PDF DATA AND FUNCTION CALL
  const getDownloadData = async () => {
    const selectedLot = lotDetails.find((item) => item.LotNumber === lot);

    const time = await getServerTime();

    const response = {
      reportName: "Lot Approval Report",
      dateTime: time,
      "Lot Details": {
        lotNumber: lot,
        lotStart: startPcbNo,
        lotEnd: endPcbNo,
        lotSize: selectedLot?.LotSize || 0,
        lotStatus:
          selectedLot?.Status == "A"
            ? "Accepted"
            : selectedLot?.Status == "R"
              ? "Rejected"
              : "Partial",
      },
      "Unit Details": {
        unitType: unitType,
        sbu: sbu,
      },
      "Operator Details": {
        operatorName: staffName,
      },
      "Test Results": rowDetails,
    };

    generateLotApprovalPdf(response);
  };

  const uploadpayload = () => {
    return {
      sbuId: Number(derivedValues.selectedSBU?.SbuId),
      unitId: Number(derivedValues.selectedUnit?.UnitId),
      prodYear: prodYear,
      operatorId: Number(staffNo),
      lotNumber: lot,
      unitName: unitType,
      testDetails: [],
    };
  };

  // ========================= RENDER =========================
  return (
    <div>
      <Card
        variant="outlined"
        className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780]"
        style={{
          marginTop: "1rem",
          padding: "30px",
          width: "100%",
          position: "relative",
          borderRadius: "8px",
          overflow: "visible",
        }}
      >
        <form
          onSubmit={handleSubmit(handlers.formSubmit)}
          className="flex flex-col"
        >
          <FormSection
            formMethods={formMethods}
            derivedValues={derivedValues}
            unitType={unitType}
            sbu={sbu}
          />

          <div className="flex justify-evenly items-center gap-1">
            <Button
              variant="contained"
              type="button"
              disabled={!showTable.viewButton || loadingStatus.viewButtonStatus}
              onClick={handleViewtable}
            >
              {loadingStatus.viewButtonStatus ? (
                <Loader size={16} className="animate-spin mr-2" />
              ) : (
                <Eye size={16} className="mr-2" />
              )}
              VIEW
            </Button>
            <Button
              variant="contained"
              color="success"
              disabled={
                isFormDisabled ||
                !hasChanges ||
                loadingStatus.confirmButtonStatus
              }
              onClick={handlers.handleTableSubmit}
              type="button"
              sx={{
                "&:hover": {
                  backgroundColor: "darkgreen",
                },
              }}
            >
              {loadingStatus.confirmButtonStatus ? (
                <Loader size={16} className="animate-spin mr-2" />
              ) : (
                <Check size={16} className="mr-2" />
              )}
              CONFIRM LOT APPROVAL
            </Button>
            <Button
              variant="contained"
              type="button"
              disabled={!showTable.table}
              onClick={() => getDownloadData()}
            >
              <Download size={16} className="mr-2" />
              DOWNLOAD
            </Button>
          </div>
        </form>

        {successMessage.msg && (
          <MuiCustomSuccessModal message={successMessage} />
        )}

        <AppModal
          message={popupMsg}
          open={modalOpen}
          onClose={() => setModalOpen(false)}
        />
      </Card>

      {showTable.table && (
        <TableSection
          rowDetails={rowDetails}
          isFormDisabled={isFormDisabled}
          onStatusChange={handleStatusChange}
          onRemarksBlur={handleRemarksBlur}
          setFinalStatus={setFinalStatus}
          selectedRowDisable={selectedRowDisable}
        />
      )}

      {rcaTable.showTable && (
        <Card
          variant="outlined"
          className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780]"
          style={{
            marginTop: "2rem",
            marginBottom: "1rem",
            width: "100%",
            position: "relative",
            borderRadius: "8px",
            overflow: "visible",
          }}
        >
          <RcaSection
            rowDetails={rcaTable.tableDetails}
            onRefreshTable={getLotTestTable}
            payload={uploadpayload}
            isFormDisabled={isFormDisabled}
          />
        </Card>
      )}
    </div>
  );
};

export default LotApporvalStatus;
