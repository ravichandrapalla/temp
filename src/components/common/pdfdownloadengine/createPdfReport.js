import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function createPdfReport({
  title,
  metaLines = [],
  table,
  fileName,
  logoBase64,
}) {
  const doc = new jsPDF("p", "mm", "a4");

  autoTable(doc, {
    startY: 65,
    head: [table.headers],
    body: table.rows,
    styles: {
      fontSize: 9,
      cellPadding: 2,
    },
    margin: { bottom: 20 },
    didDrawPage: () => {
      drawHeader(doc, title, metaLines, logoBase64);
    },
  });

  addFooter(doc);
  doc.save(fileName);
}

// Header (repeats on every page)

function drawHeader(doc, title, metaLines, logo) {
  if (logo) {
    doc.addImage(logo, "PNG", 14, 10, 18, 18);
  }

  doc.setFontSize(14);
  doc.text(title, 105, 20, { align: "center" });

  doc.setFontSize(9);
  metaLines.forEach((line, idx) => {
    doc.text(line, 14, 40 + idx * 6);
  });

  doc.text(`DATE & TIME: ${new Date().toLocaleString()}`, 150, 30);
}

// Footer with correct page count

function addFooter(doc) {
  const pageCount = doc.getNumberOfPages();

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);

    const h = doc.internal.pageSize.getHeight();
    const w = doc.internal.pageSize.getWidth();

    doc.setFontSize(9);
    doc.setTextColor(120);

    doc.text("All Rights reserved ® Bharat Electronics Limited", 14, h - 10);

    doc.text(`Page ${i} of ${pageCount}`, w - 40, h - 10);
  }
}
