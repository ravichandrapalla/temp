// src/QRCodePage.jsx
import React, { useState } from "react";
import QRCode from "react-qr-code";

const QRCodePage = ({ value }) => {
  const [text, setText] = useState(value);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      style={{
        fontFamily: "sans-serif",
        textAlign: "center",
        padding: "2rem",
      }}
    >
      <h1>QR Code Generator</h1>

      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter text or URL"
        style={{
          padding: "0.5rem 1rem",
          width: "300px",
          fontSize: "1rem",
          marginBottom: "1rem",
        }}
      />

      <div
        style={{
          background: "white",
          display: "inline-block",
          padding: "16px",
          border: "1px solid #ccc",
          borderRadius: "8px",
          marginBottom: "1rem",
        }}
      >
        <QRCode
          value={text}
          size={200}
          bgColor="#FFFFFF"
          fgColor="#000000"
          level="H"
        />
      </div>

      <div>
        <button
          onClick={handlePrint}
          style={{
            background: "#007bff",
            color: "white",
            padding: "0.5rem 1rem",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Print QR Code
        </button>
      </div>
    </div>
  );
};

export default QRCodePage;
