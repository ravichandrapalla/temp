import jsPDF from "jspdf";
import { belLogo } from "../../assets/BelLogo";
import QRCode from "qrcode";

/**
 * Helper function to add header to a page
 */
const addHeader = (pdf, pageWidth, QrData, rowY) => {
  // Add BEL logo on left side
  if (belLogo) {
    pdf.addImage(belLogo, "PNG", 10, rowY - 8, 15, 15);
  }
  // Add title in blue color
  pdf.setFontSize(16);
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(0, 0, 255);
  const titleX = pageWidth / 2;
  pdf.text(QrData.title, titleX, rowY, { align: "center" });
  pdf.setTextColor(0, 0, 0); // Reset color
};

export const GenerateSensorQr = async (QrData) => {
  // Make this async
  // Create PDF in landscape orientation
  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  // Get page dimensions
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // Set vertical position for header
  const rowY = 20;
  const tableMargin = 15;
  const tableWidth = pageWidth - tableMargin * 2;
  const keyColumnX = tableMargin;
  const valueColumnX = keyColumnX + tableWidth * 0.5;
  const rowHeight = 10;
  const fontSize = 10;

  // =============================================
  // PAGE 1 - Add header, QR code, and tables
  // =============================================

  // Add header
  addHeader(pdf, pageWidth, QrData, rowY);

  // QR Code Data (CLID)
  const qrCodeData = QrData.CLID || "No CLID";

  // ***QR Code Generation - Node.js***
  const qrCodeImage = await QRCode.toDataURL(qrCodeData); // Asynchronously generate data URL

  // QR Code Position & Size
  const qrCodeX = pageWidth / 2;
  const qrCodeY = rowY + 40;
  const qrCodeSize = 30;

  pdf.addImage(
    qrCodeImage,
    "PNG",
    qrCodeX - qrCodeSize / 2,
    qrCodeY,
    qrCodeSize,
    qrCodeSize
  );

  // Track current Y position
  let currentY = rowY + 80; // Adjust after adding QR code

  // Define the lot details data structure from pdfData
  const TableData = [
    { key: "CLID", value: QrData.CLID || "" },
    { key: "QTY", value: String(QrData.QTY) || "0" },
  ];

  // Set font for table content
  pdf.setFontSize(fontSize);
  pdf.setFont("helvetica", "normal");

  // Calculate table height
  const TableHeight = TableData.length * rowHeight;

  // Draw the main outer border (very light gray)
  pdf.setDrawColor(200, 200, 200);
  pdf.setLineWidth(0.2);
  pdf.rect(tableMargin, currentY - 2, tableWidth, TableHeight + 1);

  // Draw table rows with borders
  TableData.forEach((detail, index) => {
    const rowYPos = currentY + index * rowHeight;
    // Draw horizontal line for each row (except the last one)
    if (index < TableData.length - 1) {
      pdf.setDrawColor(200, 200, 200);
      pdf.setLineWidth(0.2);
      pdf.line(
        tableMargin,
        rowYPos + rowHeight,
        tableMargin + tableWidth,
        rowYPos + rowHeight
      );
    }
    // Draw key on left side
    pdf.setFont("helvetica", "normal");
    pdf.text(
      `${detail.key}`,
      keyColumnX + 5,
      rowYPos + rowHeight / 2.5 + fontSize / 2 - 3
    ); // Vertical centering
    // Draw value on right side
    pdf.text(
      detail.value,
      valueColumnX + 10,
      rowYPos + rowHeight / 2.5 + fontSize / 2 - 3
    ); // Vertical centering
  });

  // Draw vertical separator line (light and thin)
  pdf.setDrawColor(200, 200, 200);
  pdf.setLineWidth(0.2);
  pdf.line(
    valueColumnX,
    currentY - 2,
    valueColumnX,
    currentY + TableHeight + 2 - 3
  );

  // Save the PDF
  pdf.save(`BundleId_QR.pdf`);
};
