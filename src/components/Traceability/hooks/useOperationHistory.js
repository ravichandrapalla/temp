import { useState, useCallback } from "react";
import * as svc from "../api/traceabilityService";
import { useSelector } from "react-redux";
import extractShowMessage from "../utils/errorUtils";

export default function useOperationHistory() {
  const [loading, setLoading] = useState(false);
  const [tableHeader, setTableHeader] = useState("");
  const [table, setTable] = useState(null); // raw Data
  const [meta, setMeta] = useState(null);
  const [mcidTable, setMcidTable] = useState({});
  const stateId = useSelector((state) => state?.login?.login?.stateId);

  const modelId = useSelector((state) => state?.login?.login?.modelId);

  const load = useCallback(async (payload) => {
    console.log("pcb payload -->", payload);
    payload.modelId = modelId;

    setLoading(true);
    try {
      // const payload = { serialNumber, processType, SbuID: 1, Model: "M3" };
      const data = await svc.getOperationLogsByPcb({ ...payload, stateId });

      setMeta({ raw: data });
      setTable(data.data || null);
      setMcidTable(data.mcidDetails || null);
      setTableHeader(`${payload.key}-${payload.uniqueItemId}`);

      console.log("data ois -->", data?.mcidDetails);
      setLoading(false);
      return data;
    } catch (error) {
      console.log("inne error ->", error);
      setTable(null);
      setMeta(null);
      setMcidTable({});

      const showMessage = extractShowMessage(error);
      throw showMessage || error;

      // const { msgHeader, msg, msgType } = err.ShowMessage;
      // if (msg) {
      //   modal.show({
      //     header: msgHeader,
      //     msg: msg,
      //     status: "error",
      //     footer: null,
      //   });
      // }
      // setLoading(false);
      // setError(err);
      // throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    load,
    loading,
    table,
    meta,
    setTable,
    tableHeader,
    mcidTable,
  };
}
