import * as XLSX from "xlsx";

/**
 * Parses an Excel or CSV file and returns an array of objects.
 * Each object represents a row, with column headers as keys.
 * @param {File} file - The file object from the input
 * @returns {Promise<Array<Object>>} - A promise that resolves to the array of objects
 */
export const parseExcelFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target.result;
        const workbook = XLSX.read(data, { type: "binary" });

        // Get the first worksheet
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // Convert sheet to JSON (This automatically creates the array of objects)
        // header: 1 would give an array of arrays,
        // but default behavior converts first row to keys.
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        resolve(jsonData);
      } catch (error) {
        reject("Error parsing file: " + error.message);
      }
    };

    reader.onerror = (error) => {
      reject("File reading error: " + error.message);
    };

    reader.readAsBinaryString(file);
  });
};
