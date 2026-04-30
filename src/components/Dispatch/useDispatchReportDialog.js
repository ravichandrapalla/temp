import { useState, useCallback, useRef } from "react";
// import { fetchDetailsByDate } from "../../../../mock/DispatchMockData";
import axios from "axios";
import { getDetailsByBoxNumber, getDetailsByDate } from "../../utils/url";
import { useSelector } from "react-redux";
import GetButtons from "../common/ModalButtons";
import { Button } from "@mui/material";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import JsBarcode from "jsbarcode";

const useDispatchReportDialog = () => {
  const [open, setOpen] = useState(false); // Date modal state
  const [resultsOpen, setResultsOpen] = useState(false); // Results modal state
  const [excelModalOpen, setExcelModalOpen] = useState(false); // Excel report modal state
  const [step, setStep] = useState(1); // 1: Date Selection, 2: Results
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tableData, setTableData] = useState([]);
  const [isFormValid, setIsFormValid] = useState(false);

  // Excel report state
  const [boxNumber, setBoxNumber] = useState("");
  const [boxNumberError, setBoxNumberError] = useState("");
  const [isBoxNumberValid, setIsBoxNumberValid] = useState(false);

  // Ref to store the button that opened the modal (for focus management)
  const openButtonRef = useRef(null);

  // redux
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );
  const prodId = useSelector(
    (state) => state.productionDetails.productionDetails.activeProcessDetails
  );

  const {
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails,
  } = useSelector((state) => state.productionDetails.productionDetails);

  // CODE FOR PDF
  const generateDispatchPDF = (boxNo, warehouseNo, pcbList) => {
    const doc = new jsPDF("l", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    doc.setFontSize(14);
    const headingFontSize = 14;
    const subheadingFontSize = 8;
    const headingVerticalSpacing = 5; // Adjust as needed

    doc.setFontSize(headingFontSize);
    doc.text(
      "BHARAT ELECTORINICS LIMITED",
      pageWidth / 2, // Center horizontally
      10,
      { align: "center" }
    );

    doc.setFontSize(subheadingFontSize);
    doc.text(
      "(A Government of India Enterprise)",
      pageWidth / 2, // Center horizontally
      10 + headingVerticalSpacing, // Move down for the next line
      { align: "center" }
    );

    doc.setFontSize(subheadingFontSize);
    doc.text(
      "Jalahalli Post, Bengaluru-560013, INDIA",
      pageWidth / 2, // Center horizontally
      10 + 2 * headingVerticalSpacing, // Move down for the next line
      { align: "center" }
    );

    // --- First Table (Box and Warehouse Info) ---
    const data = [
      ["Contact Person:", "MR KESHAVA KUMAR B R"],
      ["Designation", "Senior Deputy General Manager - MCS/EM"],
      ["Phone No", "91-080-22197015"],
      ["Fax", "9108028388272"],
      ["E-mail", "keshavakumarbr@bel.co.in"],
      ["Website", "www.bel-india.com"],
    ];

    autoTable(doc, {
      startY: 26, // Adjust as needed to position
      theme: "grid",
      body: data,
      margin: {
        bottom: 2,
      },
      didDrawCell: (data) => {
        if (data.column.index === 0) {
          data.cell.styles.fillColor = [0, 255, 0];
        }
      },
      didParseCell: function (data) {
        data.cell.styles.fontStyle = "bold";
        // data.cell.styles.fontSize = "15";
        data.cell.styles.textColor = "black";
      },
      styles: {
        textColor: "black",
        fontSize: "12",
      },
      bodyStyles: {
        lineWidth: 0.3,
        lineColor: [0, 0, 0],
      },
    });

    const data2 = [
      ["Box No:", boxNo],
      ["Warehouse No:", warehouseNo],
    ];

    autoTable(doc, {
      startY: 77, // Adjust as needed to position
      theme: "grid",
      // head: [["", ""]],
      body: data2,
      didParseCell: function (data) {
        data.cell.styles.fontStyle = "bold";
      },
      styles: {
        textColor: "black",
        fontSize: "12",
      },
      bodyStyles: {
        lineWidth: 0.2,
        lineColor: [0, 0, 0],
      },
    });

    // Prepare rows (2 per row like image)
    const rows = [];
    for (let i = 0; i < pcbList.length; i += 2) {
      rows.push([pcbList[i] || "", pcbList[i + 1] || ""]);
    }

    autoTable(doc, {
      startY: 94.5, // Start below the first table, the line and title
      theme: "grid",

      head: ProductionSubUnitName.includes("CU")
        ? [["Control Unit SL No", "Control Unit SL No"]]
        : [["Ballot Unit SL No", "Ballot Unit SL No"]],
      body: rows,

      styles: {
        halign: "justify",
        valign: "middle",
        minCellHeight: 18,
      },
      headStyles: {
        halign: "center",
        valign: "middle",
        minCellHeight: 8,
        fontSize: 8,
        fillColor: false,
        lineWidth: 0.2,
        lineColor: [0, 0, 0],
        // lineColor: "black",
      },
      bodyStyles: {
        lineWidth: 0.2,
        lineColor: [0, 0, 0],
      },

      didParseCell: function (data) {
        data.cell.styles.fontStyle = "bold";
        data.cell.styles.fontSize = "15";
        data.cell.styles.textColor = "black";
      },

      didDrawCell: function (data) {
        // Check if it's in the body section
        if (data.section === "body") {
          const value = data.cell.raw;
          if (value) {
            const canvas = document.createElement("canvas");
            JsBarcode(canvas, value, {
              format: "CODE128",
              displayValue: false,
              width: 1,
              height: 70,
            });
            const imgData = canvas.toDataURL("image/png");

            const barcodeWidth = 50; // Assuming a fixed barcode width for simplicity. Adjust as needed.

            doc.addImage(
              imgData,
              "PNG",
              data.cell.x + 45, // Small left margin
              data.cell.y + 3, // Small top margin
              barcodeWidth,
              12
            );

            // const barcodeWidth  = 52;    // tune this: 48–58 usually good
            // const barcodeHeight = 18;    // flatter look, fits better beside text

            // -- 2. Position barcode (left side of cell) ------------
            // const barcodeX = data.cell.x + 5; // small left padding
            // const barcodeY =
            //   data.cell.y + (data.cell.height - barcodeHeight) / 2;

            // doc.addImage(
            //   imgData,
            //   "PNG",
            //   data.cell.x + 20,
            //   data.cell.y + 3,
            //   barcodeWidth,
            //   12
            // );

            // -- 3. Position serial number text (right of barcode) --
            const textX = data.cell.x + barcodeWidth + 12; // gap between barcode & text
            const textY = data.cell.y + data.cell.height / 2 + 1.5; // roughly vertically centered

            // Position text to the right of barcode

            // doc.text(value, "", data.cell.x + 50 + 300, data.cell.y + 10);
            // data.cell.styles.fillColor = [0, 255, 0];
            const maxTextWidth = data.cell.width - barcodeWidth - 20;
            // doc.text(value, textX, textY, {
            //   maxWidth: maxTextWidth,
            //   align: "left",
            // });
          }
        }
      },
    });

    doc.save(`Dispatch_${boxNo}.pdf`);
  };

  // Validate box number - min 2 chars + 3 numbers = total 5 length
  const validateBoxNumber = useCallback((value) => {
    if (!value) {
      setBoxNumberError("Box number is required");
      return false;
    }

    // Check length is exactly 5
    if (value.length !== 5) {
      setBoxNumberError("Box number must be exactly 5 characters");
      return false;
    }

    // Check first 2 characters are letters
    const firstTwo = value.substring(0, 2);
    if (!/^[A-Za-z]{2}$/.test(firstTwo)) {
      setBoxNumberError("First 2 characters must be letters");
      return false;
    }

    // Check last 3 characters are numbers
    const lastThree = value.substring(2);
    if (!/^\d{3}$/.test(lastThree)) {
      setBoxNumberError("Last 3 characters must be numbers");
      return false;
    }

    setBoxNumberError("");
    return true;
  }, []);

  const handleBoxNumberChange = useCallback(
    (e) => {
      const value = e.target.value.toUpperCase(); // Convert to uppercase
      setBoxNumber(value);
      const isValid = validateBoxNumber(value);
      setIsBoxNumberValid(isValid);
    },
    [validateBoxNumber]
  );

  const handleExcelOpen = useCallback((event) => {
    openButtonRef.current = event.currentTarget; // Store button that was clicked
    setExcelModalOpen(true); // Show excel modal
    setBoxNumber(""); // Reset box number
    setBoxNumberError(""); // Reset error
    setIsBoxNumberValid(false); // Reset validation
  }, []);

  const handleExcelClose = useCallback(() => {
    setExcelModalOpen(false); // Hide excel modal

    // Return focus to the button that opened the modal
    setTimeout(() => {
      if (openButtonRef.current) {
        openButtonRef.current.focus();
      }
    }, 0);
  }, []);

  const handleExcelSubmit = useCallback(async () => {
    if (!isBoxNumberValid) return;

    // Here you would make API call with box number
    // console.log("Submitting box number:", boxNumber);

    const payload = {
      boxNum: boxNumber,
      prodId,
    };

    try {
      const { data } = await axios.post(getDetailsByBoxNumber, payload);
      console.log(data.Data);

      if (data.Status === "OK") {
        generateDispatchPDF(
          data?.Data.BoxNo || boxNumber,
          data?.Data.WHNo,
          data?.Data.UniqueItemId
        );
      }
    } catch (error) {
      const { msgHeader, msg } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
      });
    }

    // For now, just close the modal
    handleExcelClose();

    // You could also show results or handle accordingly
  }, [boxNumber, isBoxNumberValid, handleExcelClose]);

  const handleOpen = useCallback((event) => {
    openButtonRef.current = event.currentTarget; // Store button that was clicked
    setOpen(true); // Show date selection modal
    resetState(); // Clear all previous state
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    setResultsOpen(false);
    setExcelModalOpen(false);
    resetState();

    // Return focus to the button that opened the modal (accessibility requirement)
    setTimeout(() => {
      if (openButtonRef.current) {
        openButtonRef.current.focus(); // Restore focus for screen readers
      }
    }, 0);
  }, []);

  const resetState = useCallback(() => {
    setStep(1);
    setFromDate(null);
    setToDate(null);
    setTableData([]);
    setError(null);
    setLoading(false);
    setIsFormValid(false);
  }, []);

  // Helper function to format date as "YYYY-MM-DD HH:mm:ss.SSS" in LOCAL timezone
  const formatDateWithTime = (date) => {
    if (!date) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    const milliseconds = String(date.getMilliseconds()).padStart(3, "0");

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}`;
  };

  const handleSubmitDates = useCallback(async () => {
    if (!isFormValid) return; // Don't proceed if form validation fails

    setLoading(true); // Show loading indicator
    setError(null); // Clear previous errors

    try {
      // Format dates to match API requirement: "YYYY-MM-DD HH:mm:ss.SSS"
      const fromDateWithTime = new Date(fromDate);
      fromDateWithTime.setHours(0, 0, 0, 0);

      // Create end of day for toDate (23:59:59.999)
      const toDateWithTime = new Date(toDate);
      toDateWithTime.setHours(23, 59, 59, 999);

      const formattedFromDate = formatDateWithTime(fromDateWithTime);
      const formattedToDate = formatDateWithTime(toDateWithTime);

      const payload = {
        fromDate: formattedFromDate,
        toDate: formattedToDate,
        prodId: productionDetails.activeProcessDetails,
        sbuId,
      };

      const { data } = await axios.post(getDetailsByDate, payload);

      if (data.Status === "OK") {
        setTableData(data?.Data); // Store fetched data
        setOpen(false); // Close date modal
        setResultsOpen(true); // Open results modal
        setStep(2); // Update to results step
      }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
      });
    } finally {
      setLoading(false); // Hide loading indicator
    }
  }, [fromDate, toDate, isFormValid]);

  const handleBack = useCallback(() => {
    setResultsOpen(false); // Close results modal
    setOpen(true); // Reopen date modal
    setStep(1); // Reset to date selection step
    setTableData([]); // Clear previous results
    setError(null); // Clear any errors
  }, []);

  return {
    // State
    open,
    resultsOpen,
    excelModalOpen,
    step,
    fromDate,
    toDate,
    loading,
    error,
    tableData,
    isFormValid,

    // Excel report state
    boxNumber,
    boxNumberError,
    isBoxNumberValid,

    // Setters
    setFromDate,
    setToDate,
    setIsFormValid,

    // Handlers
    handleOpen,
    handleClose,
    handleSubmitDates,
    handleBack,

    // Excel handlers
    handleExcelOpen,
    handleExcelClose,
    handleExcelSubmit,
    handleBoxNumberChange,
  };
};

export default useDispatchReportDialog;
