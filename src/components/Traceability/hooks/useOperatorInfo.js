import { useState, useCallback } from "react";
import * as svc from "../api/traceabilityService";

export default function useOperatorInfo() {
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState(null);

  const load = useCallback(async ({ staffNo, modelId, sbuId }) => {
    setLoading(true);
    try {
      const payload = { staffNo, modelId, sbuId };
      const res = await svc.getOperatorInfo(payload);
      setInfo(res.Data);
      setLoading(false);
      return res;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  }, []);

  return { load, loading, info };
}
