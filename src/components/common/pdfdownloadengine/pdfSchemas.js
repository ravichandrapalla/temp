// pdfSchemas.ts
import * as yup from "yup";

const pdfFile = yup
  .mixed()
  .required("PDF required")
  .test(
    "type",
    "Only PDF allowed",
    (v) => v && v[0]?.type === "application/pdf"
  )
  .test("size", "Max 10MB", (v) => v && v[0]?.size <= 10 * 1024 * 1024);

export const UPLOAD_SCHEMA = yup.object({
  file: pdfFile,
});

export const DOWNLOAD_SCHEMAS = {
  DEFAULT: yup.object({
    pcbNo: yup.string().required("PCB No required"),
  }),

  LOT_WISE: yup.object({
    lotTest: yup.string().required(),
    lotNo: yup.string().required(),
  }),

  PCB_WISE: yup.object({
    testName: yup.string().required(),
    pcbNo: yup.string().required(),
  }),

  HUNDRED_PERCENT: yup.object({
    testName: yup.string().required(),
    pcbNo: yup.string().required(),
  }),
};
