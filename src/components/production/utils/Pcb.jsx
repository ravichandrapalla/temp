import "./Pcb.css";
import React, { useState } from "react";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import PCBTSIN from "../components/PCBTS-IN";
import PCBTSOPR1 from "../components/PCBTS-OPR-1";
import PCBTSOPR2 from "../components/PCBTS-OPR-2";
import PCBTSOPR3 from "../components/PCBTS-OPR-3";
import PCBTSREWORK from "../components/PCBTS-REWORK";
import PCBTSOUT from "../components/PCBTS-OUT";
import { useSelector } from "react-redux";
import VPCBTSOPR2 from "../components/V-PCBTS-OPR-2";
import VPCBTSOPR3 from "../components/V-PCBTS-OPR-3";

const Pcb = ({ stepperOptions = [] }) => {
  const [activeStep, setActiveStep] = useState(0);

  const {
    productionSubType: { UnitName: ProductionSubUnitName },
  } = useSelector((state) => state.productionDetails.productionDetails);

  const handleStepChange = (event, step) => {
    setActiveStep(step);
  };

  const handleAutoStepChange = (index) => {
    setActiveStep(index);
  };
  const OPR2 = () => {
    if (
      stepperOptions.STEPS[activeStep] === "PCBTS-OPR-2" &&
      ProductionSubUnitName.includes("VVPAT")
    ) {
      return (
        <VPCBTSOPR2 stepperOptions={stepperOptions} activeStep={activeStep} />
      );
    } else if (
      stepperOptions.STEPS[activeStep] === "PCBTS-OPR-2" &&
      !ProductionSubUnitName.includes("VVPAT")
    ) {
      return (
        <PCBTSOPR2 stepperOptions={stepperOptions} activeStep={activeStep} />
      );
    }
  };
  const OPR3 = () => {
    if (
      stepperOptions.STEPS[activeStep] === "PCBTS-OPR-3" &&
      ProductionSubUnitName.includes("VVPAT")
    ) {
      return (
        <VPCBTSOPR3 stepperOptions={stepperOptions} activeStep={activeStep} />
      );
    } else if (
      stepperOptions.STEPS[activeStep] === "PCBTS-OPR-3" &&
      !ProductionSubUnitName.includes("VVPAT")
    ) {
      return (
        <PCBTSOPR3 stepperOptions={stepperOptions} activeStep={activeStep} />
      );
    }
  };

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
      <div className="w-full h-[90%]  overflow-hidden p-4">
        {stepperOptions.STEPS[activeStep] === "PCBTS-IN" && (
          <PCBTSIN stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "PCBTS-OPR-1" && (
          <PCBTSOPR1 stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {/* {stepperOptions.STEPS[activeStep] === "PCBTS-OPR-2" &&
        ProductionSubUnitName.includes("VVPAT") ? (
          <PCBTSOPR2 stepperOptions={stepperOptions} activeStep={activeStep} />
        ) : (
          <VPCBTSOPR2 stepperOptions={stepperOptions} activeStep={activeStep} />
        )} */}
        <OPR2 />
        <OPR3 />
        {/* {stepperOptions.STEPS[activeStep] === "PCBTS-OPR-3" &&
        ProductionSubUnitName.includes("VVPAT") ? (
          <PCBTSOPR3 stepperOptions={stepperOptions} activeStep={activeStep} />
        ) : (
          <VPCBTSOPR3 stepperOptions={stepperOptions} activeStep={activeStep} />
        )} */}
        {stepperOptions.STEPS[activeStep] === "PCBTS-REWORK" && (
          <PCBTSREWORK
            stepperOptions={stepperOptions}
            activeStep={activeStep}
            handleAutoStepChange={handleAutoStepChange}
          />
        )}
        {stepperOptions.STEPS[activeStep] === "PCBTS-OUT" && (
          <PCBTSOUT stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
      </div>
    </div>
  );
};

export default Pcb;
