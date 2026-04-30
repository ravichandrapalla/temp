import { useEffect, useRef, useState } from "react";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";

import SMTIN from "../components/SMT-IN";
import SMTCE from "../components/SMT-CE";
import SMTOPRONE from "../components/SMT-OPR-1";
import SMTOPRTWO from "../components/SMT-OPR-2.JSX";
import SMTOUT from "../components/SMT-OUT";
import SMTREWORK from "../components/SMT-REWORK";
import { useSelector } from "react-redux";
import clsx from "clsx";
import { useMediaQuery } from "@mui/material";
import VLEDCE from "../components/V-LED-CE";
import VSMTOPR1 from "../components/V-SMT-OPR-1";

const initialFormData = {
  singleBoardCheckBox: false,
  pcbNo: "",
  qty: 1,
  facilityName: "SMT-IN",
  type: "PCB-CU-LOGIC",
  inchargeId: "Kavitha M (212416)",
  inwardReason: "NA",
  remarks: "NA",
};

const SurfaceMounting = ({ stepperOptions = [] }) => {
  const [activeStep, setActiveStep] = useState(0);
  // const steps = ["SMT-IN", "SMT-CE", "SMT-OPR-1", "SMT-OPR-2", "SMT-OUT"];
  const [inputData, setInputData] = useState(initialFormData);
  const lastScannedRef = useRef();
  const userRoles = useSelector((state) => state?.login?.user?.Roles);

  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
  } = useSelector((state) => state.productionDetails.productionDetails);
  const isHd = useMediaQuery("(max-width:1337px)");

  const handleStepChange = (event, step) => {
    setActiveStep(step);
  };
  const isAdminOrIncharge = userRoles.find(
    (role) => role.includes("Admin") || role.includes("Incharge")
  );

  const filteredSteps = stepperOptions.STEPS.filter((step) => {
    if (!isAdminOrIncharge && step.includes("OPR")) {
      return true;
    } else if (!isAdminOrIncharge) {
      return false;
    } else if (isAdminOrIncharge) {
      return true;
    }
  });
  const handleFormChange = (e) => {
    const { name, type, checked, value } = e.target;

    if (type === "checkbox") {
      setInputData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setInputData((prev) => ({ ...prev, [name]: value }));
    }
  };
  useEffect(() => {
    console.log(inputData);
  }, [inputData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    lastScannedRef.current = inputData.pcbNo;
    setInputData(initialFormData);
  };

  const vvpatCE = ["DLED", "PLED"].some((str) =>
    ProductionSubUnitName.includes(str)
  );

  const vvpatOPR1 = ["DLED", "PLED"].some((str) =>
    ProductionSubUnitName.includes(str)
  );

  return (
    <div className="p-2 h-full  overflow-hidden">
      <div className="h-[10%] overflow-hidden">
        <Stepper activeStep={activeStep} alternativeLabel>
          {stepperOptions.STEPS?.map((label, index) => (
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
        {stepperOptions.STEPS[activeStep] === "SMT-IN" && (
          <SMTIN stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "SMT-CE" &&
          (!vvpatCE ? (
            <SMTCE stepperOptions={stepperOptions} activeStep={activeStep} />
          ) : (
            <VLEDCE stepperOptions={stepperOptions} activeStep={activeStep} />
          ))}

        {stepperOptions.STEPS[activeStep] === "SMT-OPR-1" &&
          (vvpatOPR1 ? (
            <VSMTOPR1 stepperOptions={stepperOptions} activeStep={activeStep} />
          ) : (
            <SMTOPRONE
              stepperOptions={stepperOptions}
              activeStep={activeStep}
            />
          ))}

        {stepperOptions.STEPS[activeStep] === "SMT-OPR-2" && (
          <SMTOPRTWO stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "SMT-REWORK" && (
          <SMTREWORK stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
        {stepperOptions.STEPS[activeStep] === "SMT-OUT" && (
          <SMTOUT stepperOptions={stepperOptions} activeStep={activeStep} />
        )}
      </div>
    </div>
  );
};
export default SurfaceMounting;
