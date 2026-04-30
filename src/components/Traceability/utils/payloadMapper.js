// Convert older payloads to your NEWPAYLOAD shape
export function mapToNewPayload({ PartSlNo, SbuID = 1, Model = "M3", prodYear = new Date().getFullYear(), serialNumber }) {
  return {
    SbuID,
    Model,
    prodYear,
    serialNumber: serialNumber || PartSlNo || ""
  };
}

export function mapLinkPayload({ PartSlNo, SbuID = 1, Model = "M3", prodYear = new Date().getFullYear(), serialNumber, processType }) {
  return {
    SbuID,
    Model,
    prodYear,
    serialNumber: serialNumber || PartSlNo || "",
    processType,
    type: "LINK"
  };
}

export function mapComponentPayload({ PartSlNo, SbuID = 1, Model = "M3", prodYear = new Date().getFullYear(), serialNumber }) {
  return {
    SbuID,
    Model,
    prodYear,
    serialNumber: serialNumber || PartSlNo || "",
    processType: "Components",
    type: "COMPONENT"
  };
}
