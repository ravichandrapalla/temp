import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// Optional: Add your BEL logo as base64 string here (or leave empty)
const BEL_LOGO_BASE64 = ""; // e.g. "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."

const generateInspectionReport = (apiData, reportDetails = {}) => {
  const doc = new jsPDF("p", "mm", "a4");

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 10;
  let yPos = margin;

  // Current date & time for report header (matches your example: 27/12/2025, 16:01:21)
  const now = new Date();
  const currentDateTime = `${String(now.getDate()).padStart(2, "0")}/${String(
    now.getMonth() + 1
  ).padStart(2, "0")}/${now.getFullYear()}, ${String(now.getHours()).padStart(
    2,
    "0"
  )}:${String(now.getMinutes()).padStart(2, "0")}:${String(
    now.getSeconds()
  ).padStart(2, "0")}`;

  // Default values (you can override via reportDetails)
  const samplingStage = reportDetails.samplingStage || "STABILISED";
  const tableNo = reportDetails.tableNo || "48";
  const samplingQty = reportDetails.samplingQty || apiData.length; // dynamic based on data
  const lotNo = reportDetails.lotNo || "LOT42";
  const testingFacility = reportDetails.testingFacility || "BEL";
  const lotSize = reportDetails.lotSize || "3200";
  const lotStatus = reportDetails.lotStatus || "PARTIAL";

  // Helper to format logTime from API (ISO string) ? DD-MM-YYYY HH:mm:ss
  const formatDateTime = (isoString) => {
    const date = new Date(isoString);
    return `${String(date.getDate()).padStart(2, "0")}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${date.getFullYear()} ${String(
      date.getHours()
    ).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}:${String(
      date.getSeconds()
    ).padStart(2, "0")}`;
  };

  // === HEADER ===
  if (BEL_LOGO_BASE64) {
    doc.addImage(BEL_LOGO_BASE64, "PNG", margin, yPos, 25, 12);
  }

  doc.setFontSize(16);
  doc.setTextColor(0, 102, 204); // BEL blue
  doc.setFont("helvetica", "bold");
  doc.text("THERMAL TEST(4.1.2) REPORT", pageWidth / 2, yPos + 10, {
    align: "center",
  });

  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text(`DATE & TIME: ${currentDateTime}`, pageWidth - margin, yPos + 10, {
    align: "right",
  });

  yPos += 25;

  // === Sampling Plan Details ===
  autoTable(doc, {
    startY: yPos,
    head: [["Sampling Plan Details"]],
    body: [
      ["Sampling Stage", samplingStage],
      ["Table No", tableNo],
      ["Sampling Quantity", samplingQty],
      ["Lot No", lotNo],
      ["Testing Facility", testingFacility],
    ],
    theme: "grid",
    headStyles: {
      fillColor: [220, 220, 220],
      textColor: 0,
      fontStyle: "bold",
      halign: "left",
      fontSize: 11,
    },
    styles: { fontSize: 10, cellPadding: 4 },
    columnStyles: { 0: { fontStyle: "bold" } },
  });

  yPos = doc.lastAutoTable.finalY + 10;

  // === Test Details ===
  autoTable(doc, {
    startY: yPos,
    head: [["Test Details"]],
    body: [
      ["Test No.", "4.1.2"],
      ["Test Name", "INSP-OPR-2:THERMAL TEST(4.1.2)"],
      ["Procedure", "As per section 4.1.2 of EVM QC DOC"],
      ["Observation", "Thermal test"],
      [
        "PASS/FAIL Limits",
        "The test is passed if there are no visual failures as in step 5",
      ],
    ],
    theme: "grid",
    headStyles: {
      fillColor: [220, 220, 220],
      textColor: 0,
      fontStyle: "bold",
      halign: "left",
      fontSize: 11,
    },
    styles: { fontSize: 10, cellPadding: 4 },
    columnStyles: { 0: { fontStyle: "bold" } },
  });

  yPos = doc.lastAutoTable.finalY + 15;

  // === Test Results Table Data ===
  const tableBody = apiData.map((item, index) => [
    (index + 1).toString(),
    item.pcbNo,
    item.oprationStatus.toUpperCase(), // "Pass" ? "PASS"
    formatDateTime(item.logTime),
    item.OperatorName,
  ]);

  // === Main Test Results Table (auto-paginated) ===
  autoTable(doc, {
    startY: yPos,
    head: [["SI No.", "PCB/UNIT No.", "STATUS", "DATE TIME", "OPERATOR"]],
    body: tableBody,
    theme: "grid",
    headStyles: {
      fillColor: [200, 200, 200],
      textColor: 0,
      fontStyle: "bold",
      fontSize: 10,
      halign: "center",
    },
    styles: { fontSize: 9, cellPadding: 3.5 },
    columnStyles: {
      0: { halign: "center" },
      1: { halign: "left" },
      2: { halign: "center", fontStyle: "bold" },
      3: { halign: "center" },
      4: { halign: "left" },
    },
    pageBreak: "auto",
    didDrawPage: (data) => {
      // Footer on every page
      const footerY = pageHeight - 12;
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text(
        "All Rights reserved © Bharat Electronics Limited",
        margin,
        footerY
      );

      const pageInfo = doc.internal.getCurrentPageInfo();
      doc.text(
        `Page ${pageInfo.pageNumber} of ${doc.internal.getNumberOfPages()}`,
        pageWidth - margin,
        footerY,
        { align: "right" }
      );

      // Repeat header on subsequent pages
      if (pageInfo.pageNumber > 1) {
        let headerY = margin;
        if (BEL_LOGO_BASE64) {
          doc.addImage(BEL_LOGO_BASE64, "PNG", margin, headerY, 25, 12);
        }
        doc.setFontSize(16);
        doc.setTextColor(0, 102, 204);
        doc.setFont("helvetica", "bold");
        doc.text("THERMAL TEST(4.1.2) REPORT", pageWidth / 2, headerY + 10, {
          align: "center",
        });

        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text(
          `DATE & TIME: ${currentDateTime}`,
          pageWidth - margin,
          headerY + 10,
          { align: "right" }
        );
      }
    },
  });

  // Save PDF
  doc.save("THERMAL_TEST_4.1.2_REPORT.pdf");
};

export default generateInspectionReport;
