export function reformatData(data) {
  const reorderedData = {};
  const coreKeys = [
    "PCB-VVPAT-TG",
    "PCB-VVPAT-BG",
    "PCB-VVPAT-LOGIC",
    "PCB-VVPAT-INTERFACE",
    "PCB-VVPAT-DC",
    "PCB-VVPAT-DLED",
    "PCB-VVPAT-PLED",
    "PM-VVPAT",
    "UNIT-VVPAT",
  ];

  // Add core keys if they exist
  coreKeys.forEach((key) => {
    if (data.hasOwnProperty(key)) {
      reorderedData[key] = data[key];
    }
  });

  // Identify and add any PCB keys (similar to VVPAT, CU, or BU)
  const possiblePrefixes = ["VVPAT", "CU", "BU"];
  possiblePrefixes.forEach((prefix) => {
    const tgKey = `PCB-${prefix}-TG`;
    const bgKey = `PCB-${prefix}-BG`;
    const logicKey = `PCB-${prefix}-LOGIC`;
    const interfaceKey = `PCB-${prefix}-INTERFACE`;
    const unitKey = `UNIT-${prefix}`;

    if (data.hasOwnProperty(tgKey)) {
      reorderedData[tgKey] = innerSort(data[tgKey]); // Apply innerSort
    }
    if (data.hasOwnProperty(bgKey)) {
      reorderedData[bgKey] = innerSort(data[bgKey]); // Apply innerSort
    }
    if (data.hasOwnProperty(logicKey)) {
      reorderedData[logicKey] = innerSort(data[logicKey]); // Apply innerSort
    }
    if (data.hasOwnProperty(interfaceKey)) {
      reorderedData[interfaceKey] = innerSort(data[interfaceKey]); // Apply innerSort
    }
    if (data.hasOwnProperty(unitKey)) {
      reorderedData[unitKey] = innerSort(data[unitKey]); // Apply innerSort
    }
  });

  return reorderedData;
}

function innerSort(processArray) {
  // Inner function to sort the array of process objects
  const processOrder = [
    "SMT",
    "WS",
    "INSP",
    "PCBTS",
    "MA",
    "DSC",
    "FT",
    "FQA",
    "DISPATCH",
  ];

  if (!Array.isArray(processArray)) {
    return processArray; // Return as is if not an array
  }

  return processArray.sort((a, b) => {
    const indexA = processOrder.indexOf(a.process);
    const indexB = processOrder.indexOf(b.process);

    if (indexA === -1 && indexB === -1) {
      //Both not in order, keep original order
      return 0;
    }
    if (indexA === -1) {
      //a not in order, move to the end
      return 1;
    }
    if (indexB === -1) {
      //b not in order, move to the end
      return -1;
    }
    return indexA - indexB;
  });
}
