import { useState, useCallback } from "react";
import * as svc from "../api/traceabilityService";
import { useSelector } from "react-redux";
import GetButtons from "../../common/ModalButtons";
import extractShowMessage from "../utils/errorUtils";

export default function useTraceabilitySearch({ label }) {
  const [loading, setLoading] = useState(false);
  const [nodes, setNodes] = useState({}); // array of { Name, Value }
  const [meta, setMeta] = useState(null);

  const model = useSelector((state) => state?.login?.login?.modelName?.ModelId);
  const sbuId = useSelector((state) => state?.login?.login?.sbuId);
  const prodYear = useSelector((state) => state?.login?.login?.prodYear);
  const clearData = () => {
    setNodes([]);
    setMeta(null);
  };

  const search = useCallback(
    async (serialNumber, opts = {}) => {
      setLoading(true);
      try {
        const payload = {
          pcbNo: serialNumber,
          sbuId: sbuId,
          modelId: model,
          prodYear: prodYear,
          label: label,
        };
        console.log("usetracability search problem --> ", label);
        const data = await svc.getDetailsBySerialNumber(payload);

        setMeta({ raw: data });
        // Expect data.Data to be array of objects or simple rows
        console.log("data -->", data.data);
        //if (Array.isArray(data.data)) setNodes(data.data);
        //else setNodes([]);
        setNodes(data.data);

        console.log("ddta is -->", data.data);
        setLoading(false);
        return data;
      } catch (error) {
        const showMessage = extractShowMessage(error);
        throw showMessage || error;
      } finally {
        setLoading(false);
      }
    },
    [label]
  );

  return {
    search,
    loading,
    nodes,
    meta,
    setNodes,
    clearData,
  };
}
