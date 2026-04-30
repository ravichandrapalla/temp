import * as XLSX from "xlsx";

const handleDownloadExcel = (excelData, name) => {
  // Create the Excel worksheet
  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet);

  // Save the Excel file
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const year = now.getFullYear();

  // Create the filename
  // const fileName = `${name}_${hours} ${minutes}-${day}_${month}_${year}.xlsx`;
  const fileName = `${name}.xlsx`;
  XLSX.writeFile(workbook, fileName);
};

export default handleDownloadExcel;
