// useFlcuPort.js
import { useEffect, useState, useRef, useCallback } from "react";
import flcuInterface from "./flcuInterface";
import { getFlcuVersion } from "../utils/url";
import axios from "axios";

const useFlcuPort = () => {
  const [pcbNo, setPcbNo] = useState("");
  const [flcuNumber, setFlcuNumber] = useState("");
  const [unitFlcuNo, setUnitFlcuNo] = useState("");
  const [osdData, setOsdData] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unitStatus, setUnitStatus] = useState("");
  const [unitVersion, setUnitVersion] = useState("");
  const [flcuUnitVersion, setFlcuUnitVersion] = useState({});

  // ✅ VERY IMPORTANT — cancel controller
  const cancelRef = useRef(false);

  // ✅ Memoize main processor (prevents recreation every render)
  const processFLCUData = useCallback(
    flcuInterface(
      pcbNo,
      setFlcuNumber,
      setOsdData,
      setUnitFlcuNo,
      setLoading,
      setError,
      setUnitStatus,
      setUnitVersion,
      flcuUnitVersion,
      cancelRef // ✅ pass cancelRef
    ),
    [pcbNo, flcuUnitVersion]
  );

  // ✅ Fetch FLCU version only once
  useEffect(() => {
    const fetchFlcuVersion = async () => {
      try {
        const res = await axios.get(getFlcuVersion);
        setFlcuUnitVersion(res.data);
      } catch (e) {
        console.log("Error while fetching flcu version");
      }
    };
    fetchFlcuVersion();
  }, []);

  // ✅ Stop loading when error occurs
  useEffect(() => {
    if (!error) return;
    setLoading(false);
  }, [error]);

  // ✅ Main execution trigger
  useEffect(() => {
    if (!pcbNo) return;

    cancelRef.current = false; // reset cancel state

    setLoading(true);
    setError("");
    setUnitStatus("");

    processFLCUData();

    // optional cleanup if component unmounts mid-process
    return () => {
      cancelRef.current = true;
    };
  }, [pcbNo, processFLCUData]);

  // ✅ FULL RESET
  const resetDiagnostics = () => {
    cancelRef.current = true; // stop any running async loop

    setPcbNo("");
    setFlcuNumber("");
    setUnitFlcuNo("");
    setOsdData("");
    setLoading(false);
    setError("");
    setUnitStatus("");
    setUnitVersion("");
  };

  // ✅ PARTIAL RESET
  const resetSepficDiagnostics = () => {
    cancelRef.current = true;

    setFlcuNumber("");
    setUnitFlcuNo("");
    setOsdData("");
    setLoading(false);
    setError("");
    setUnitStatus("");
    setUnitVersion("");
  };

  return {
    setPcbNo,
    flcuNumber,
    osdData,
    unitFlcuNo,
    loading,
    error,
    unitStatus,
    resetDiagnostics,
    resetSepficDiagnostics,
    unitVersion,
  };
};

export default useFlcuPort;
