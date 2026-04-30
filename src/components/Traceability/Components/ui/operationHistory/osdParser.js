// utils/osdParser.js
export function parseOSD(row) {
  const {
    osd,
    hyperLinkCid,
    hyperLinkPcb,
    hyperLinkConfig,
    hyperLinkSmf,
    hyperLinkMcId,
    showDetails,
    IGRefNo,
  } = row;

  if (hyperLinkPcb && osd) {
    return osd
      .split(" ")
      .map((pair) => {
        const [key, value] = pair.split(":");
        if (
          ![
            "TG",
            "BG",
            "UADM",
            "INTERFACE",
            "DC",
            "PM",
            "PLED",
            "DLED",
            "FS",
            "DS",
            "CS",
            "LS",
          ].includes(key)
        )
          return null;

        return {
          type: "PCB",
          key,
          value,
        };
      })
      .filter(Boolean);
  }

  if (hyperLinkCid) {
    // const localValue = osd.split(" ")[0].split(":")[0];
    return osd
      .split(" ")
      .map((pair) => {
        const [key, value] = pair.split(":");

        if (!["CID"].includes(key)) {
          return null;
        }
        return {
          type: "CONFIG",
          key,
          value,
        };
      })
      .filter(Boolean);
    // const formattedOsd = osd
    //   .split(" ")
    //   .map((pair) => {
    //     const [key, value] = pair.split(":");

    //     if (!["CID"].includes(key)) {
    //       return null;
    //     }
    //     return {
    //       type: "PCB",
    //       key,
    //       value,
    //     };
    //   })
    //   .filter(Boolean);
    // return [{ type: "CONFIG", value: formattedOsd }];
  }

  if (hyperLinkConfig) {
    return [{ type: "CONFIG", value: osd }];
  }

  if (hyperLinkSmf) {
    if (osd.includes("BoxNo")) {
      const smf = osd.split(":")[osd.split(":").length - 1].trim();
      return [{ type: "SMFIG", value: smf }];
    }
    return [{ type: "SMFIG", value: osd }];
  }

  if (hyperLinkMcId) {
    return [{ type: "MCID", value: osd }];
  }

  // if (IGRefNo?.length > 0) {
  //   return [{ type: "IGRefNo", value: osd }];
  // }

  if (showDetails) {
    return [{ type: "REWORK", value: osd, optionalFullRow: row }];
  }
  // if (IGRefNo?.length > 0) {
  //   return [{ type: "IGRefNo", value: osd }];
  // }

  return [];
}
