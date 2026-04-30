import React, { useState } from "react";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import { useSelector } from "react-redux";
import FTIN from "../components/FT-IN";
import FTOUT from "../components/FT-OUT";
import FTOPR1 from "../components/FT-OPR-1";
import FTOPR2 from "../components/FT-OPR-2";
import FTOPR3 from "../components/FT-OPR-3";
import FTREWORK from "../components/FT-REWORK";

const FinalTesting = ({ stepperOptions = [] }) => {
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
        {stepperOptions.STEPS[activeStep] === "FT-IN" && (
          <FTIN stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "FT-OPR-1" && (
          <FTOPR1 stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "FT-OPR-2" && (
          <FTOPR2 stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "FT-OPR-3" && (
          <FTOPR3 stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "FT-REWORK" && (
          <FTREWORK stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "FT-OUT" && (
          <FTOUT stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
      </div>
    </div>
  );
};

export default FinalTesting;
