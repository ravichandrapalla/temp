function flcuInterface(
  pcbno,
  setFlcuNumber,
  setOsdData,
  setUnitFlcuNo,
  setLoading,
  setError,
  setUnitStatus,
  setUnitVersion,
  flcuUnitVersion,
  cancelRef
) {
  // GLOBAL VARIBALES
  let port, reader, writer;
  // let unitName = "CU";
  // let mode = "MASTER";
  let unitName = "BU";
  let unitAddress = "0x8B";
  let unitAddressUint = 0x8b;
  let inputSCode = "TN";
  let inputCCode = "IN";
  let unitNumberSacnned = pcbno;
  let dataPacket = new Array();
  let packetLength;
  let ProtocolSOP = "7E";
  let ProtocolSOPByte = 0x7e;
  let operationIndex = 0;
  let FLCUNumber = "";
  let serverTime;
  let eventDate;
  let eventTime;
  let osdData = "";
  let reworkStageOpr = "FT";
  let serialNo;
  let allOsdBlocks = [];
  var serialNumber = "";

  let buVersion = flcuUnitVersion?.buSetSerialVersion;
  let cuVersion = flcuUnitVersion?.cuSetSerialVersion;
  let unitType;
  let unitStatus;
  let isSequence;

  // let pcbno = "";
  let mcuid = "";
  let unitversionno = "";
  let pHashData = "";
  let unitversionlen = 2;
  let phashlen = 32;
  let mcuidlen = 16;
  let pcblen = 10;

  // let serialWritingDone = false;

  const CMD_OFFSET = 8;
  const MANUFACTURER_OFFSET = 9;
  const NO_OF_MANUFACTURER_OFFSET = 10;
  const BEL_GEN_OFFSET = 11;
  const ECIL_GEN_OFFSET = 12;
  const POST_INFO_OFFSET = 13;
  const LEN_MSB_OFFSET = 1;
  const LEN_LSB_OFFSET = 2;
  const DEST_ADDR_OFFSET = 0x07;
  const RES_OFFSET = 0x08;
  const SOP_OFFSET = 0x00;
  const PAYLOAD_OFFSET = 0x09;
  const RES_START_DIAGNOSTICS_DATA_TRANSFER = 0xeb;
  const RES_DIAGNOSTICS_DATA_TRANSFER = 0xed;

  const CMD_LINK_CHCK = 0x01;
  const RES_LINK_CHCK = 0x81;
  const CMD_START_DIAGNOSTICS_DATA_TRANSFER = 0x6b;
  const CMD_DIAGNOSTICS_DATA_TRANSFER = 0x6d;
  const CMD_END_TRANSFER_DIAGNOSTICS = 0x6f;
  const RES_END_TRANSFER_DIAGNOSTICS = 0xef;
  const BEL = 0x00;
  const ECIL = 0x01;
  const NO_OF_MANUFACTURER = 0x02;
  const POST_INFO_NOT_REQUIRED = 0x00;

  // ADD EXTRA 7E
  function addExtra7E(arr) {
    const indices = [];
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] === 126 && i > 0) {
        indices.push(i);
      }
    }

    // Optionally add 0x41 after each filtered index
    indices.forEach((index) => {
      arr.splice(index + 1, 0, 126);
    });

    return arr;
  }

  // Request a new port
  async function requestNewPort() {
    try {
      port = await navigator.serial.requestPort();
    } catch (e) {
      setError(`❌ Port request failed: ${e.message}`);
    }
  }

  // INITIALIZE PORT
  async function initializePortHex() {
    try {
      if (!port) {
        await requestNewPort();
        if (!port) return;
      }

      await port.open({
        baudRate: 115200,
        dataBits: 8,
        stopBits: 1,
        parity: "none",
        flowControl: "none",
      });

      reader = port.readable.getReader();
      writer = port.writable.getWriter();
    } catch (e) {
      setError(`❌ Connection error on initialize Port: ${e.message}`);
    }
  }

  function GetCRC(dataPacket, packetLength) {
    let CRCValue = 0xffff;
    let packetByte;
    let crc_array = [
      0x0000, 0x1021, 0x2042, 0x3063, 0x4084, 0x50a5, 0x60c6, 0x70e7, 0x8108,
      0x9129, 0xa14a, 0xb16b, 0xc18c, 0xd1ad, 0xe1ce, 0xf1ef, 0x1231, 0x0210,
      0x3273, 0x2252, 0x52b5, 0x4294, 0x72f7, 0x62d6, 0x9339, 0x8318, 0xb37b,
      0xa35a, 0xd3bd, 0xc39c, 0xf3ff, 0xe3de, 0x2462, 0x3443, 0x0420, 0x1401,
      0x64e6, 0x74c7, 0x44a4, 0x5485, 0xa56a, 0xb54b, 0x8528, 0x9509, 0xe5ee,
      0xf5cf, 0xc5ac, 0xd58d, 0x3653, 0x2672, 0x1611, 0x0630, 0x76d7, 0x66f6,
      0x5695, 0x46b4, 0xb75b, 0xa77a, 0x9719, 0x8738, 0xf7df, 0xe7fe, 0xd79d,
      0xc7bc, 0x48c4, 0x58e5, 0x6886, 0x78a7, 0x0840, 0x1861, 0x2802, 0x3823,
      0xc9cc, 0xd9ed, 0xe98e, 0xf9af, 0x8948, 0x9969, 0xa90a, 0xb92b, 0x5af5,
      0x4ad4, 0x7ab7, 0x6a96, 0x1a71, 0x0a50, 0x3a33, 0x2a12, 0xdbfd, 0xcbdc,
      0xfbbf, 0xeb9e, 0x9b79, 0x8b58, 0xbb3b, 0xab1a, 0x6ca6, 0x7c87, 0x4ce4,
      0x5cc5, 0x2c22, 0x3c03, 0x0c60, 0x1c41, 0xedae, 0xfd8f, 0xcdec, 0xddcd,
      0xad2a, 0xbd0b, 0x8d68, 0x9d49, 0x7e97, 0x6eb6, 0x5ed5, 0x4ef4, 0x3e13,
      0x2e32, 0x1e51, 0x0e70, 0xff9f, 0xefbe, 0xdfdd, 0xcffc, 0xbf1b, 0xaf3a,
      0x9f59, 0x8f78, 0x9188, 0x81a9, 0xb1ca, 0xa1eb, 0xd10c, 0xc12d, 0xf14e,
      0xe16f, 0x1080, 0x00a1, 0x30c2, 0x20e3, 0x5004, 0x4025, 0x7046, 0x6067,
      0x83b9, 0x9398, 0xa3fb, 0xb3da, 0xc33d, 0xd31c, 0xe37f, 0xf35e, 0x02b1,
      0x1290, 0x22f3, 0x32d2, 0x4235, 0x5214, 0x6277, 0x7256, 0xb5ea, 0xa5cb,
      0x95a8, 0x8589, 0xf56e, 0xe54f, 0xd52c, 0xc50d, 0x34e2, 0x24c3, 0x14a0,
      0x0481, 0x7466, 0x6447, 0x5424, 0x4405, 0xa7db, 0xb7fa, 0x8799, 0x97b8,
      0xe75f, 0xf77e, 0xc71d, 0xd73c, 0x26d3, 0x36f2, 0x0691, 0x16b0, 0x6657,
      0x7676, 0x4615, 0x5634, 0xd94c, 0xc96d, 0xf90e, 0xe92f, 0x99c8, 0x89e9,
      0xb98a, 0xa9ab, 0x5844, 0x4865, 0x7806, 0x6827, 0x18c0, 0x08e1, 0x3882,
      0x28a3, 0xcb7d, 0xdb5c, 0xeb3f, 0xfb1e, 0x8bf9, 0x9bd8, 0xabbb, 0xbb9a,
      0x4a75, 0x5a54, 0x6a37, 0x7a16, 0x0af1, 0x1ad0, 0x2ab3, 0x3a92, 0xfd2e,
      0xed0f, 0xdd6c, 0xcd4d, 0xbdaa, 0xad8b, 0x9de8, 0x8dc9, 0x7c26, 0x6c07,
      0x5c64, 0x4c45, 0x3ca2, 0x2c83, 0x1ce0, 0x0cc1, 0xef1f, 0xff3e, 0xcf5d,
      0xdf7c, 0xaf9b, 0xbfba, 0x8fd9, 0x9ff8, 0x6e17, 0x7e36, 0x4e55, 0x5e74,
      0x2e93, 0x3eb2, 0x0ed1, 0x1ef0,
    ];

    for (let p = 1; p < packetLength; p++) {
      packetByte = dataPacket[p];
      CRCValue =
        (CRCValue << 8) ^ crc_array[((CRCValue >> 8) ^ packetByte) & 0x00ff];
    }
    return CRCValue;
  }

  //TODO: This is where reading Diagnostic Data from Device happens in CS it is startThread()
  //TODO : Call this function to start diagnostics download
  async function processFLCUData() {
    if (cancelRef?.current) return;
    try {
      //If Port is not open then initialize it. This needs to be reviewed to deal with multiple ports situation
      if (!port) {
        // setError(`❌ Found port null. initializing`);
        // console.log("found port null. initializing");
        await initializePortHex();
      }
      //TODO: Display status Start Diagnostics
      //TODO: Change the color of the row
      //Send Command for Link Check.
      //TODO : Display Status Message "Starting Diagnostics.."
      if (await sendLinkCheckCommand()) {
        // console.log("STEP1: Sent Link Check Command");
        if (await readLinkCheckCommandResponse()) {
          // console.log("STEP2: Link Check Response Received");
          //TODO sleep for 100 milli seconds before doing start data dump
          //If (Get response to Link Check Command )
          //sleep for 100 ms
          await sleeper(100);
          //console.log("after sleep");
          StartDataDump();
        }
      }
    } catch (e) {
      setError(`❌ Connection error process FLCU Data: ${e.message}`);
      // setLoading(false);
      // console.log("❌ Connection error: " + e.message);
    }
  }

  function sleeper(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function sendLinkCheckCommand() {
    let packetLength = 16;
    let crcData;
    let dataPacket = new Array();
    dataPacket[0] = ProtocolSOPByte;
    dataPacket[1] = (packetLength - 3) >> 8;
    dataPacket[2] = (packetLength - 3) & 0xff;
    dataPacket[3] = inputCCode.charCodeAt(0) & 0xff;
    dataPacket[4] = inputCCode.charCodeAt(1) & 0xff;
    dataPacket[5] = inputSCode.charCodeAt(0) & 0xff;
    dataPacket[6] = inputSCode.charCodeAt(1) & 0xff;
    dataPacket[7] = 0x7f;
    dataPacket[CMD_OFFSET] = CMD_LINK_CHCK;
    dataPacket[MANUFACTURER_OFFSET] = BEL;
    dataPacket[NO_OF_MANUFACTURER_OFFSET] = NO_OF_MANUFACTURER;
    dataPacket[BEL_GEN_OFFSET] = 0x00;
    dataPacket[ECIL_GEN_OFFSET] = 0x00;
    dataPacket[POST_INFO_OFFSET] = POST_INFO_NOT_REQUIRED;

    crcData = GetCRC(dataPacket, packetLength - 2);
    dataPacket[packetLength - 2] = (crcData >> 8) & 0xff;
    dataPacket[packetLength - 1] = crcData & 0xff;
    sendSerialData(dataPacket, packetLength);
    return sendSerialData(dataPacket, packetLength);
  }

  async function sendSerialData(dataPacket) {
    try {
      await sleeper(100);
      // let packetIndex = 0;
      let tmpBytes = addExtra7E(dataPacket);
      // const hexData = Array.from(tmpBytes)
      //   .map((byte) => byte.toString(16).padStart(2, "0").toUpperCase())
      //   .join(" ");
      // console.log("Tx :", hexData);
      if (writer) {
        let dataPacketBytes = new Uint8Array(tmpBytes);
        if (dataPacketBytes[0] == ProtocolSOPByte) {
          await writer.write(dataPacketBytes);
        }

        // for (let k = 0; k < packetLength; k++) {
        //   console.log("data byte value" + dataPacket[k]);
        //   if (dataPacketBytes[k] == ProtocolSOPByte) {
        //     console.log("Writing SOP Byte");
        //     //writer.write(dataPacket[k]);
        //     await writer.write(dataPacketBytes[k]);
        //   } else {
        //     await writer.write(dataPacketBytes[k]);
        //   }
        // }
      }
      return true;
    } catch (e) {
      cancelRef.current = true; // ✅ STOP LOOP
      setError(`❌ Exception Occured during writing: ${e.message}`);
      disconnectPort();
      return false; // ✅ VERY IMPORTANT
    }
  }

  async function readLinkCheckCommandResponse() {
    let response = false;
    let packetLength = 16;
    let dataPacket = new Array();
    packetLength = await RecvData(dataPacket, 1000);
    if (packetLength > 0) {
      if (CheckCrc(dataPacket, packetLength)) {
        if (dataPacket[DEST_ADDR_OFFSET] == 0x7f) {
          if (dataPacket[RES_OFFSET] == RES_LINK_CHCK) {
            if (
              dataPacket[MANUFACTURER_OFFSET] == BEL ||
              dataPacket[MANUFACTURER_OFFSET] == ECIL
            ) {
              if (dataPacket[NO_OF_MANUFACTURER_OFFSET] == NO_OF_MANUFACTURER) {
                response = true;
              }
            }
          }
        }
      }
    }
    return response;
  }

  async function RecvData(dataPacket) {
    let readStart = false;
    let readDone = false;
    let curHexValue = "";
    let curDataByte;
    let curByteArray = new Array();
    let curHexDataArray = new Array();
    let curValueIndex = 0;
    let curPacketIndex = 0;
    let packetLength = 0;

    try {
      if (!port) {
        await initializePortHex();
      }
      // let i = 0;
      while (!readDone) {
        if (
          (!curHexDataArray && curHexDataArray.length == 0) ||
          curValueIndex == curHexDataArray.length
        ) {
          curValueIndex = 0;
          const { value } = await reader.read();

          curByteArray = Array.from(value);

          curHexDataArray = Array.from(value).map((byte) =>
            byte.toString(16).padStart(2, "0").toUpperCase()
          );

          curDataByte = curByteArray[0];
          curHexValue = curHexDataArray[0];
          curValueIndex++;
        } else {
          curHexValue = curHexDataArray[curValueIndex];
          curDataByte = curByteArray[curValueIndex];
          curValueIndex++;
        }

        if (curDataByte != null) {
          if (!readStart) {
            dataPacket[curPacketIndex] = curDataByte;
            if (curDataByte == ProtocolSOPByte) {
              readStart = true;
              curPacketIndex++;
            }
          } else {
            if (curDataByte != ProtocolSOPByte) {
              dataPacket[curPacketIndex] = curDataByte;
              if (curPacketIndex == LEN_LSB_OFFSET) {
                packetLength = dataPacket[LEN_MSB_OFFSET];
                packetLength = (packetLength << 8) | dataPacket[LEN_LSB_OFFSET];
                packetLength = packetLength + 3;
              }
              curPacketIndex++;
            }
            if (curPacketIndex == packetLength) {
              readDone = true;
            }
          }
        }
      }
      return packetLength;
    } catch (e) {
      if (cancelRef) cancelRef.current = true;
      setError(
        `❌ Connection error on Receving Data Please Turn off and On Again.`
      );
      return 0;
    }
  }

  async function StartDataDump() {
    let status;
    let count = 0;
    // let len = 0;
    // date_report = DateTime.Now.Date.ToString("yyyy_MM_dd");//dd.MM.yyyy
    // time = DateTime.Now.ToString("HH.mm.ss");
    // format = "{0}_{1}";
    // folder_name = string.Format(format, date_report, time);
    // report_dig_time = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
    //await sleeper(2000);

    await SendStartDiagnosticDataTransfer();
    await SendDataDiagnosticTransfer();

    status = await RecvDiagnosticDataFromFLCU(
      RES_DIAGNOSTICS_DATA_TRANSFER,
      count
    );

    // let tmpCount = 0;
    while (status != 0 && !cancelRef.current) {
      // tmpCount++;
      await SendDataDiagnosticTransfer();
      status = await RecvDiagnosticDataFromFLCU(
        RES_DIAGNOSTICS_DATA_TRANSFER,
        count
      );
      count++;
    }

    // SETTING FINAL STATUS HERE
    if (unitStatus) {
      setUnitStatus(unitStatus);
    } else {
      setUnitStatus("FAIL");
      if (!serialNumber) {
        setError(`Diagnostics Failed because no Data is there in FLCU`);
      } else {
        setError(
          `Diagnostics Failed because no Serial Number is Matches this ${serialNumber}`
        );
      }
    }

    setLoading(false);

    // SETTING FINAL OSD HERE
    if (allOsdBlocks.length > 0) {
      const finalOsdData = allOsdBlocks.join("$$");
      setOsdData(finalOsdData);
    }

    setTimeout(() => {}, 500);
    // await sleeper(100);
    // TO CLEAR ALL RECORDS
    await CmdEndDataDiagnosticLimitLoad();
  }

  async function SendStartDiagnosticDataTransfer() {
    await SenddataPacketToFLCU(
      CMD_START_DIAGNOSTICS_DATA_TRANSFER,
      new Array(),
      0
    );
  }

  async function SenddataPacketToFLCU(cmd, payload, payloadLength) {
    let response;
    let packetLength = payloadLength + 11;
    let crcData;
    let dataPacket = new Array();
    dataPacket[SOP_OFFSET] = ProtocolSOPByte;
    dataPacket[LEN_MSB_OFFSET] = (packetLength - 3) >> 8;
    dataPacket[LEN_LSB_OFFSET] = (packetLength - 3) & 0xff;
    dataPacket[3] = inputCCode.charCodeAt(0) & 0xff;
    dataPacket[4] = inputCCode.charCodeAt(1) & 0xff;
    dataPacket[5] = inputSCode.charCodeAt(0) & 0xff;
    dataPacket[6] = inputSCode.charCodeAt(1) & 0xff;
    dataPacket[DEST_ADDR_OFFSET] = 0x7f;
    dataPacket[CMD_OFFSET] = cmd;
    crcData = GetCRC(dataPacket, packetLength - 2);

    dataPacket[packetLength - 2] = (crcData >> 8) & 0xff;
    dataPacket[packetLength - 1] = crcData & 0xff;

    await sendSerialData(dataPacket, packetLength);
    response = await GetDeviceAckForDiagnosticload(
      RES_START_DIAGNOSTICS_DATA_TRANSFER
    );
    return response;
  }

  async function GetDeviceAckForDiagnosticload(CmdResp) {
    let response = false;
    let packetLength = 30; //19
    let dataPacket = new Array(packetLength);

    packetLength = await RecvData(dataPacket, 3000);
    if (packetLength > 0) {
      if (CheckCrc(dataPacket, packetLength)) {
        if (dataPacket[DEST_ADDR_OFFSET] == 0x7f) {
          if (dataPacket[RES_OFFSET] == CmdResp) {
            for (let counter = 0; counter < 10; counter++) {
              FLCUNumber =
                FLCUNumber +
                String.fromCharCode(dataPacket[PAYLOAD_OFFSET + counter]);
            }

            setFlcuNumber(FLCUNumber);
            response = true;
          }
        }
      }
    }
    return response;
  }

  async function SendDataDiagnosticTransfer() {
    let packetLength = 11;
    let crcData;
    let dataPacket = new Array(packetLength);
    dataPacket[SOP_OFFSET] = ProtocolSOPByte;
    dataPacket[LEN_MSB_OFFSET] = (packetLength - 3) >> 8;
    dataPacket[LEN_LSB_OFFSET] = (packetLength - 3) & 0xff;
    dataPacket[3] = inputCCode.charCodeAt(0) & 0xff;
    dataPacket[4] = inputCCode.charCodeAt(1) & 0xff;
    dataPacket[5] = inputSCode.charCodeAt(0) & 0xff;
    dataPacket[6] = inputSCode.charCodeAt(1) & 0xff;
    dataPacket[DEST_ADDR_OFFSET] = 0x7f;
    dataPacket[CMD_OFFSET] = CMD_DIAGNOSTICS_DATA_TRANSFER;
    crcData = GetCRC(dataPacket, packetLength - 2);
    dataPacket[packetLength - 2] = (crcData >> 8) & 0xff;
    dataPacket[packetLength - 1] = crcData & 0xff;
    await sendSerialData(dataPacket, packetLength);
  }

  async function RecvDiagnosticDataFromFLCU(response) {
    let status = 0;
    let packetLength = 0;
    let dataPacket = new Array(4096);
    let data = "";

    let recdData = await RecvDataPacketFromFLCU(dataPacket);
    if (recdData) {
      if (dataPacket[RES_OFFSET] == response) {
        packetLength =
          (dataPacket[LEN_MSB_OFFSET] << 8) | dataPacket[LEN_LSB_OFFSET];
        for (let counter = 1; counter < packetLength - 2; counter++) {
          data =
            data + String.fromCharCode(dataPacket[PAYLOAD_OFFSET + counter]);
        }
      }
    }
    let content = data.split("\n");
    try {
      for (const data1 of content) {
        if (data1.includes(inputSCode)) {
          // let packLen = data1.length;
          let parameterStatus = null;
          let serialNo = null;
          let versionNo = null;
          let time = null;
          let parameterType = null;
          let parameterValue = null;
          let lowThreshold = null;
          let highThreshold = null;
          let parameterStatusInd;
          let parameterStatusLe;
          // let parameterStatusLen;
          let dateInd;
          let monthInd;
          let yearInd;
          let hourInd;
          let minInd;
          let secInd;
          let flcdate = null;
          // let date1;
          let month;
          // let month1;
          let year;
          // let year1;
          let hour;
          let hh;
          let min;
          let mm;
          let sec;
          let ss;
          let dt;

          //TODO : You need to get Server time here.
          serverTime = new Date();
          if (data1.includes(",")) {
            let serialNoIndex = data1.indexOf(",");
            let versionIndex = data1.indexOf(",", serialNoIndex + 1);
            let dateIndex = data1.indexOf(",", versionIndex + 1);
            let parameterTypeIndex = data1.indexOf(",", dateIndex + 1);
            let parameterValueIndex = data1.indexOf(
              ",",
              parameterTypeIndex + 1
            );
            let parameterStatusIndex = data1.indexOf(
              ",",
              parameterValueIndex + 1
            );
            let lowThresholdIndex = data1.indexOf(
              ",",
              parameterStatusIndex + 1
            );
            let highThresholdIndex = data1.indexOf(",", lowThresholdIndex + 1);
            let highThresholdLen;
            let versLen = versionIndex - serialNoIndex;
            let dateLen = dateIndex - versionIndex;
            let parameterTypeLen = parameterTypeIndex - dateIndex;
            let parameterValueLen = parameterValueIndex - parameterTypeIndex;
            let lowThresholdLen = lowThresholdIndex - parameterStatusIndex;
            if (highThresholdIndex == -1) {
              highThresholdLen = 1;
            } else {
              highThresholdLen = highThresholdIndex - lowThresholdIndex;
            }
            if (parameterValueLen == 1) {
              parameterValue = null;
            }
            if (lowThresholdLen == 1) {
              lowThreshold = null;
            }
            if (highThresholdLen == 1) {
              highThreshold = null;
            }
            //TODO I don't know when parameterStatusIndex will become -1 . coded it anyway.
            if (parameterStatusIndex == -1) {
              parameterStatusInd = data1.indexOf("K", parameterValueIndex + 1);
              if (parameterStatusInd == -1) {
                parameterStatusInd = data1.indexOf(
                  "T",
                  parameterValueIndex + 1
                );
              }
              parameterStatusLe = parameterStatusInd - parameterValueIndex;
              parameterStatus = data1.substring(
                parameterValueIndex + 1,
                parameterStatusLe
              );
              serialNo = data1.substring(serialNoIndex - 10, 10);
              serialNumber = serialNo;
              if (serialNo) setUnitFlcuNo(serialNo);
              versionNo = data1.substring(serialNoIndex + 1, versLen - 1);
              time = data1.substring(versionIndex + 1, dateLen - 1);
              parameterType = data1.substring(
                dateIndex + 1,
                parameterTypeLen - 1
              );
              parameterValue = data1.substring(
                parameterTypeIndex + 1,
                parameterValueLen - 1
              );
              lowThreshold = data1.substring(
                parameterStatusIndex + 1,
                lowThresholdLen - 1
              );
              highThreshold = data1.substring(
                lowThresholdIndex + 1,
                highThresholdLen - 1
              );
            } else {
              serialNo = data1.substring(serialNoIndex - 10, serialNoIndex);
              serialNumber = serialNo;
              if (serialNo !== unitNumberSacnned) {
                osdData = "";
                break;
              }
              if (serialNo) setUnitFlcuNo(serialNo);

              versionNo = data1.substring(serialNoIndex + 1, versionIndex);

              time = data1.substring(versionIndex + 1, dateIndex);
              parameterType = data1.substring(
                dateIndex + 1,
                parameterTypeIndex
              );

              parameterValue = data1.substring(
                parameterTypeIndex + 1,
                parameterValueIndex
              );
              parameterStatus = data1.substring(
                parameterValueIndex + 1,
                parameterStatusIndex
              );
              lowThreshold = data1.substring(
                parameterStatusIndex + 1,
                lowThresholdIndex
              );
              highThreshold = data1.substring(
                lowThresholdIndex + 1,
                highThresholdIndex
              );
            }
            dateInd = data1.indexOf("/", versionIndex + 1);
            monthInd = data1.indexOf("/", dateInd + 1);
            yearInd = data1.indexOf(" ", monthInd + 1);
            hourInd = data1.indexOf(":", yearInd + 1);
            minInd = data1.indexOf(":", hourInd + 1);
            secInd = data1.indexOf(",", minInd + 1);
            flcdate = data1.substring(versionIndex + 1, dateInd);
            month = data1.substring(dateInd + 1, monthInd);
            year = data1.substring(monthInd + 1, yearInd);
            year = "20" + year;
            hour = data1.substring(yearInd + 1, hourInd);
            hh = parseInt(hour);
            min = data1.substring(hourInd + 1, minInd);
            mm = parseInt(min);
            sec = data1.substring(minInd + 1, secInd);
            ss = parseInt(sec);
            let date = year + "-" + month + "-" + flcdate;
            let flctime = hh + ":" + mm + ":" + ss;
            time = date + " " + flctime;
            //TODO : Check if time in YYYY-MM-DD HH:MI:SS is coverting to date time properly
            dt = new Date(time);
            //dt = Convert.ToDateTime(time);
            let curDateTime = new Date();
            eventDate =
              curDateTime.getFullYear() +
              "-" +
              curDateTime.getMonth +
              "-" +
              curDateTime.getDate() +
              "_" +
              curDateTime.getHours +
              "-" +
              curDateTime.getMinutes +
              "-" +
              curDateTime.getSeconds;

            // eventDate = DateTime.Now.Date.ToString("yyyy-MM-dd"); //dd.MM.yyyy
            // eventTime = DateTime.Now.ToString("HH:mm:ss");
            // format = "{0}_{1}";
            // eventDate = string.Format(format, eventDate, eventtime);

            if (parameterType == "SeqNumber") {
              parameterStatus = "";
              isSequence = false;
              unitStatus = "";
            } else if (parameterType == "FLCUSerNumber") {
              parameterStatus = "";
              isSequence = true;
              unitStatus = "";
            }
            if (isSequence == false) {
              osdData =
                osdData +
                parameterType +
                "," +
                parameterValue +
                "," +
                lowThreshold +
                "," +
                highThreshold +
                "," +
                parameterStatus +
                "\n";

              // console.log("--------", osdData);
            }

            if (parameterType == "BUDiagTime") {
              unitType = "UNIT-BU";
              setUnitVersion(buVersion);
              if (
                osdData.includes("NOT TESTED") ||
                osdData.includes("NOT OK")
              ) {
                unitStatus = "FAIL";
              } else {
                unitStatus = "PASS";
              }

              if (versionNo != buVersion) {
                unitStatus = "FAIL";
                osdData = "";
                setError(
                  `❌ Unit Status FAILED : Version Mismatched for BU: ${versionNo}`
                );
                return 0;
              }

              if (dt <= serverTime) {
                if (reworkStageOpr == "FT") {
                  if (unitNumberSacnned == serialNo) {
                    if (osdData.trim()) {
                      allOsdBlocks.push(osdData.trim());
                    }
                    // "Insert each seq seprately into DB for BU"
                  } else {
                    unitStatus = "FAIL";
                    setError(
                      `❌ Unit Status FAILED : Serial Number Mismatched: ${unitNumberSacnned}`
                    );
                    status = 0;
                    return status;
                  }
                }
              } else {
                unitStatus = "FAIL";
                setError(
                  `❌ Unit Status FAILED : Test time is > Server Time : ${unitNumberSacnned}`
                );
                return 0;
              }
              osdData = "";
              // let automatedData = null;
            }
            if (
              parameterType == "BatteryPOSTSlipCurrInmAH" ||
              parameterType == "LeftLEDCurrInmA"
            ) {
              unitType = "UNIT-VVPAT";
              if (
                osdData.includes("NOT TESTED") ||
                osdData.includes("NOT OK")
              ) {
                unitStatus = "FAIL";
              } else {
                unitStatus = "PASS";
              }

              if (versionNo != cuVersion) {
                unitStatus = "FAIL";
                osdData = "";
                setError(
                  `❌ Unit Status FAILED : Version Mismatched for VVPAT : ${unitNumberSacnned}`
                );

                return 0;
              }

              if (dt <= serverTime) {
                if (reworkStageOpr == "FT") {
                  if (unitNumberSacnned == serialNo) {
                    let allOsdBlocks = [];
                    if (osdData.trim()) {
                      allOsdBlocks.push(osdData.trim());
                    }
                    // "Insert each seq seprately into DB for VVPAT"
                  }
                }
              } else {
                unitStatus = "FAIL";
                return 0;
              }
              //                         #endregion
              osdData = "";
            }
            if (parameterType == "Dig24Seg16CurrInmA") {
              unitType = "UNIT-CU";
              setUnitVersion(cuVersion);
              if (
                osdData.includes("NOT TESTED") ||
                osdData.includes("NOT OK")
              ) {
                unitStatus = "FAIL";
              } else {
                unitStatus = "PASS";
              }

              if (versionNo != cuVersion) {
                unitStatus = "FAIL";
                osdData = "";
                setError(
                  `❌ Unit Version Mismatched for CU, 
                  Board Version : ${versionNo} and CU Version : ${cuVersion}`
                );
                return 0;
              }

              if (dt <= serverTime) {
                if (reworkStageOpr == "FT") {
                  if (unitNumberSacnned == serialNo) {
                    if (osdData.trim()) {
                      allOsdBlocks.push(osdData.trim());
                    }
                    // "Insert each seq seprately into DB for CU"
                  } else {
                    unitStatus = "FAIL";
                    return 0;
                  }
                }
              } else {
                unitStatus = "FAIL";
                return 0;
              }
              osdData = "";
            }
          }
        }
        //             #endregion
      }
    } catch (ex) {
      setError(`❌ Got Exception: ${ex.message}`);
    }
    status = dataPacket[PAYLOAD_OFFSET];
    return status;
  }

  async function RecvDataPacketFromFLCU(dataPacket) {
    let isStatus = false;
    let packetLength;
    packetLength = await RecvData(dataPacket, 3000);
    if (packetLength > 0) {
      if (CheckCrc(dataPacket, packetLength)) {
        isStatus = true;
      }
    }
    return isStatus;
  }

  async function CmdEndDataDiagnosticLimitLoad() {
    let response;
    let packetLength = 11;
    let crcData;
    let dataPacket = new Array(packetLength);
    dataPacket[SOP_OFFSET] = ProtocolSOPByte;
    dataPacket[LEN_MSB_OFFSET] = (packetLength - 3) >> 8;
    dataPacket[LEN_LSB_OFFSET] = (packetLength - 3) & 0xff;
    dataPacket[3] = inputCCode.charCodeAt(0) & 0xff;
    dataPacket[4] = inputCCode.charCodeAt(1) & 0xff;
    dataPacket[5] = inputSCode.charCodeAt(0) & 0xff;
    dataPacket[6] = inputSCode.charCodeAt(1) & 0xff;
    dataPacket[DEST_ADDR_OFFSET] = 0x7f;
    dataPacket[CMD_OFFSET] = CMD_END_TRANSFER_DIAGNOSTICS;
    crcData = GetCRC(dataPacket, packetLength - 2);
    dataPacket[packetLength - 2] = (crcData >> 8) & 0xff;
    dataPacket[packetLength - 1] = crcData & 0xff;
    sendSerialData(dataPacket, packetLength);
    response = GetDeviceAck(RES_END_TRANSFER_DIAGNOSTICS); //RES_START_DIAGNOSTICS_LIMITS_LOAD
    return response;
  }

  async function GetDeviceAck(CmdResp) {
    let response = false;
    let packetLength = 12; //0x0b;
    let dataPacket = new Array(packetLength);
    packetLength = RecvData(dataPacket, 60000);
    if (packetLength > 0) {
      if (CheckCrc(dataPacket, packetLength)) {
        if (dataPacket[DEST_ADDR_OFFSET] == 0x7f) {
          if (dataPacket[RES_OFFSET] == CmdResp) {
            response = true;
          }
        }
      }
    }
    return response;
  }

  function CheckCrc(dataPacket, packetSize) {
    let calCrcData;
    let packetCrc = dataPacket[packetSize - 2] << 8;
    packetCrc = packetCrc | dataPacket[packetSize - 1];
    calCrcData = GetCRC(dataPacket, packetSize - 2) & 0xffff;
    //console.log("calCrcData:" + calCrcData + " packetCrc:" + packetCrc);
    if (calCrcData == packetCrc) {
      return true;
    } else {
      return false;
    }
  }

  async function disconnectPort() {
    // console.log("disconnect port called");
    if (reader) {
      await reader.cancel();
      reader.releaseLock();
      reader = null;
    }

    if (writer) {
      await writer.close();
      writer = null;
    }
    if (port) {
      await port.close();
      port = null;
    }
  }

  return processFLCUData;
}

export default flcuInterface;
