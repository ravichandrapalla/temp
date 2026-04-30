import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import React, { useEffect, useRef } from "react";
import QRCode from "react-qr-code";

const GenerateSmfigWithQr = ({ data, closeQrModal, showQr: openModal }) => {
  const qrRef = useRef(null);
  const doc = new jsPDF("p", "mm", "a4");
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const generatePdf = async () => {
    const qrDataUrl = await svgToPng(qrRef.current);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 150);
    doc.text("SMFIGREF DETAILS", pageWidth / 2, 15, { align: "center" });

    const records = [
      ["SmfigRefNo", data.smfRefNo || "No data"],
      ["Qty", data.PackageQty || "No data"],
    ];
    autoTable(doc, {
      startY: 80,
      body: records,
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: "bold", cellWidth: 60 },
        1: { cellWidth: 120 },
      },
      margin: { left: 12, right: pageWidth / 2 + 8 },
    });
    doc.addImage(qrDataUrl, "PNG", 90, 40, 30, 30);

    doc.save(`Smfigref_${data?.PackageQty || "no qty"}.pdf`);
    // closeQrModal();
  };
  const svgToPng = (svgElement) => {
    return new Promise((resolve) => {
      const svg = svgElement.querySelector("svg");
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svg);

      const canvas = document.createElement("canvas");
      const img = new Image();

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        resolve(canvas.toDataURL("image/png"));
      };

      img.src =
        "data:image/svg+xml;base64," +
        window.btoa(unescape(encodeURIComponent(svgString)));
    });
  };
  useEffect(() => {
    if (!openModal) return;
    generatePdf();
    // closeQrModal();
  }, [openModal]);

  return (
    <>
      {openModal ? (
        <div className="hidden">
          <div ref={qrRef} className="hidden">
            <QRCode value={data?.smfRefNo} size={128} />
          </div>
          <button onClick={generatePdf}>Generate PDF</button>
        </div>
      ) : null}
    </>
  );
};
export default GenerateSmfigWithQr;
