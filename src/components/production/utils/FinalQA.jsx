import React, { useState } from "react";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import FQAIN from "../components/FQA-IN";
import FQAOPR1 from "../components/FQA-OPR-1";
import FQAOPR2 from "../components/FQA-OPR-2";
import FQAOUT from "../components/FQA-OUT";
import FQAREWORK from "../components/FQA-REWORK";

const FinalQA = ({ stepperOptions = [] }) => {
  const [activeStep, setActiveStep] = useState(0);

  const handleStepChange = (event, step) => {
    setActiveStep(step);
  };

  return (
    <div className="p-2 h-full  overflow-hidden">
      <div className="h-[10%] overflow-hidden">
        <Stepper activeStep={activeStep} alternativeLabel>
          {stepperOptions.STEPS.map((label, index) => (
            <Step key={index} onClick={() => handleStepChange(null, index)}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </div>
      <div className="w-full h-[90%]  overflow-hidden p-4">
        {stepperOptions.STEPS[activeStep] === "FQA-IN" && (
          <FQAIN stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "FQA-OPR-1" && (
          <FQAOPR1 stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "FQA-OPR-2" && (
          <FQAOPR2 stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "FQA-REWORK" && (
          <FQAREWORK stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "FQA-OUT" && (
          <FQAOUT stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
      </div>
    </div>
  );
};

export default FinalQA;
