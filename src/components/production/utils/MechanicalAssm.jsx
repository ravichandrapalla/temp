import "./MechanicalAssm.css";
import React, { useState } from "react";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import MAIN from "../components/MA-IN";
import MAOPR1 from "../components/MA-OPR-1";
import MACE from "../components/MA-CE";
import MAOPR2 from "../components/MA-OPR-2";
import MAOUT from "../components/MA-OUT";
import MAOPR3 from "../components/MA-OPR-3";
import MAOPR4 from "../components/MA-OPR-4";
import MAOPR5 from "../components/MA-OPR-5";
import MAREWORK from "../components/MA-REWORK.jsx";
import { useSelector } from "react-redux";
import SMAOPR1 from "../components/S-MA-OPR-1.jsx";
import SMAOPR2 from "../components/S-MA-OPR-2.jsx";
import SMAOPR3 from "../components/S-MA-OPR-3.jsx";
import SWSCE from "../components/S-WS-CE.jsx";
import SENSORREWORK from "../components/S-MA-REWORK.jsx";
import VMAOPR2 from "../components/V-MA-OPR-2.jsx";

const MechanicalAssm = ({ stepperOptions = [] }) => {
  const [activeStep, setActiveStep] = useState(0);
  const {
    productionSubType: { UnitName: ProductionSubUnitName },
  } = useSelector((state) => state.productionDetails.productionDetails);

  const handleStepChange = (event, step) => {
    setActiveStep(step);
  };

  const sensorCE = ["DET", "CS", "FS", "LS"].some((str) =>
    ProductionSubUnitName.includes(str)
  );

  const sensorOPR1 = ["LS", "CS", "FS"].some((str) =>
    ProductionSubUnitName.includes(str)
  );

  const sensorOPR2 = ["CS", "LS", "FS"].some((str) =>
    ProductionSubUnitName.includes(str)
  );

  const vvpatOPR2 = ["PM", "UNIT-VVPAT"].some((str) =>
    ProductionSubUnitName.includes(str)
  );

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

      {stepperOptions.STEPS[activeStep] === "MA-IN" && (
        <MAIN stepperOptions={stepperOptions} activeStep={activeStep} />
      )}

      {stepperOptions.STEPS[activeStep] === "MA-CE" &&
        (sensorCE ? (
          <SWSCE stepperOptions={stepperOptions} activeStep={activeStep} />
        ) : (
          <MACE stepperOptions={stepperOptions} activeStep={activeStep} />
        ))}

      {stepperOptions.STEPS[activeStep] === "MA-OPR-1" &&
        (sensorOPR1 ? (
          <SMAOPR1 stepperOptions={stepperOptions} activeStep={activeStep} />
        ) : (
          <MAOPR1 stepperOptions={stepperOptions} activeStep={activeStep} />
        ))}

      {stepperOptions.STEPS[activeStep] === "MA-OPR-2" &&
        (!vvpatOPR2 && !sensorOPR2 ? (
          <MAOPR2 stepperOptions={stepperOptions} activeStep={activeStep} />
        ) : sensorOPR2 ? (
          <SMAOPR2 stepperOptions={stepperOptions} activeStep={activeStep} />
        ) : (
          <VMAOPR2 stepperOptions={stepperOptions} activeStep={activeStep} />
        ))}

      {stepperOptions.STEPS[activeStep] === "MA-OPR-3" &&
        (sensorOPR2 ? (
          <SMAOPR3 stepperOptions={stepperOptions} activeStep={activeStep} />
        ) : (
          <MAOPR3 stepperOptions={stepperOptions} activeStep={activeStep} />
        ))}

      {stepperOptions.STEPS[activeStep] === "MA-OPR-4" && (
        <MAOPR4 stepperOptions={stepperOptions} activeStep={activeStep} />
      )}

      {stepperOptions.STEPS[activeStep] === "MA-OPR-5" && (
        <MAOPR5 stepperOptions={stepperOptions} activeStep={activeStep} />
      )}

      {stepperOptions.STEPS[activeStep] === "MA-REWORK" &&
        (sensorCE ? (
          <SENSORREWORK
            stepperOptions={stepperOptions}
            activeStep={activeStep}
          />
        ) : (
          <MAREWORK stepperOptions={stepperOptions} activeStep={activeStep} />
        ))}

      {stepperOptions.STEPS[activeStep] === "MA-OUT" && (
        <MAOUT stepperOptions={stepperOptions} activeStep={activeStep} />
      )}
    </div>
  );
};

export default MechanicalAssm;
