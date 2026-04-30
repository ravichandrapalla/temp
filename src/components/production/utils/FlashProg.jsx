import React, { useState } from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import { FormHelperText, styled, TextareaAutosize } from "@mui/material";
import FPIN from "../components/FP-IN.JSX";
import FPOPRONE from "../components/FP-OPR-1";
import FPOUT from "../components/FP-OUT";
import { useSelector } from "react-redux";

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateAreas: `
    "topLeft topCenter topRight lastTop"
    "bottomLeft bottomCenter bottomRight lastTop"
  `,
  gridTemplateColumns: "1fr 1fr 1fr 1fr",
  gridTemplateRows: "1fr 1fr",
  gap: "20px",
  columnGap: "50px",
});
function FlashProg({ stepperOptions = [] }) {
  const [activeStep, setActiveStep] = useState(0);
  const userRoles = useSelector((state) => state?.login?.user?.Roles);
  const [inputs, setInputs] = useState({
    smfigRefNo: "",
    quantity: "",
    facilityName: "FP-IN",
    type: "PCB-CU-LOGIC",
    operatorId: "Kavitha(123456)",
    inwardReason: "N/A",
    inwardRemarks: "",
    outwardRemarks: "",
    Operation: "NA",
  });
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
  const handleStepChange = (event, step) => {
    setActiveStep(step);
  };
  const handleInputChange = (event, field) => {
    const { value } = event.target;
    const parsedValue = parseInt(value, 10);

    if (isNaN(parsedValue)) {
      setInputs((prevInputs) => ({
        ...prevInputs,
        [field]: 0, // Reset to 0
      }));
      return;
    }

    if (field === "quantity" && parsedValue < 0) {
      setInputs((prevInputs) => ({
        ...prevInputs,
        [field]: prevInputs[field], // Keep previous value
      }));
      return;
    }
    setInputs({
      ...inputs,
      [field]: value,
    });
  };
  const handleSubmit = (event) => {
    event.preventDefault();
    if (!inputs.smfigRefNo || !inputs.quantity) {
      alert("Please enter both SMFIG Ref No and Quantity.");
      return;
    }
    console.log("Form Data:", inputs); // Or send to an API, etc.
    // After submitting, you might want to move to the final step or show a success message.
  };

  // console.log("valid ===>", !!isAdminOrIncharge);
  return (
    <div
      style={{ padding: "1rem" }}
      className="h-full flex flex-col items-center space-x-4"
    >
      <div className="w-[80%]">
        <Stepper activeStep={activeStep} alternativeLabel>
          {filteredSteps.map((label, index) => (
            <Step key={index} onClick={() => handleStepChange(null, index)}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </div>

      {stepperOptions.STEPS[activeStep] === "FP-IN" && (
        <FPIN stepperOptions={stepperOptions} activeStep={activeStep} />
      )}
      {stepperOptions.STEPS[activeStep] === "FP-OPR-1" && (
        <FPOPRONE stepperOptions={stepperOptions} activeStep={activeStep} />
      )}

      {stepperOptions.STEPS[activeStep] === "FP-OUT" && (
        <FPOUT stepperOptions={stepperOptions} activeStep={activeStep} />
      )}
    </div>
  );
}
export default FlashProg;
