import "./LaserMark.css";
import React, { useEffect, useRef, useState } from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import {
  Card,
  Dialog,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  styled,
} from "@mui/material";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import CustomLayout from "../components/GridComponent";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useSelector } from "react-redux";
import { getMenuOptions } from "../../../globals";
import axios from "axios";
import { insert_lm } from "../../../utils/url";

import clsx from "clsx";
import LMIN from "../components/LM-IN.JSX";
import LMOPRONE from "../components/LM-OPR-1";
import LMOUT from "../components/LM-OUT";

function LaserMark({ stepperOptions = [] }) {
  const [activeStep, setActiveStep] = useState(0);
  const staffNo = useSelector((state) => state?.login?.StaffNo);
  const lastScannedRef = useRef(null);
  const [submitEnabled, setSubmitEnabled] = useState(false);
  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );
  const processId = useSelector((state) => state.productionDetails?.processId);
  // const activeProcessCode = useSelector(
  //   (state) => state.productionDetails?.activeProcessCode
  // );
  // const { productionSubType } = productionDetails;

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

  return (
    <div
      style={{ padding: "20px" }}
      className="h-full w-full flex flex-col items-center justify-start space-x-4 space-y-2"
    >
      <div className="w-[100%] ">
        <Stepper activeStep={activeStep} alternativeLabel>
          {stepperOptions.STEPS?.map((label, index) => (
            <Step key={index} onClick={() => handleStepChange(null, index)}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </div>
      {stepperOptions.STEPS[activeStep] === "LM-IN" && (
        <LMIN stepperOptions={stepperOptions} activeStep={activeStep} />
      )}
      {stepperOptions.STEPS[activeStep] === "LM-OPR-1" && (
        <LMOPRONE stepperOptions={stepperOptions} activeStep={activeStep} />
      )}
      {stepperOptions.STEPS[activeStep] === "LM-OUT" && (
        <LMOUT stepperOptions={stepperOptions} activeStep={activeStep} />
      )}
    </div>
  );
}
export default LaserMark;
