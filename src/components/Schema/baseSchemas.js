import * as yup from "yup";

let stateCode = null;
let unitCode = null;
let ptype = null;
let prodId = null;
let pSide = null;
let sbuId = null;
let lineNoCode = null;
let clid = null;

export const initializeValue = (
  sCode,
  uCode,
  pcbtype,
  prodIdValue,
  sbuIdNo
) => {
  stateCode = sCode;
  unitCode = uCode;
  ptype = pcbtype;
  prodId = prodIdValue;
  sbuId = sbuIdNo;
};

export const initializeValueForTraceablity = (sCode) => {
  stateCode = sCode;
};

export const initializeValueForBundleId = (pSideValue, lineNo, clidNo) => {
  pSide = pSideValue;
  lineNoCode = lineNo;
  clid = clidNo;
};

export const pcbNo = yup
  .string()
  .required("This field is required")
  .matches(
    /^([A-Z]{5}[0-9]{5})$/,
    "Invalid format, Must start with 5 letters and end with 5 numbers"
  )
  .test("first-char", "Invalid Unit Code", (value) => {
    if (!value) return false;
    const firstChar = value[0];
    return firstChar === unitCode;
  })
  .test("second-and-third-chars", "Invalid State Code", (value) => {
    if (!value) return false;
    const secondAndThirdChars = value.substring(1, 3);
    return secondAndThirdChars === stateCode;
  })
  .test("fourth-and-fifth-chars", "Invalid PCB No Series", (value) => {
    if (!value) return false;
    const fourthAndFifthChars = value.substring(3, 5);
    return /^[A-Z]+$/.test(fourthAndFifthChars);
  });

export const smfigRefNo = yup
  .string()
  .required("Enter SmfigRefNo")
  .matches(
    /^(.+_.+_.+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]{24}_[0-9]{1,5})|(.+_.+_[0-9]{1,9})$|(\d+-\d+_[0-9]+_[0-9]+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]+_[0-9]+_[0-9]{1,9})|(\d+_[0-9]+_[0-9]+_[0-9]{1,9})$/,
    "Invalid SmfigRefNo format."
  );

export const operationType = yup.string().required("This field is required");

export const smtOperationType = yup.string();

export const operatorId = yup.string().required("This field is required");

export const inwardReason = yup.string().required("This field is required");

export const inwardRemarks = yup.string().required("This field is required");

export const outwardReason = yup.string().required("This field is required");

export const outwardRemarks = yup.string().required("This field is required");

export const outwardStatus = yup.string().required("This field is required");

export const pcbType = yup.string().required("This field is required");

export const operationStatus = yup.string().required("This field is required");

export const qty = yup.number().required("This field is required");

export const qty_with_0 = yup
  .number()
  .typeError("Enter Number")
  .required("This field is required")
  .positive("Enter Positive Value")
  .max(100000, "Value should be less than 100000");
// .test("Max-Check", function (value) {
//   const { path, options } = this;
//   const index = parseInt(path.match(/\d+/)?.[0]);
//   const maxValues = options.context.maxQtyData;
//   if (!maxValues || value == null) return true;
//   const max = maxValues[index];
//   if (!max) return true;
//   return (
//     value <= max || this.createError({ path, message: `Max Qty is ${max}` })
//   );
// }
// );

export const lmOperation = yup
  .string()
  .required("Enter Operation No")
  .matches(
    /^(.+_.+_.+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]{24}_[0-9]{1,5})|(.+_.+_[0-9]{1,9})$|(\d+-\d+_[0-9]+_[0-9]+_[0-9]{1,9})|([A-Za-z0-9!@#$%^&*()-+=;:'",<.>/?]+_[0-9]+_[0-9]{1,9})|(\d+_[0-9]+_[0-9]+_[0-9]{1,9})$/,
    "Invalid smfNo format"
  );

export const singleBoard = yup.boolean();

export const facilityName = yup.string().required("This field is required");

export const passedQty = yup.string().required("This field is required");

export const failedQuanity = yup.string().required("This field is required");

export const operation = yup.string().required("This field is required");

export const lotNo = yup.string().required("This field is required");

export const lotSize = yup.string().required("This field is required");

export const stageType = yup.string().required("This field is required");

export const testingFacility = yup.string().required("This field is required");

export const osd = yup.string().required("This field is required");

export const comPort = yup.string().required("This field is required");

export const inchargeId = yup.string().required("This field is required");

export const uadmNo = yup
  .string()
  .required("This field is required")
  .matches(
    /^([A-Z]{5}[0-9]{5})$/,
    "Invalid format, Must start with 5 letters and end with 5 numbers"
  )
  .test("first-char", "Invalid Unit Code", (value) => {
    if (!value) return false;
    const firstChar = value[0];
    return firstChar === unitCode;
  })
  .test("second-and-third-chars", "Invalid State Code", (value) => {
    if (!value) return false;
    const secondAndThirdChars = value.substring(1, 3);
    return secondAndThirdChars === stateCode;
  })
  .test("fourth-and-fifth-chars", "Invalid PCB No Series", (value) => {
    if (!value) return false;
    const fourthAndFifthChars = value.substring(3, 5);
    return /^[A-Z]+$/.test(fourthAndFifthChars);
  });

// Dispatch Validations
export const confirmTrunk = yup.boolean();

export const trunkSize = yup
  .number()
  .typeError("Trunk Size must be a number")
  .when("confirmTrunk", {
    is: true,
    then: (schema) =>
      schema
        .min(1, "Minimum value should be 1 when checked")
        .max(9, "Maximum value should be 9 when checked")
        .required("Trunk Size is required"),
    otherwise: (schema) =>
      schema
        .oneOf([10], "Value should exactly 10 when unchecked")
        .required("Trunk Size is required"),
  });

export const warehouseNo = yup
  .number()
  .typeError("Warehouse No must be a number")
  .min(1, "Warehouse No value should min 01")
  .max(99, "Warehouse No value should max 99")
  .required("Warehouse No is required");

export const boxNo = yup
  .string()
  .required("Box No is required")
  .matches(
    /^[A-Z]{2}[0-9]{3}$/,
    "Format must be 2 uppercase letters followed by 3 digits (e.g., AC000)"
  );

export const pcbNos = yup
  .array()
  .test("pcb-active-validate", null, function (value) {
    const { trunkSize } = this.parent;
    const active = (value || []).slice(0, trunkSize);

    for (let i = 0; i < active.length; i++) {
      const val = active[i];

      if (!val || val.trim() === "") {
        return this.createError({
          path: `pcbNos.${i}`,
          message: "PCB No is required",
        });
      }

      if (!/^[A-Z]{5}[0-9]{5}$/.test(val)) {
        return this.createError({
          path: `pcbNos.${i}`,
          message: "Must be 5 uppercase letters + 5 digits",
        });
      }
    }

    return true;
  })
  .test(
    "pcb-length-match",
    "PCB count must match trunk size",
    function (value) {
      const { trunkSize } = this.parent;
      const filled = (value || [])
        .slice(0, trunkSize)
        .filter((v) => v && v.trim() !== "");
      return filled.length === trunkSize;
    }
  )
  .test("pcb-unique", "PCB Nos must be unique", function (value) {
    const { trunkSize } = this.parent;
    const active = (value || [])
      .slice(0, trunkSize)
      .filter((v) => v && v.trim() !== "");
    const seen = new Set();
    for (let i = 0; i < active.length; i++) {
      const val = active[i];
      if (seen.has(val)) {
        return this.createError({
          path: `pcbNos.${i}`,
          message: "Duplicate PCB No not allowed",
        });
      }
      seen.add(val);
    }
    return true;
  });

// All CE Validations
export const pcbSide = yup
  .string()
  .oneOf(["T", "B"], "Top or Bottom input required");

export const lineNo = yup.string().required("This field is required");

export const grNo = yup.string().required("this field is needed");

export const partNo = yup.string().required("This field is required");

export const batchNo = yup.string().required("This field is required");

export const description = yup.string().required("This field is required");

export const dataCode = yup.string().required("This field is required");

export const oem = yup.string().required("This field is required");

export const authDistributor = yup.string().required("This field is required");

export const bombId = yup.string().nullable();

export const igstoreId = yup.string().nullable();

export const igMainId = yup.string().nullable();

// FOR MA OPR 3 - 5

export const dcNo = yup
  .string()
  .required("This field is required")
  .matches(/^[A-Z]{5}\d{5}$/, "Invalid Format")
  .length(10, "Invalid format, Must have 10 characters");

export const pled = yup
  .string()
  .required("This field is required")
  .matches(/^[A-Z0-9]{15,16}$/, "Invalid Format")
  .max(16, "Must have 15 or 16 characters")
  .min(15, "Must have 15 or 16 characters");

export const dled = yup
  .string()
  .required("This field is required")
  .matches(/^[A-Z0-9]{15,16}$/, "Invalid Format")
  .max(16, "Must have 15 or 16 characters")
  .min(15, "Must have 15 or 16 characters");

export const sensorNo = yup
  .string()
  .required("This field is required")
  .matches(/^([a-zA-Z]{3}\d{5})$/, "Invalid Format")
  .length(8, "Invalid format, Must have 3 letters and 5 numbers");

export const fallSensorSerialNo = yup
  .string()
  .required("This field is required");

export const depleteSensorSerialNo = yup
  .string()
  .required("This field is required");

export const contrastSensorSerialNo = yup
  .string()
  .required("This field is required");

export const lengthSensorSerialNo = yup
  .string()
  .required("This field is required");

export const faultCode = yup
  .array()
  .of(
    yup.object({
      FC: yup
        .number()
        .required("Fault ID is required")
        .typeError("Fault ID must be a number"),
      desp: yup.string().required("Fault description is required"),
      observation: yup
        .string()
        .required("Observation is required")
        .min(1, "Observation cannot be empty"),
    })
  )
  .required("At least one fault must be selected")
  .min(1, "At least one fault must be selected");

export const bundleId = yup
  .string()
  .required("This Field is required")
  .min(15, "Invalid Format");
// .max(16, "Invalid Format");

export const flcuNo = yup.string().required("This field is required");

export const unitNoFromFlcu = yup.string().required("This field is required");

// export const bundleId = yup
//   .string()
//   .required("This field is required")
//   .matches(/^[A-Z0-9]{11,13}$/, "Invalid format bundleId")

//   .test("first-char", "Invalid first-char", (value) => {
//     if (!value || !unitCode) return false;

//     const firstChar = value[0];
//     // if unitCode = "S" → B else A
//     const requiredChar = unitCode === "S" ? "B" : "A";
//     return firstChar === requiredChar;
//   })

//   // 🔹 2nd character must match mapping based on ptype
//   .test("second-char", "Invalid second-char", (value) => {
//     if (!value) return false;
//     const requiredSecond = secondCharMap[ptype];
//     if (!requiredSecond) return false;
//     return value[1] === requiredSecond;
//   })

//   // 🔹 3rd character based on ProdID
//   .test("third-char && fourth-char", "Invalid ProdID", (value) => {
//     if (!value) return false;
//     const char3 = value[2];
//     const char4 = value[3];
//     const prodDepId = String(prodId);
//     console.log("prodDepId", prodDepId);

//     if (prodDepId.length === 2) {
//       return char3 == prodDepId[0] && char4 == prodDepId[1];
//     } else {
//       // prodId = one digit → 3th must match prodId
//       return char3 == prodDepId;
//     }

//     const third = value[2];
//     return third === "T" || third === "B";
//   })

//   // 🔹 4th char validation based on pcb side
//   .test("fourth-char", "Invalid Pcb Side", (value) => {
//     if (!value || !pSide) return false;

//     // const prodDepId = String(prodId);
//     // const nextchar = prodDepId.length === 2 ? value[4] : value[3];
//     const char5 = value[4];

//     // // sbuId can be 1 or 2 digits
//     // const sbuStr = String(sbuId);

//     // if (sbuStr.length === 2) {
//     //   // sbuId = two digits → must match both chars
//     //   return char4 === sbuStr[0] && char5 === sbuStr[1];
//     // } else {
//     //   // sbuId = one digit → 4th must match sbuId, 5th must match clid
//     //   if (!clid) return false;
//     //   return char4 === sbuStr && char5 === String(clid);
//     // }
//   });

//create smfig page preprod

export const partType = yup
  .string()
  .oneOf(["2022", "2025"], "Year should be 2022 or 2025");

export const stringVarientOne = yup.string().required("This field is required"); //normal string

//traceability

export const serialNumber = yup
  .string()
  .length(10)
  .required("10 Character Serial No is Required");

// export const tPcbNo = yup
//   .string()
//   .length(10, "Invalid format, Must have 5 letters and 5 numbers")
//   .test(
//     "firstFiveChars",
//     "First 5 characters must be A-Z letters only.",
//     (value) => {
//       if (!value) return true;
//       if (value && value[0] === "A") {
//         console.log("start with -->", value, value[0]);
//         // return yup
//         //   .string()
//         //   .required("This field is required")
//         //   .matches(/^[A-Z0-9]{15,16}$/, "Invalid Format")
//         //   .max(16, "Must have 15 or 16 characters")
//         //   .min(15, "Must have 15 or 16 characters");

//         return /^[A-Z0-9]{15,16}$/.test(value);
//       } else {
//         const firstFive = value.substring(0, 5);
//         return /^[A-Z]{5}$/.test(firstFive);
//       }
//     }
//   )
//   .test(
//     "lastFiveChars",
//     "Last 5 characters must be 0-9 numbers only.",
//     (value) => {
//       if (!value) return true;
//       const lastFive = value.substring(5);
//       if (value[0] === "A") {
//         return true;
//       }
//       return /^[0-9]{5}$/.test(lastFive);
//     }
//   )
//   .test("second-and-third-chars", "Invalid State Code", (value) => {
//     if (!value) return false;
//     const secondAndThirdChars = value.substring(1, 3);
//     return secondAndThirdChars === stateCode;
//   })
//   .required("This field is Required");
export const tPcbNo = yup.lazy((value) => {
  if (value && value[0] === "A") {
    return yup
      .string()
      .matches(/^[A-Z0-9]{15,16}$/, "Must be 15 or 16 alphanumeric characters")
      .required("This field is Required");
  }
  if (value && value.length === 8) {
    return yup
      .string()
      .required("This field is required")
      .matches(/^([a-zA-Z]{3}\d{5})$/, "Invalid Format")
      .length(8, "Invalid format, Must have 3 letters and 5 numbers");
  }

  return yup
    .string()
    .length(10, "Must have 5 letters and 5 numbers")
    .test(
      "firstFiveChars",
      "First 5 characters must be A-Z letters only.",
      (value) => {
        if (!value) return true;
        return /^[A-Z]{5}$/.test(value.substring(0, 5));
      }
    )
    .test(
      "lastFiveChars",
      "Last 5 characters must be 0-9 numbers only.",
      (value) => {
        if (!value) return true;
        return /^[0-9]{5}$/.test(value.substring(5));
      }
    )
    .test("second-and-third-chars", "Invalid State Code", (value) => {
      if (!value) return false;
      return value.substring(1, 3) === stateCode;
    })
    .required("This field is Required");
});

export const partNoSn = yup
  .string()
  .matches(/^\d{12,18}$/, "Part No should be 12 - 18 chars in length")
  .required("This field is required");
