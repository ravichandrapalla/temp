import React, { useEffect, useState } from "react";
import { serialPortInterface } from "./serialPortInterface";
import { useSelector } from "react-redux";
import { getFlcuVersion } from "../utils/url";
import axios from "axios";

const useSerialPort = () => {
  const [selectedPcbNo, setSelectedPcbNo] = useState("");
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [mcid, setMcid] = useState("");
  const [unitVersion, setUnitVersion] = useState();
  const [serialError, setSerialError] = useState("");
  const [isSerialCompleted, setIsSerialCompleted] = useState(false);
  const [setSerialDetails, setSetSerialDetails] = useState({});
  const {
    productionType: { UnitName: ProductionUnitName },
  } = useSelector((state) => state?.productionDetails?.productionDetails);

  const stateCode = useSelector((state) => state?.login?.login?.stateCode);

  const setMyMcid = (value) => {
    setMcid(value);
    setIsSerialCompleted(true);
  };

  const setMyUnitVersion = (value) => {
    setUnitVersion(value);
  };

  const clearMcid = () => {
    setMcid("");
    setLoadingStatus(false);
    setIsSerialCompleted(false);
  };

  const clearStatus = () => {
    setLoadingStatus(false);
  };

  useEffect(() => {
    const fetchSetSerialDetails = async () => {
      try {
        const res = await axios.get(getFlcuVersion);
        setSetSerialDetails(res.data);
      } catch (e) {
        console.log("Error while fetching SetSerial Details");
      }
    };
    fetchSetSerialDetails();
  }, []);

  const { setSerialNumberToDevice } = serialPortInterface(
    setMyMcid,
    ProductionUnitName?.split("-")?.[1],
    stateCode,
    clearStatus,
    setSerialError,
    setSerialDetails,
    setMyUnitVersion
  );

  useEffect(() => {
    if (!selectedPcbNo) return;
    setLoadingStatus(true);
    setSerialNumberToDevice(selectedPcbNo);
  }, [selectedPcbNo]);

  return {
    setSelectedPcbNo,
    mcid,
    loadingStatus,
    clearMcid,
    serialError,
    isSerialCompleted,
    unitVersion,
  };
};

export default useSerialPort;
