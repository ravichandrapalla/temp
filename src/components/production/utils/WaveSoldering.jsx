import "./WaveSoldering.css";
import React, { useState } from "react";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import WSIN from "../components/WS-IN";
import WSOPR1 from "../components/WS-OPR-1";
import WSOUT from "../components/WS-OUT";
import WSOPR2 from "../components/WS-OPR-2";
import WSCE from "../components/WS-CE";
import { useSelector } from "react-redux";
import SWSOPR1 from "../components/S-WS-OPR-1";
import SWSOPR2 from "../components/S-WS-OPR-2";
import SWSCE from "../components/S-WS-CE";
import clsx from "clsx";
import { useMediaQuery } from "@mui/material";
import VLEDCE from "../components/V-LED-CE";
import VWSOPR1 from "../components/V-WS-OPR-1";

const WaveSoldering = ({ stepperOptions = [] }) => {
  // const loginData = useSelector((state) => state.login);
  const isHd = useMediaQuery("(max-width:1337px)");
  const [activeStep, setActiveStep] = useState(0);
  // const staffNo = useSelector((state) => state?.login?.StaffNo);
  //   const lastScannedRef = useRef(null);
  //   const [submitEnabled, setSubmitEnabled] = useState(false);
  // const productionDetails = useSelector(
  //   (state) => state.productionDetails.productionDetails
  // );
  // const processId = useSelector((state) => state.productionDetails?.processId);
  // const activeProcessCode = useSelector(
  //   (state) => state.productionDetails?.activeProcessCode
  // );
  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
  } = useSelector((state) => state.productionDetails.productionDetails);

  const handleStepChange = (event, step) => {
    setActiveStep(step);
    // reset({
    //   opertatorType: stepperOptions.STEPS[step],
    //   operatorId: staffNo,
    //   pcbType: productionSubType.UnitName,
    // });
  };

  // const getPayload = (data) => {
  //   const { pcbNo, operatorId } = data;
  //   const type = stepperOptions.STEPS[activeStep];
  //   switch (type) {
  //     case "LM-IN": {
  //       return {
  //         UniqueItemId: pcbNo,
  //         processId: processId, //backend
  //         prodId: productionDetails.activeProcessDetails, //backend
  //         inwardInchId: Number(operatorId),
  //         inwardStatus: getValues().operationStatus, //backend
  //         inwardRemarks: getValues().remarks,
  //         processCode: activeProcessCode,
  //         curProcessName: stepperOptions.STEPS[activeStep],
  //       };
  //     }
  //     case "LM-OPR-1": {
  //       return {
  //         uniqueItemId: pcbNo,
  //         prodId: productionDetails.activeProcessDetails,
  //         operationId: 2,
  //         operatorId: Number(operatorId),
  //         operationStatus: getValues().operationStatus,
  //         osd: getValues().remarks,
  //         processCode: "LM",
  //         oprnName: "LM-OPR-1:LASER MARKING",
  //         curProcessName: "LM-OPR-1:LASER MARKING",
  //       };
  //     }
  //     case "LM-OUT": {
  //       return {};
  //     }
  //     default:
  //       return null;
  //   }
  // };

  // console.log("productionType", productionType, productionSubType);

  const vvpatCE = ["DLED", "PLED"].some((str) =>
    ProductionSubUnitName.includes(str)
  );

  const sensorCE = ["DET", "CS", "FS", "LS"].some((str) =>
    ProductionSubUnitName.includes(str)
  );

  const sensorOPR1 = ["DET", "LS", "CS", "FS"].some((str) =>
    ProductionSubUnitName.includes(str)
  );

  const vvpatOPR1 = ["DLED", "PLED"].some((str) =>
    ProductionSubUnitName.includes(str)
  );

  const sensorOPR2 = ["LS", "CS"].some((str) =>
    ProductionSubUnitName.includes(str)
  );

  return (
    <div className="p-2 h-full  overflow-hidden">
      <div className="h-[10%] overflow-hidden">
        <Stepper activeStep={activeStep} alternativeLabel>
          {stepperOptions.STEPS.map((label, index) => (
            <Step key={index} onClick={() => handleStepChange(null, index)}>
              <StepLabel sx={{ fontSize: "2rem" }}>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </div>
      <div
        className={clsx(
          "w-full h-[90%] p-4",
          stepperOptions.STEPS[activeStep] === "SMT-CE" && "pt-2",
          isHd ? "overflow-auto" : "overflow-hidden"
        )}
      >
        {stepperOptions.STEPS[activeStep] === "WS-IN" && (
          <WSIN stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "WS-CE" &&
          (!vvpatCE && !sensorCE ? (
            <WSCE stepperOptions={stepperOptions} activeStep={activeStep} />
          ) : sensorCE ? (
            <SWSCE stepperOptions={stepperOptions} activeStep={activeStep} />
          ) : (
            <VLEDCE stepperOptions={stepperOptions} activeStep={activeStep} />
          ))}
        {stepperOptions.STEPS[activeStep] === "WS-OPR-1" &&
          (!vvpatOPR1 && !sensorOPR1 ? (
            <WSOPR1 stepperOptions={stepperOptions} activeStep={activeStep} />
          ) : sensorOPR1 ? (
            <SWSOPR1 stepperOptions={stepperOptions} activeStep={activeStep} />
          ) : (
            <VWSOPR1 stepperOptions={stepperOptions} activeStep={activeStep} />
          ))}

        {stepperOptions.STEPS[activeStep] === "WS-OPR-2" &&
          (sensorOPR2 ? (
            <SWSOPR2 stepperOptions={stepperOptions} activeStep={activeStep} />
          ) : (
            <WSOPR2 stepperOptions={stepperOptions} activeStep={activeStep} />
          ))}
        {stepperOptions.STEPS[activeStep] === "WS-OUT" && (
          <WSOUT stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
      </div>
    </div>
  );
};

export default WaveSoldering;
