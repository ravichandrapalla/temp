import { createPdfReport } from "./CreatePdfReport";

export function generateInspectionPdf(apiData) {
  const rows = apiData.testResults.map((r, i) => [
    i + 1,
    r.unitNo,
    r.status,
    r.dateTime,
    r.operator,
  ]);

  createPdfReport({
    title: `${apiData.testName} REPORT`,
    metaLines: [
      `Sampling Stage: ${apiData.samplingStage}`,
      `Lot No: ${apiData.lotNo}`,
      `Testing Facility: ${apiData.facility}`,
      `Procedure: ${apiData.procedure}`,
      `Observation: ${apiData.observation}`,
      `PASS/FAIL Limits: ${apiData.limits}`,
    ],
    table: {
      headers: ["Sl No", "PCB/UNIT No", "STATUS", "DATE TIME", "OPERATOR"],
      rows,
    },
    fileName: `${apiData.testName}.pdf`,
  });
}
// ✅ Automatically becomes 3 pages, 4 pages, etc.
// ✅ Footer updates automatically
// ✅ Same format as Thermal & Vibration PDFs you uploaded

// 4️⃣ API → Row Mapping (MOST IMPORTANT)

// 👉 Never let PDF logic read raw API data.

// Example API response → normalized shape

// const apiData = {
//   testName: "THERMAL TEST(4.1.2)",
//   samplingStage: "STABILISED",
//   lotNo: "LOT42",
//   facility: "BEL",
//   procedure: "As per section 4.1.2 of EVM QC DOC",
//   observation: "Thermal test",
//   limits: "PASS if no visual failures",
//   testResults: [...],
// };
// // This shape is what your PDF expects.

// // 5️⃣ How you decide what to call (runtime decision)
// if (process === "SMT") {
//   generateSmtAoiPdf(apiResponse);
// }

// if (process === "INSPECTION") {
//   generateInspectionPdf(apiResponse);
// }
// // Or even better:

// PDF_GENERATORS[process](apiResponse);
