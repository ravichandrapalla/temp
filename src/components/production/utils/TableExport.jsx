import React from "react";
import { useCSVDownloader } from "react-papaparse";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

//XLSX.utils.table_to_book() render to book directly

const data = [
  { id: 1, name: "Alice", age: 30, city: "Chennai" },
  { id: 2, name: "Bob", age: 25, city: "Mumbai" },
  { id: 3, name: "Carol", age: 28, city: "Bengaluru" },
];

export default function TableExport() {
  const { CSVDownloader, Type } = useCSVDownloader();

  // 📘 Function to download Excel
  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(data); // Convert JSON → worksheet
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(blob, "table-data.xlsx");
  };

  return (
    <div style={{ padding: "1rem", fontFamily: "sans-serif" }}>
      <h2>Export Table Example</h2>

      <table border="1" cellPadding="5" cellSpacing="0">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Age</th>
            <th>City</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.id}>
              <td>{row.id}</td>
              <td>{row.name}</td>
              <td>{row.age}</td>
              <td>{row.city}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: "1rem" }}>
        <CSVDownloader
          type={Type.Button}
          filename="table-data"
          bom={true}
          data={data}
        >
          Download CSV
        </CSVDownloader>

        <button
          onClick={downloadExcel}
          style={{
            marginLeft: "1rem",
            padding: "0.5rem 1rem",
            background: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Download Excel
        </button>
      </div>
    </div>
  );
}
