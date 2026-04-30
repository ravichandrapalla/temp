import jsPDF from "jspdf";
import { belLogo } from "../../../../../assets/BelLogo";

/**
 * Helper function to add header to a page
 */
const addHeader = (pdf, pageWidth, pdfData, rowY) => {
  // Add BEL logo on left side
  if (belLogo) {
    pdf.addImage(belLogo, "PNG", 10, rowY - 8, 15, 15);
  }

  // Add DATE & TIME on the right side
  if (pdfData.dateTime) {
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(128, 128, 128);
    const dateTimeText = `DATE & TIME: ${pdfData.dateTime}`;
    pdf.text(dateTimeText, pageWidth - 10, rowY, { align: "right" });
  }

  // Add title in blue color
  pdf.setFontSize(16);
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(0, 0, 255);
  const titleX = pageWidth / 2;
  pdf.text(pdfData.reportName, titleX, rowY, { align: "center" });
  pdf.setTextColor(0, 0, 0); // Reset color
};

/**
 * Helper function to add footer to a page
 */
const addFooter = (pdf, pageWidth, pageHeight, currentPage, totalPages) => {
  // Add copyright text at bottom left
  const copyrightText = "All Rights reserved © Bharat Electronics Limited";
  pdf.setFontSize(8);
  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(128, 128, 128);
  pdf.text(copyrightText, 15, pageHeight - 10);

  // Add page number at bottom right
  const pageNumberText = `Page ${currentPage} of ${totalPages}`;
  pdf.setFontSize(9);
  pdf.text(pageNumberText, pageWidth - 15, pageHeight - 10, { align: "right" });
};

/**
 * Function to split text into multiple lines if it's too long
 */
const splitTextIntoLines = (pdf, text, maxWidth, fontSize = 9) => {
  if (!text || text.trim() === "") return [""];

  const lines = [];
  const words = text.split(" ");
  let currentLine = words[0];

  for (let i = 1; i < words.length; i++) {
    const word = words[i];
    const testLine = currentLine + " " + word;
    const testWidth =
      (pdf.getStringUnitWidth(testLine) * fontSize) / pdf.internal.scaleFactor;

    if (testWidth <= maxWidth) {
      currentLine = testLine;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }
  lines.push(currentLine);
  return lines;
};

/**
 * Function to generate and download Lot Approval PDF in landscape
 */
const generateLotApprovalPdf = (pdfData) => {
  try {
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

    // =============================================
    // PAGE 1 - Add header and tables
    // =============================================

    // Add header to first page
    addHeader(pdf, pageWidth, pdfData, rowY);

    // Track current Y position
    let currentY = rowY + 20;

    // =============================================
    // ADD FIRST TABLE: LOT DETAILS
    // =============================================

    // Add table title/name on LEFT side
    pdf.setFontSize(14);
    pdf.setFont("helvetica", "semibold");
    pdf.text("Lot Details", 15, currentY);

    // Add more space after table title
    currentY += 5;

    // Define the lot details data structure from pdfData
    const lotDetailsData = pdfData["Lot Details"] || {};
    const lotDetails = [
      { key: "Lot Number", value: lotDetailsData.lotNumber || "LOT0" },
      { key: "Lot Start", value: lotDetailsData.lotStart || "NA" },
      { key: "Lot End", value: lotDetailsData.lotEnd || "NA" },
      { key: "Lot Size", value: lotDetailsData.lotSize || "0" },
      { key: "Lot Status", value: lotDetailsData.lotStatus || "NA" },
    ];

    // Set font for table content
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");

    // Calculate table height
    const lotTableHeight = lotDetails.length * rowHeight;

    // Draw the main outer border (very light gray)
    pdf.setDrawColor(200, 200, 200);
    pdf.setLineWidth(0.2);
    pdf.rect(tableMargin, currentY - 2, tableWidth, lotTableHeight + 4);

    // Draw table rows with borders
    lotDetails.forEach((detail, index) => {
      const rowYPos = currentY + index * rowHeight;

      // Draw horizontal line for each row (except the last one)
      if (index < lotDetails.length - 1) {
        pdf.setDrawColor(220, 220, 220);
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
      pdf.text(`${detail.key}`, keyColumnX + 5, rowYPos + 7);

      // Draw value on right side
      pdf.text(detail.value, valueColumnX + 10, rowYPos + 7);
    });

    // Draw vertical separator line (light and thin)
    pdf.setDrawColor(220, 220, 220);
    pdf.setLineWidth(0.2);
    pdf.line(
      valueColumnX,
      currentY - 2,
      valueColumnX,
      currentY + lotTableHeight + 2
    );

    // =============================================
    // ADD SECOND TABLE: UNIT DETAILS
    // =============================================

    // Add space after first table
    currentY += lotTableHeight + 15;

    // Add table title/name on LEFT side
    pdf.setFontSize(14);
    pdf.setFont("helvetica", "semibold");
    pdf.text("Unit Details", 15, currentY);

    // Add more space after table title
    currentY += 5;

    // Define the unit details data structure from pdfData
    const unitDetailsData = pdfData["Unit Details"] || {};
    const unitDetails = [
      { key: "Unit Type", value: unitDetailsData.unitType || "NA" },
      { key: "SBU", value: unitDetailsData.sbu || "NA" },
    ];
    pdf.setFontSize(10);
    // Calculate table height for unit details
    const unitTableHeight = unitDetails.length * rowHeight;

    // Draw the main outer border for unit details table
    pdf.setDrawColor(200, 200, 200);
    pdf.setLineWidth(0.2);
    pdf.rect(tableMargin, currentY - 2, tableWidth, unitTableHeight + 4);

    // Draw unit details table rows with borders
    unitDetails.forEach((detail, index) => {
      const rowYPos = currentY + index * rowHeight;

      // Draw horizontal line for each row (except the last one)
      if (index < unitDetails.length - 1) {
        pdf.setDrawColor(220, 220, 220);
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
      pdf.text(`${detail.key}`, keyColumnX + 5, rowYPos + 7);

      // Draw value on right side
      pdf.text(detail.value, valueColumnX + 10, rowYPos + 7);
    });

    // Draw vertical separator line for unit details table
    pdf.setDrawColor(220, 220, 220);
    pdf.setLineWidth(0.2);
    pdf.line(
      valueColumnX,
      currentY - 2,
      valueColumnX,
      currentY + unitTableHeight + 2
    );

    // =============================================
    // ADD THIRD TABLE: OPERATOR DETAILS
    // =============================================

    // Add space after second table
    currentY += unitTableHeight + 15;

    // Add table title/name on LEFT side
    pdf.setFontSize(14);
    pdf.setFont("helvetica", "semibold");
    pdf.text("Operator Details", 15, currentY);

    // Add more space after table title
    currentY += 5;

    // Define the operator details data structure from pdfData
    const operatorDetailsData = pdfData["Operator Details"] || {};
    const operatorDetails = [
      { key: "Operator Name", value: operatorDetailsData.operatorName || "NA" },
    ];

    pdf.setFontSize(10);
    // Calculate table height for operator details
    const operatorTableHeight = operatorDetails.length * rowHeight;

    // Draw the main outer border for operator details table
    pdf.setDrawColor(200, 200, 200);
    pdf.setLineWidth(0.2);
    pdf.rect(tableMargin, currentY - 2, tableWidth, operatorTableHeight + 4);

    // Draw operator details table rows with borders
    operatorDetails.forEach((detail, index) => {
      const rowYPos = currentY + index * rowHeight;

      // Draw horizontal line for each row (except the last one)
      if (index < operatorDetails.length - 1) {
        pdf.setDrawColor(220, 220, 220);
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
      pdf.text(`${detail.key}`, keyColumnX + 5, rowYPos + 7);

      // Draw value on right side
      pdf.text(detail.value, valueColumnX + 10, rowYPos + 7);
    });

    // Draw vertical separator line for operator details table
    pdf.setDrawColor(220, 220, 220);
    pdf.setLineWidth(0.2);
    pdf.line(
      valueColumnX,
      currentY - 2,
      valueColumnX,
      currentY + operatorTableHeight + 2
    );

    // Add footer to first page
    addFooter(pdf, pageWidth, pageHeight, 1, 2);

    // =============================================
    // CREATE SECOND PAGE WITH TEST RESULTS TABLE
    // =============================================

    // Add new page for Test Results
    pdf.addPage();

    // Add header to second page
    addHeader(pdf, pageWidth, pdfData, rowY);

    // Reset currentY for second page
    currentY = rowY + 20;

    // Get test results data
    const testResults = pdfData["Test Results"] || [];

    // Define table columns with adjusted widths
    const columns = [
      { header: "Sl No.", dataKey: "SlNo", width: 15 },
      { header: "Category", dataKey: "Category", width: 25 },
      { header: "Test Clause", dataKey: "TestClause", width: 25 },
      { header: "Test Description", dataKey: "TestDescription", width: 50 },
      { header: "Test Type", dataKey: "TestType", width: 25 },
      { header: "Unit", dataKey: "UnitName", width: 18 },
      { header: "Status", dataKey: "Status", width: 15 },
      { header: "Remarks", dataKey: "Remarks", width: 42 },
    ];

    // Calculate total width and column spacing
    const totalColumnsWidth = columns.reduce((sum, col) => sum + col.width, 0);
    const columnSpacing =
      (tableWidth - totalColumnsWidth) / (columns.length - 1);

    // Function to draw a page of test results
    const drawTestResultsPage = (startIndex, isFirstPage) => {
      // Add table title/name on LEFT side (only for first page of the table)
      if (isFirstPage) {
        pdf.setFontSize(14);
        pdf.setFont("helvetica", "semibold");
        pdf.text("Test Results", 15, currentY);
        currentY += 5;
      } else {
        // For subsequent pages, start from top after header
        currentY = rowY + 20;
      }

      // Draw table header with light blue background
      let xPos = tableMargin;
      const headerHeight = 8;

      // Draw header background (light blue)
      pdf.setFillColor(240, 248, 255); // Light blue
      pdf.rect(tableMargin, currentY, tableWidth, headerHeight, "F");

      // Draw header border (light gray)
      pdf.setDrawColor(200, 200, 200);
      pdf.setLineWidth(0.2);
      pdf.rect(tableMargin, currentY, tableWidth, headerHeight);

      // Draw header text
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(0, 0, 0);

      xPos = tableMargin;
      columns.forEach((column, index) => {
        // Calculate text width for centering
        const textWidth =
          (pdf.getStringUnitWidth(column.header) * 10) /
          pdf.internal.scaleFactor;
        const textX = xPos + column.width / 2 - textWidth / 2;

        pdf.text(column.header, textX, currentY + 5.5);

        // Draw vertical separator lines for header (light gray)
        if (index < columns.length - 1) {
          pdf.setDrawColor(220, 220, 220);
          pdf.setLineWidth(0.2);
          pdf.line(
            xPos + column.width,
            currentY,
            xPos + column.width,
            currentY + headerHeight
          );
        }

        xPos += column.width + (index < columns.length - 1 ? columnSpacing : 0);
      });

      // Move to data rows
      currentY += headerHeight;

      // Draw table rows
      let endIndex = startIndex;
      const availableHeight = pageHeight - currentY - 30; // Space for footer and summary
      let rowHeights = [];

      // First pass: calculate heights for rows that fit on this page
      let totalHeight = 0;
      for (let i = startIndex; i < testResults.length; i++) {
        if (i > startIndex && totalHeight >= availableHeight) {
          break;
        }

        endIndex = i;
        const row = testResults[i];

        // Calculate maximum lines needed for this row
        let maxLines = 1;
        columns.forEach((column) => {
          const value = String(row[column.dataKey] || "");
          const cellPadding = 2;
          const maxWidth = column.width - cellPadding * 2;

          if (value.trim()) {
            const lines = splitTextIntoLines(pdf, value, maxWidth, 9);
            maxLines = Math.max(maxLines, lines.length);
          }
        });

        const rowHeight = maxLines * 5; // 5mm per line
        rowHeights.push({ index: i, height: rowHeight, maxLines });
        totalHeight += rowHeight;
      }

      // Draw the rows
      let rowYPos = currentY;
      for (let rowIdx = 0; rowIdx < rowHeights.length; rowIdx++) {
        const { index: i, height: rowHeight, maxLines } = rowHeights[rowIdx];
        const row = testResults[i];
        const isEvenRow = (i - startIndex) % 2 === 0;

        // Draw row background for even rows
        if (isEvenRow) {
          pdf.setFillColor(250, 250, 250);
          pdf.rect(tableMargin, rowYPos, tableWidth, rowHeight, "F");
        }

        // Draw left border
        pdf.setDrawColor(200, 200, 200);
        pdf.setLineWidth(0.2);
        pdf.line(tableMargin, rowYPos, tableMargin, rowYPos + rowHeight);

        // Draw right border
        pdf.line(
          tableMargin + tableWidth,
          rowYPos,
          tableMargin + tableWidth,
          rowYPos + rowHeight
        );

        // Draw bottom border for all rows
        pdf.line(
          tableMargin,
          rowYPos + rowHeight,
          tableMargin + tableWidth,
          rowYPos + rowHeight
        );

        // Draw vertical cell borders
        let cellX = tableMargin;
        for (let colIndex = 0; colIndex < columns.length; colIndex++) {
          const colWidth = columns[colIndex].width;

          // Draw vertical line between columns
          if (colIndex < columns.length - 1) {
            pdf.setDrawColor(220, 220, 220);
            pdf.setLineWidth(0.2);
            pdf.line(
              cellX + colWidth,
              rowYPos,
              cellX + colWidth,
              rowYPos + rowHeight
            );
          }

          cellX +=
            colWidth + (colIndex < columns.length - 1 ? columnSpacing : 0);
        }

        // Draw cell content - ALL COLUMNS CENTERED VERTICALLY
        cellX = tableMargin;
        columns.forEach((column, colIndex) => {
          let value = String(row[column.dataKey] || "");

          // Apply status color coding
          if (column.dataKey === "Status") {
            if (value === "A") {
              pdf.setTextColor(0, 128, 0); // Green for Accepted
            } else if (value === "R") {
              pdf.setTextColor(255, 0, 0); // Red for Rejected/Recheck
            } else {
              pdf.setTextColor(128, 128, 128); // Gray for empty
            }
          } else {
            pdf.setTextColor(0, 0, 0); // Black for other columns
          }

          // Set font
          pdf.setFontSize(9);
          pdf.setFont("helvetica", "normal");

          // Split text into multiple lines if needed
          const cellPadding = 2;
          const maxWidth = column.width - cellPadding * 2;
          const lines = splitTextIntoLines(pdf, value, maxWidth, 9);

          // Calculate vertical position to center text in cell
          const totalTextHeight = lines.length * 5; // 5mm per line
          const verticalOffset = (rowHeight - totalTextHeight) / 2;

          // Draw each line - horizontally centered
          lines.forEach((line, lineIndex) => {
            // Calculate horizontal centering
            const textWidth =
              (pdf.getStringUnitWidth(line) * 9) / pdf.internal.scaleFactor;
            const textX = cellX + column.width / 2 - textWidth / 2;

            // Draw the line
            const lineY = rowYPos + verticalOffset + lineIndex * 5 + 3.5;
            pdf.text(line, textX, lineY);
          });

          // Reset text color
          pdf.setTextColor(0, 0, 0);

          // Move to next column
          cellX +=
            column.width + (colIndex < columns.length - 1 ? columnSpacing : 0);
        });

        // Draw top border for first row
        if (rowIdx === 0) {
          pdf.setDrawColor(200, 200, 200);
          pdf.setLineWidth(0.2);
          pdf.line(tableMargin, rowYPos, tableMargin + tableWidth, rowYPos);
        }

        rowYPos += rowHeight;
      }

      // Update currentY position
      currentY = rowYPos + 10;

      return endIndex + 1; // Return next start index
    };

    // Draw first page of test results
    let nextStartIndex = drawTestResultsPage(0, true);

    // If there are more results, add more pages
    while (nextStartIndex < testResults.length) {
      // Add new page
      pdf.addPage();

      // Add header to new page
      addHeader(pdf, pageWidth, pdfData, rowY);

      // Draw next batch of results
      nextStartIndex = drawTestResultsPage(nextStartIndex, false);
    }

    // =============================================
    // ADD SUMMARY SECTION
    // =============================================

    // Calculate summary statistics
    const totalTests = testResults.length;
    const acceptedTests = testResults.filter(
      (test) => test.Status === "A"
    ).length;
    const rejectedTests = testResults.filter(
      (test) => test.Status === "R"
    ).length;

    // Check if we need a new page for summary
    if (currentY > pageHeight - 60) {
      pdf.addPage();
      addHeader(pdf, pageWidth, pdfData, rowY);
      currentY = rowY + 20;
    }
    currentY += 10;
    // Add summary title/name on LEFT side (outside the table)
    pdf.setFontSize(14);
    pdf.setFont("helvetica", "semibold");
    pdf.text("Test Summary", 15, currentY);

    // Add space after title
    currentY += 5;

    // Define summary data for the table
    const summaryData = [
      { key: "Accepted", value: acceptedTests.toString() },
      { key: "Rejected", value: rejectedTests.toString() },
      { key: "Total Tests", value: totalTests.toString() },
    ];

    // Calculate summary table height
    const summaryRowHeight = 10;
    const summaryTableHeight = summaryData.length * summaryRowHeight;

    // Draw the summary table outer border (very light gray - matches other tables)
    pdf.setDrawColor(200, 200, 200);
    pdf.setLineWidth(0.2);
    pdf.rect(tableMargin, currentY - 2, tableWidth, summaryTableHeight + 4);

    // Draw summary table rows with borders
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");

    summaryData.forEach((item, index) => {
      const rowYPos = currentY + index * summaryRowHeight;

      // Draw horizontal line for each row (except the last one)
      if (index < summaryData.length - 1) {
        pdf.setDrawColor(220, 220, 220);
        pdf.setLineWidth(0.2);
        pdf.line(
          tableMargin,
          rowYPos + summaryRowHeight,
          tableMargin + tableWidth,
          rowYPos + summaryRowHeight
        );
      }

      // Draw key on left side
      pdf.setFont("helvetica", "normal");
      pdf.text(`${item.key}`, keyColumnX + 5, rowYPos + 7);

      // Draw value on right side with color coding for Accepted/Rejected
      if (item.key === "Accepted") {
        pdf.setTextColor(0, 128, 0); // Green for Accepted
      } else if (item.key === "Rejected") {
        pdf.setTextColor(255, 0, 0); // Red for Rejected
      } else {
        pdf.setTextColor(0, 0, 0); // Black for Total Tests
      }

      pdf.text(item.value, valueColumnX + 10, rowYPos + 7);

      // Reset text color
      pdf.setTextColor(0, 0, 0);
    });

    // Draw vertical separator line (light and thin - matches other tables)
    pdf.setDrawColor(220, 220, 220);
    pdf.setLineWidth(0.2);
    pdf.line(
      valueColumnX,
      currentY - 2,
      valueColumnX,
      currentY + summaryTableHeight + 2
    );

    // =============================================
    // ADD FOOTER TO ALL PAGES
    // =============================================

    // Get total pages
    const totalPages = pdf.internal.getNumberOfPages();

    // Add footer to all pages with correct page numbers
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      addFooter(pdf, pageWidth, pageHeight, i, totalPages);
    }

    // Save the PDF
    const fileName = `Lot_Approval_${
      new Date().toISOString().split("T")[0]
    }.pdf`;
    pdf.save(fileName);

    return "PDF download completed";
  } catch (error) {
    console.error("❌ Error in PDF generation:", error);
    return "PDF generation failed";
  }
};

export default generateLotApprovalPdf;
