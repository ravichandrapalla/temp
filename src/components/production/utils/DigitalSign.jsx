import React, { useState } from "react";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import DSCIN from "../components/DSC-IN";
import DSCOUT from "../components/DSC-OUT";

const DigitalSign = ({ stepperOptions = [] }) => {
  const [activeStep, setActiveStep] = useState(0);

  const handleStepChange = (event, step) => {
    setActiveStep(step);
  };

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
      {stepperOptions.STEPS[activeStep] === "DSC-IN" && (
        <DSCIN stepperOptions={stepperOptions} activeStep={activeStep} />
      )}
      {stepperOptions.STEPS[activeStep] === "DSC-OUT" && (
        <DSCOUT stepperOptions={stepperOptions} activeStep={activeStep} />
      )}
    </div>
  );
};

export default DigitalSign;
