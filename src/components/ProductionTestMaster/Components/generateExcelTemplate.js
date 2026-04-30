import * as XLSX from "xlsx";

/**
 * Generates and downloads an Excel file with specific headers.
 *
 * @param {string} fileName - The name of the file to be downloaded (e.g., "Template")
 * @param {string[]} columnNames - An array of strings representing the header names
 */
export const generateExcelTemplate = (fileName, columnNames) => {
  try {
    // 1. Create a worksheet object with the column names as the first row
    // We create an array of objects where each object represents a row.
    // For an empty template, we just create one row of headers.
    const worksheetData = [columnNames];

    // 2. Create a new workbook
    const workbook = XLSX.utils.book_new();

    // 3. Convert the array of arrays into a worksheet
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    // 4. Append the worksheet to the workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

    // 5. Generate the buffer and trigger the download
    // We append .xlsx to the filename automatically if not provided
    const finalFileName = fileName.endsWith(".xlsx")
      ? fileName
      : `${fileName}.xlsx`;
    XLSX.writeFile(workbook, finalFileName);
  } catch (error) {
    console.error("Error generating Excel file:", error);
  }
};
