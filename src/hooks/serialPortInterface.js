import axios from "axios";
import { get_login_server_timings_url } from "../utils/url";

export function serialPortInterface(
  setMyMcid,
  ProductionUnitName,
  stateCodeName,
  clearStatus,
  setSerialError,
  setSerialDetails,
  setMyUnitVersion
) {
  let port, reader, writer;
  let unitName = ProductionUnitName;
  let mode = `${ProductionUnitName == "CU" ? "MASTER" : "SLAVE"}`;

  let slaveDiscovered = false;
  let unitAddress = "0x8B";
  let unitAddressUint = 0x8b;
  let inputSCode = stateCodeName;
  let inputCCode = "IN";
  let ProtocolSOP = "7E";
  let ProtocolSOPByte = 0x7e;
  let operationIndex = 0;

  let serialWritingDone = false;

  const CommandLinkCheck = 0x01;
  const ResponseLinkCheck = 0x81;
  const CommandProbe = 0x0d;
  const ResponseProbe = 0x8d;

  const ResponsePoll = 0x91;

  const CommandPCBNo = 0x45;
  const ResponsePCBNo = 0xc5;

  const CommandSetRTC = 0x2b;
  const ResponseSetRTC = 0xab;

  const CommandUnitInfo = 0x41;
  const ResponseUnitInfo = 0xc1;

  const LengthMSBOffset = 0x01;
  const LengthLSBOffset = 0x02;

  const LengthCCMSBOffset = 0x03;
  const LengthCCLSBOffset = 0x04;

  const LengthSCMSBOffset = 0x05;
  const LengthSCLSBOffset = 0x06;

  const CommandSetSerialCompleted = 0x53;

  const ManufacureIDBEL = 0x00;
  const TotalCAs = 0x02;
  const FirstRootCABEL = 0x02;
  const SecondRootCAECIL = 0x02;
  const PostInfoRequest = 0x00;

  let pcbno = "";
  let mcuid = "";
  let unitversionno = "";
  let pHashData = "";
  let unitversionlen = 2;
  let phashlen = 32;
  let mcuidlen = 16;
  let pcblen = 10;
  let buLinkCheckCount = 0;
  let noSerialErrors = true;
  let logFileName = "";

  const cuUnitVersion = setSerialDetails.cuSetSerialVersion;

  const buUnitVersion = setSerialDetails.buSetSerialVersion;

  // const vvpatUnitVersion = setSerialDetails.vvpatSetSerialVersion;

  const cuSetSerialPhash = setSerialDetails.cuSetSerialPHashCode;

  const buSetSerialPhash = setSerialDetails.buSetSerialPHashCode;

  // const vvpatSetSerialPhash = setSerialDetails.vvpatSetSerialPHashCode;

  // // Store console messages
  // let consoleMessages = [];
  // // Function to log specific messages
  // function logToFile(message, logType = "info") {
  //   const logEntry = {
  //     message,
  //     type: logType,
  //     timestamp: new Date().toISOString(),
  //   };
  //   consoleMessages.push(logEntry);
  // }
  // // Intercept console methods to capture logs
  // const interceptConsole = (method) => {
  //   const originalConsoleMethod = console[method];
  //   console[method] = (...args) => {
  //     const message = args.join(" ");
  //     logToFile(message); // No more 'capture' flag
  //     originalConsoleMethod(...args); // Continue with normal behavior
  //   };
  // };
  // // Apply the console interception for logs, warnings, and errors
  // interceptConsole("log");

  // // Helper function to trigger download of console logs
  // function downloadConsoleLog() {
  //   if (consoleMessages.length === 0) {
  //     console.log("No console messages to download.");
  //     return;
  //   }
  //   const folderName = "SerialPortLogs";
  //   const text = consoleMessages
  //     .map((log) => `[${log.timestamp}] ${log.message}`)
  //     .join("\n");
  //   const blob = new Blob([text], { type: "text/plain" });
  //   const url = URL.createObjectURL(blob);
  //   const a = document.createElement("a");
  //   a.href = url;
  //   a.download = `SerialPortLogs_${logFileName}.txt`;
  //   document.body.appendChild(a);
  //   a.click();
  //   document.body.removeChild(a);
  //   URL.revokeObjectURL(url);
  // }

  // Create an empty array to store the logs
  const logsToStore = [];

  // A custom function to handle logging, which pushes logs into the array
  function customLog(log) {
    let timestamp = new Date().toISOString();
    logsToStore.push(`[${timestamp}] ${log}`); // Save the log into logsToStore
    // console.log(log); // Print to console as well (for debugging)
  }

  // Function to download logs based on a specific keyword or criteria
  function downloadLogsFile() {
    // Convert the filtered logs to a single string
    const logContent = logsToStore.join("\n");

    // Create a Blob from the filtered logs
    const blob = new Blob([logContent], { type: "text/plain" });

    // Create a link to trigger the download
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob); // Create a URL for the Blob
    link.download = `SerialLogs_${logFileName}.txt`; // The name of the file
    // Trigger the download by simulating a click
    link.click();
  }

  async function readWithTimeout_CU(dataPacket, packetLength, timeout = 60000) {
    return Promise.race([
      readSerialDataHex(dataPacket, packetLength),
      new Promise((resolve) =>
        setTimeout(() => resolve("Wrong Port"), timeout)
      ),
    ]);
  }

  async function getServerTime() {
    try {
      const res = await axios.get(get_login_server_timings_url);
      const serverTime = res?.data?.data?.[0]?.ServerDateTime;

      if (!serverTime) return;

      const serverDate = new Date(serverTime.replace(" ", "T"));
      const check = serverDate.getTime() - Date.now();
      const serverDateTime = new Date(Date.now() + check);

      // const formattedTime = serverDateTime.toLocaleTimeString([], {
      //   hour: "2-digit",
      //   minute: "2-digit",
      //   second: "2-digit",
      //   hour12: true,
      // });

      // const formattedDate = serverDateTime.toLocaleDateString();

      return serverDateTime;
    } catch (error) {
      console.log("error while fetching server time", error);
    }
  }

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

  async function requestNewPort() {
    try {
      port = await navigator?.serial?.requestPort();
    } catch (e) {
      // setSerialError("❌ Error: No port selected by the user");
      return;
    }
  }

  async function initializePortHex() {
    try {
      if (!port) {
        await requestNewPort();
        if (!port) return;
      }

      await port.open({
        baudRate: 38400,
        dataBits: 8,
        stopBits: 1,
        parity: "none",
        flowControl: "none",
      });

      reader = port.readable.getReader();
      writer = port.writable.getWriter();
    } catch (e) {
      setSerialError(
        "❌ Connection error: Please unplug and plug the device again, then try once more."
      );
      return;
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
      CRCValue = CRCValue & 0xffff;
    }
    return CRCValue;
  }

  async function readSerialDataHex(dataPacket, packetLength) {
    let curStep = "step0";
    let curHexValue = "";
    let curHexDataArray = new Array();
    let curValueIndex = 0;
    let L1 = 0,
      L2 = 0,
      uAddress = 0,
      command = 0x02;

    let L = 0,
      packetIndex = 5 + 4;
    let CCode1 = 0,
      CCode2 = 0,
      SCode1 = 0,
      SCode2 = 0;
    try {
      if (!port) {
        await initializePortHex();
      }

      do {
        if (curStep != "exit") {
          if (
            (!curHexDataArray && curHexDataArray.length == 0) ||
            curValueIndex == curHexDataArray.length
          ) {
            curValueIndex = 0;

            const { value } = await reader.read();

            curHexDataArray = Array.from(value).map((byte) =>
              byte.toString(16).padStart(2, "0").toUpperCase()
            );
            curHexValue = curHexDataArray[0];
            curValueIndex++;
          } else {
            curHexValue = curHexDataArray[curValueIndex];
            curValueIndex++;
          }
        }

        switch (curStep) {
          case "step0":
            if (curHexValue == ProtocolSOP) {
              curStep = "step1";
            } else {
              // console.log("❌ step0: byte didn't match");
              slaveDiscovered = false;
            }
            break;
          case "step1":
            if (curHexValue != ProtocolSOP) {
              L1 = curHexValue;
              curStep = "step2";
            }
            break;
          case "step2":
            if (curHexValue != ProtocolSOP) {
              L2 = curHexValue;
              L = parseInt(L1, 16);
              L = (L << 8) | parseInt(L2, 16);
              packetLength = L + 3;
              curStep = "step2a";
            } else {
              curStep = "step0";
            }
            break;
          case "step2a":
            if (curHexValue != ProtocolSOP) {
              CCode1 = curHexValue;
              L--;
              curStep = "step2b";
            } else {
              curStep = "step0";
            }
            break;
          case "step2b":
            if (curHexValue != ProtocolSOP) {
              CCode2 = curHexValue;
              L--;
              curStep = "step2c";
            } else {
              curStep = "step0";
            }
            break;

          case "step2c":
            if (curHexValue != ProtocolSOP) {
              SCode1 = curHexValue;
              L--;
              curStep = "step2d";
            } else {
              curStep = "step0";
            }
            break;
          case "step2d":
            if (curHexValue != ProtocolSOP) {
              SCode2 = curHexValue;
              L--;
              curStep = "step3";
            } else {
              curStep = "step0";
            }
            break;
          case "step3":
            if (curHexValue != ProtocolSOP) {
              uAddress = curHexValue;
              L--;
              if (uAddress == unitAddress.substring(2)) {
                curStep = "step4";
              } else {
                curStep = "step0";
                // console.log("step3: Done2: Unit Address Didn't Match");
              }
            } else {
              curStep = "step0";
            }
            break;
          case "step4":
            if (curHexValue != ProtocolSOP) {
              command = curHexValue;
              L--;
              packetIndex = 5 + 4;
              curStep = "step5";
            } else {
              curStep = "step0";
            }
            break;
          case "step5":
            if (curHexValue == ProtocolSOP) {
              curStep = "step6";
            } else if (L != 0) {
              curStep = "step7";
              dataPacket[packetIndex] = curHexValue;
              packetIndex++;
            } else {
              curStep = "step0";
            }
            break;
          case "step6":
            if (curHexValue != ProtocolSOP) {
              curStep = "step2";
              L1 = curHexValue;
            } else if (L != 0) {
              curStep = "step7";
            } else {
              curStep = "step0";
            }
            break;
          case "step7":
            dataPacket[packetIndex] = curHexValue;
            packetIndex++;
            L--;
            if (L == 1) {
              dataPacket[0] = ProtocolSOP;
              dataPacket[1] = L1;
              dataPacket[2] = L2;
              dataPacket[3] = CCode1;
              dataPacket[4] = CCode2;
              dataPacket[5] = SCode1;
              dataPacket[6] = SCode2;
              dataPacket[3 + 4] = uAddress;
              dataPacket[4 + 4] = command;
              let tmpStr = "";
              for (let j = 0; j < packetLength; j++) {
                tmpStr = tmpStr + " " + dataPacket[j];
              }
              dataPacket.length = packetLength;
              curHexDataArray = [];
              curValueIndex = 0;
              curHexValue = "";
              curStep = "exit";
            } else {
              curStep = "step7";
              if (curHexValue == ProtocolSOP) {
                curStep = "step6";
              }
            }
            break;
        }
      } while (curStep != "exit");

      return true;
    } catch (e) {
      await disconnectPort();
      if (mode == "SLAVE") {
        setSerialError(
          "❌ Error: No response received. Please Check the Thumb Weel Number And Try Again..!"
        );
      } else {
        setSerialError(
          "❌ Error: No response received. Please unplug and plug the device again, then try once more."
        );
      }

      return false;
    }
  }

  async function processSerialDataHex(dataPacket) {
    let responseTag;
    let payloadTag;

    if (mode == "SLAVE") {
      if (
        dataPacket[4 + 4] == ResponseLinkCheck &&
        dataPacket[6 + 4] == TotalCAs
      ) {
        if (dataPacket[5 + 4] == 0) {
          responseTag = CommandPCBNo;
          slaveDiscovered = true;
        } else {
          responseTag = CommandLinkCheck;
          slaveDiscovered = false;
        }
      }
      if (dataPacket[4 + 4] == ResponsePCBNo) {
        if (dataPacket[5 + 4] == 1) {
          responseTag = CommandUnitInfo;
          slaveDiscovered = true;
        } else {
          responseTag = CommandPCBNo;
          slaveDiscovered = false;
        }
      }
      if (dataPacket[4 + 4] == ResponseUnitInfo) {
        pcbno = "";
        mcuid = "";
        pHashData = "";
        unitversionno = "";

        //Computed in Integer and not in HexaDecimal
        unitversionno =
          dataPacket[9].toString().padStart(2, "0") +
          "." +
          dataPacket[9 + 1].toString().padStart(2, "0");

        for (
          let i = 9 + unitversionlen;
          i <= 9 + unitversionlen + pcblen;
          i++
        ) {
          pcbno += String.fromCharCode(dataPacket[i]);
        }

        for (
          let i = 9 + unitversionlen + pcblen + pcblen;
          i < 9 + unitversionlen + pcblen + pcblen + mcuidlen;
          i++
        ) {
          mcuid += dataPacket[i].toString(16).padStart(2, "0");
        }

        for (
          let i = 9 + unitversionlen + pcblen + pcblen + mcuidlen;
          i < 9 + unitversionlen + pcblen + pcblen + mcuidlen + phashlen;
          i++
        ) {
          pHashData += dataPacket[i].toString(16).padStart(2, "0");
        }
        // console.log("Unit Version : ", unitversionno);
        customLog(`Unit Version : ${unitversionno}`);
        // console.log("Mcid : ", mcuid);
        customLog(`Mcid : ${mcuid}`);
        // console.log("pcbno", pcbno);
        // console.log("pHashData :", pHashData);
        customLog(`pHashData : ${pHashData}`);
        if (buUnitVersion != unitversionno) {
          setSerialError(
            `❌ Error: Unit version is Mismatching,
             OTP version is ${buUnitVersion} 
             Board Version is : ${unitversionno}`
          );
          return;
        }
        responseTag = CommandSetSerialCompleted;
        slaveDiscovered = true;
      }
    } else {
      if (parseInt(dataPacket[4 + 4], 16) == CommandLinkCheck) {
        responseTag = ResponseLinkCheck;
      }
      if (dataPacket[4 + 4] == CommandLinkCheck) {
        responseTag = ResponseLinkCheck;
      } else if (dataPacket[4 + 4] == CommandProbe) {
        responseTag = ResponseProbe;
        if (dataPacket[5 + 4] == ResponsePoll) {
          payloadTag = CommandPCBNo;
        }

        if (dataPacket[5 + 4] == ResponsePCBNo) {
          if (dataPacket[6 + 4] == 1) {
            payloadTag = CommandSetRTC;
          }
        }
        if (dataPacket[5 + 4] == ResponseSetRTC) {
          if (dataPacket[6 + 4] == 1) {
            payloadTag = CommandUnitInfo;
          }
        }

        if (dataPacket[5 + 4] == ResponseUnitInfo) {
          pcbno = "";
          mcuid = "";
          pHashData = "";
          unitversionno = "";

          unitversionno =
            dataPacket[10].toString().padStart(2, "0") +
            "." +
            dataPacket[10 + 1].toString().padStart(2, "0");

          for (
            let i = 10 + unitversionlen;
            i <= 10 + unitversionlen + pcblen;
            i++
          ) {
            pcbno += String.fromCharCode(dataPacket[i]);
          }
          for (
            let i = 10 + unitversionlen + pcblen + pcblen;
            i < 10 + unitversionlen + pcblen + pcblen + mcuidlen;
            i++
          ) {
            mcuid += dataPacket[i].toString(16).padStart(2, "0");
          }

          for (
            let i = 10 + unitversionlen + pcblen + pcblen + mcuidlen;
            i < 10 + unitversionlen + pcblen + pcblen + mcuidlen + phashlen;
            i++
          ) {
            pHashData += dataPacket[i].toString(16).padStart(2, "0");
          }
          // console.log("Unit Version : ", unitversionno);
          customLog(`Unit Version : ${unitversionno}`);
          // console.log("Mcid : ", mcuid);
          customLog(`Mcid : ${mcuid}`);
          // console.log("pcbno", pcbno);
          // console.log("pHashData : ", pHashData);
          customLog(`pHashData : ${pHashData}`);
          if (cuUnitVersion != unitversionno) {
            setSerialError(
              `❌ Error: Unit version is Mismatching,
               OTP version is ${cuUnitVersion}
               Board Version is : ${unitversionno}`
            );
            return;
          }
          payloadTag = CommandSetSerialCompleted;
        }
      } else {
        return;
      }
    }
    if (responseTag != 0) {
      if (pHashData) {
        if (
          mode === "SLAVE"
            ? pHashData.toUpperCase() !== buSetSerialPhash.toUpperCase()
            : pHashData.toUpperCase() !== cuSetSerialPhash.toUpperCase()
        ) {
          setSerialError(
            `❌ Error: PHash Data is Not Matching,
             correct Phash is ${pHashData},`
          );
          return;
        }
      }
    }
    await sendRespose(responseTag, payloadTag, dataPacket);
  }

  async function sendRespose(commandResTag, payloadTag, dataPacket) {
    let packetLength = dataPacket.length;

    dataPacket[0] = ProtocolSOPByte;
    dataPacket[3 + 4] = unitAddressUint;
    dataPacket[4 + 4] = commandResTag;

    if (mode == "SLAVE") {
      if (commandResTag == CommandLinkCheck) {
        packetLength = 12 + 4;
        dataPacket = new Array(packetLength);
        dataPacket[0] = ProtocolSOPByte;
        dataPacket[3 + 4] = unitAddressUint;
        dataPacket[4 + 4] = commandResTag;
        dataPacket[LengthMSBOffset] = (packetLength - 3) >> 8;
        dataPacket[LengthLSBOffset] = (packetLength - 3) & 0xff;
        dataPacket[LengthCCMSBOffset] = inputCCode.charCodeAt(0) & 0xff;
        dataPacket[LengthCCLSBOffset] = inputCCode.charCodeAt(1) & 0xff;
        dataPacket[LengthSCMSBOffset] = inputSCode.charCodeAt(0) & 0xff;
        dataPacket[LengthSCLSBOffset] = inputSCode.charCodeAt(1) & 0xff;
        dataPacket[5 + 4] = ManufacureIDBEL;
        dataPacket[6 + 4] = TotalCAs;
        dataPacket[7 + 4] = FirstRootCABEL;
        dataPacket[8 + 4] = SecondRootCAECIL;
        dataPacket[9 + 4] = PostInfoRequest;
      } else if (commandResTag == CommandPCBNo) {
        packetLength = 17 + 4;
        dataPacket[1] = (packetLength - 3) >> 8;
        dataPacket[2] = (packetLength - 3) & 0xff;
        dataPacket[3] = inputCCode.charCodeAt(0) & 0xff;
        dataPacket[4] = inputCCode.charCodeAt(1) & 0xff;
        dataPacket[5] = inputSCode.charCodeAt(0) & 0xff;
        dataPacket[6] = inputSCode.charCodeAt(1) & 0xff;
        dataPacket[5 + 4] = pcbno.charCodeAt(0);
        dataPacket[6 + 4] = pcbno.charCodeAt(1);
        dataPacket[7 + 4] = pcbno.charCodeAt(2);
        dataPacket[8 + 4] = pcbno.charCodeAt(3);
        dataPacket[9 + 4] = pcbno.charCodeAt(4);
        dataPacket[10 + 4] = pcbno.charCodeAt(5);
        dataPacket[11 + 4] = pcbno.charCodeAt(6);
        dataPacket[12 + 4] = pcbno.charCodeAt(7);
        dataPacket[13 + 4] = pcbno.charCodeAt(8);
        dataPacket[14 + 4] = pcbno.charCodeAt(9);
      } else if (commandResTag == CommandUnitInfo) {
        packetLength = 11;
        dataPacket[1] = (packetLength - 3) >> 8;
        dataPacket[2] = (packetLength - 3) & 0xff;
        dataPacket[3] = inputCCode.charCodeAt(0) & 0xff;
        dataPacket[4] = inputCCode.charCodeAt(1) & 0xff;
        dataPacket[5] = inputSCode.charCodeAt(0) & 0xff;
        dataPacket[6] = inputSCode.charCodeAt(1) & 0xff;
      } else if (commandResTag == CommandSetSerialCompleted) {
        packetLength = 11;
        dataPacket[1] = (packetLength - 3) >> 8;
        dataPacket[2] = (packetLength - 3) & 0xff;
        dataPacket[3] = inputCCode.charCodeAt(0) & 0xff;
        dataPacket[4] = inputCCode.charCodeAt(1) & 0xff;
        dataPacket[5] = inputSCode.charCodeAt(0) & 0xff;
        dataPacket[6] = inputSCode.charCodeAt(1) & 0xff;

        const CRCValue = GetCRC(dataPacket, packetLength - 2);
        dataPacket[packetLength - 2] = (CRCValue >> 8) & 0xff;
        dataPacket[packetLength - 1] = CRCValue & 0xff;
        dataPacket = dataPacket.splice(0, packetLength);
        await sendSerialData(dataPacket, packetLength);

        // console.log("Unit Version: " + unitversionno);
        // console.log("PCB No: " + pcbno);
        // console.log("MCID: " + mcuid);
        // console.log("pHashData: " + pHashData);
        downloadLogsFile();
        setMyMcid(mcuid);
        setMyUnitVersion(unitversionno);
        slaveDiscovered = false;
        serialWritingDone = true;
        buLinkCheckCount = 0;
        await disconnectPort();
        return;
      }
    } else {
      if (commandResTag == ResponseLinkCheck) {
        packetLength = 12 + 4;
        dataPacket[1] = (packetLength - 3) >> 8;
        dataPacket[2] = (packetLength - 3) & 0xff;
        dataPacket[5 + 4] = ManufacureIDBEL;
        dataPacket[6 + 4] = TotalCAs;
        dataPacket[7 + 4] = FirstRootCABEL;
        dataPacket[8 + 4] = SecondRootCAECIL;
        dataPacket[9 + 4] = PostInfoRequest;
      } else if (commandResTag == ResponseProbe) {
        if (payloadTag == CommandPCBNo) {
          packetLength = 22;
          dataPacket[1] = (packetLength - 3) >> 8;
          dataPacket[2] = (packetLength - 3) & 0xff;
          dataPacket[5 + 4] = payloadTag;
          dataPacket[6 + 4] = pcbno.charCodeAt(0);
          dataPacket[7 + 4] = pcbno.charCodeAt(1);
          dataPacket[8 + 4] = pcbno.charCodeAt(2);
          dataPacket[9 + 4] = pcbno.charCodeAt(3);
          dataPacket[10 + 4] = pcbno.charCodeAt(4);
          dataPacket[11 + 4] = pcbno.charCodeAt(5);
          dataPacket[12 + 4] = pcbno.charCodeAt(6);
          dataPacket[13 + 4] = pcbno.charCodeAt(7);
          dataPacket[14 + 4] = pcbno.charCodeAt(8);
          dataPacket[15 + 4] = pcbno.charCodeAt(9);
        }
        if (payloadTag == CommandSetRTC) {
          const curTimeStamp = await getServerTime();
          packetLength = 18;
          dataPacket[1] = (packetLength - 3) >> 8;
          dataPacket[2] = (packetLength - 3) & 0xff;
          dataPacket[5 + 4] = payloadTag;
          dataPacket[6 + 4] = curTimeStamp.getSeconds() & 0xff;
          dataPacket[7 + 4] = curTimeStamp.getMinutes() & 0xff;
          dataPacket[8 + 4] = curTimeStamp.getHours() & 0xff;
          dataPacket[9 + 4] = curTimeStamp.getDate() & 0xff;
          dataPacket[10 + 4] = (curTimeStamp.getMonth() + 1) & 0xff;
          dataPacket[11 + 4] = (curTimeStamp.getFullYear() - 2000) & 0xff;
          dataPacket = dataPacket.splice(0, 17);
        }
        if (payloadTag == CommandUnitInfo) {
          packetLength = 12;
          dataPacket[1] = (packetLength - 3) >> 8;
          dataPacket[2] = (packetLength - 3) & 0xff;
          dataPacket[5 + 4] = payloadTag;
        }

        if (payloadTag == CommandSetSerialCompleted) {
          packetLength = 12;
          dataPacket[1] = (packetLength - 3) >> 8;
          dataPacket[2] = (packetLength - 3) & 0xff;
          dataPacket[5 + 4] = payloadTag;

          const CRCValue = GetCRC(dataPacket, packetLength - 2);
          dataPacket[packetLength - 2] = (CRCValue >> 8) & 0xff;
          dataPacket[packetLength - 1] = CRCValue & 0xff;
          dataPacket = dataPacket.splice(0, packetLength);

          await sendSerialData(dataPacket, packetLength);

          // console.log("Unit Version: " + unitversionno);
          // // console.log("PCB No: " + pcbno);
          // console.log("MCID: " + mcuid);
          // console.log("pHashData: " + pHashData);
          // downloadConsoleLog();
          downloadLogsFile();
          setMyMcid(mcuid);
          setMyUnitVersion(unitversionno);
          await disconnectPort();
          serialWritingDone = true;
          return;
        }
      }
    }

    let CRCValue1 = GetCRC(dataPacket, packetLength - 2);
    dataPacket[packetLength - 2] = (CRCValue1 >> 8) & 0xff;
    dataPacket[packetLength - 1] = CRCValue1 & 0xff;
    await sendSerialData(dataPacket, packetLength);
  }

  function sleeper(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function sendSerialData(dataPacket, packetLength) {
    try {
      if (dataPacket.length <= 0 || packetLength <= 0) return;
      let tmpBytes = addExtra7E(dataPacket);
      const validBytes = tmpBytes.filter((byte) => !isNaN(byte));
      const hexData = Array.from(validBytes)
        .map((byte) => {
          return byte.toString(16).padStart(2, "0").toUpperCase();
        })
        .join(" ");
      // console.log("Tx :", hexData);
      customLog(`Tx : ${hexData}`);

      if (writer) {
        let dataPacketBytes = new Uint8Array(validBytes);
        if (dataPacketBytes[0] == ProtocolSOPByte) {
          await writer.write(dataPacketBytes);
        }
      }
    } catch (e) {
      customLog(`dataPacket:${dataPacket}, packetLength:${packetLength}`);
      setSerialError(`Exception Occured during writing: ${e.message}`);
    }
  }

  async function setSerialNumberToDevice(serialNumber) {
    logFileName = serialNumber;
    try {
      let dataPacket = new Array(200);
      let dataPacketInt = new Array();
      let buLinkCheckDataPacket = new Array();
      let packetLength = 0;
      let readResponse = false;
      if (unitName == "CU") {
        slaveDiscovered = true;
      }

      if (unitName == "CU") {
        unitAddress = "0x8B";
        unitAddressUint = 0x8b;
      } else if (unitName == "BU") {
        unitAddress = "0x07";
        unitAddressUint = 0x07;
      } else {
        // setSerialError("Selected unit is VVPAT");
        // return;
        unitAddress = "0x07";
        unitAddressUint = 0x07;
      }
      serialWritingDone = false;
      noSerialErrors = true;
      pcbno = serialNumber;
      if (!port) {
        await initializePortHex();
      } else {
        return;
      }

      //If slave device, keep sending command link check until response to link check received.
      if (mode == "SLAVE") {
        //sleep here for 3 seconds because device is taking some time before accepting link check command.
        // log("sleeping");
        await sleeper(6000);
        //send response one time and then after every 1 second
        await sendRespose(CommandLinkCheck, 0, buLinkCheckDataPacket);
        const sendClcheckInterval = setInterval(() => {
          if (!slaveDiscovered && buLinkCheckCount < 20 && !serialWritingDone) {
            buLinkCheckCount++;
            // log("sending commandlink check");
            sendRespose(CommandLinkCheck, 0, buLinkCheckDataPacket);
          } else {
            // log("clearning Interval");
            if (buLinkCheckCount >= 20) {
              //also disconnect port if no response from device even after 10 attempts.
              disconnectPort();
              buLinkCheckCount = 0;
              serialWritingDone = true;
              //TODO-MADHU : This is where you need to ask user to disconnect and reconnect and try again.
              // log("Please disconnect and reconnect device");
            }
            clearInterval(sendClcheckInterval);
          }
        }, 300);
      }
      operationIndex = 0;

      while (!serialWritingDone && noSerialErrors) {
        operationIndex++;
        dataPacket = new Array(200);

        if (mode == "MASTER") {
          readResponse = await readWithTimeout_CU(dataPacket, packetLength);
        } else {
          readResponse = await readSerialDataHex(dataPacket, packetLength);
        }

        if (readResponse == "Wrong Port") {
          setSerialError(
            "❌ Error: You have selected Wrong Port Please unplug and plug and select correct USB Port ..!"
          );
          await disconnectPort();
          serialWritingDone = true;
          break;
        }

        packetLength = dataPacket.length;
        for (let k = 0; k < dataPacket.length; k++) {
          dataPacketInt[k] = parseInt(dataPacket[k], 16);
        }

        const hexData = Array.from(dataPacket)
          .map((byte) => byte.toString(16).padStart(2, "0").toUpperCase())
          .join(" ");
        // console.log("Rx :", hexData);
        customLog(`Rx : ${hexData}`);
        if (operationIndex > 10) {
          await disconnectPort();
          serialWritingDone = true;
          noSerialErrors = false;
          buLinkCheckCount = 0;
          slaveDiscovered = false;
        }
        if (readResponse && operationIndex < 11) {
          await processSerialDataHex(dataPacketInt, packetLength);
        } else {
          await disconnectPort();
          serialWritingDone = true;
          buLinkCheckCount = 0;
          noSerialErrors = false;
          slaveDiscovered = false;
        }
      }
    } catch (e) {
      setSerialError(
        "❌ Error: Please unplug and plug the device again, then try once more."
      );
      await disconnectPort();
    }
  }

  async function disconnectPort() {
    clearStatus();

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

  return { setSerialNumberToDevice, mcuid };
}
