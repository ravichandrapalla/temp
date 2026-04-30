import "./Inspection.css";
import React, { useState } from "react";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import INSPIN from "../components/INSP-IN";
import INSPOPR1 from "../components/INSP-OPR-1";
import INSPOPR2 from "../components/INSP-OPR-2";
import INSPREWORK from "../components/INSP-REWORK";
import INSPOUT from "../components/INSP-OUT";

const Inspection = ({ stepperOptions = [] }) => {
  const [activeStep, setActiveStep] = useState(0);

  const handleStepChange = (event, step) => {
    setActiveStep(step);
  };

  return (
    <div className="p-2 h-full overflow-hidden">
      <div className="h-[10%] overflow-hidden">
        <Stepper activeStep={activeStep} alternativeLabel>
          {stepperOptions.STEPS.map((label, index) => (
            <Step key={index} onClick={() => handleStepChange(null, index)}>
              <StepLabel sx={{ fontSize: "2rem" }}>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </div>
      <div className="w-full h-[90%]  overflow-hidden p-4">
        {stepperOptions.STEPS[activeStep] === "INSP-IN" && (
          <INSPIN stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "INSP-OPR-1" && (
          <INSPOPR1 stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "INSP-OPR-2" && (
          <INSPOPR2 stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "INSP-REWORK" && (
          <INSPREWORK stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "INSP-OUT" && (
          <INSPOUT stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
      </div>
    </div>
  );
};

export default Inspection;
