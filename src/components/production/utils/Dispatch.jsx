import React, { useState } from "react";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import DISPOPR1 from "../components/DISP-OPR-1";
import { useSelector } from "react-redux";
import VDISPOPR1 from "../components/V-DISP-OPR-1";

const Dispatch = ({ stepperOptions = [] }) => {
  const {
    productionSubType: { UnitName: ProductionSubUnitName },
  } = useSelector((state) => state?.productionDetails?.productionDetails);
  const [activeStep, setActiveStep] = useState(0);

  const handleStepChange = (event, step) => {
    setActiveStep(step);
  };

  const vvpatScreen = ProductionSubUnitName == "UNIT-VVPAT";

  return (
    <div
      style={{ padding: "20px" }}
      className="h-full w-full flex flex-col items-center space-x-4 space-y-6"
    >
      <div className="w-[100%]">
        <Stepper activeStep={activeStep} alternativeLabel>
          {stepperOptions.STEPS.map((label, index) => (
            <Step key={index} onClick={() => handleStepChange(null, index)}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </div>
      {vvpatScreen
        ? stepperOptions.STEPS[activeStep] === "DISP-OPR-1" && (
            <VDISPOPR1
              stepperOptions={stepperOptions}
              activeStep={activeStep}
            />
          )
        : stepperOptions.STEPS[activeStep] === "DISP-OPR-1" && (
            <DISPOPR1 stepperOptions={stepperOptions} activeStep={activeStep} />
          )}
    </div>
  );
};

export default Dispatch;
