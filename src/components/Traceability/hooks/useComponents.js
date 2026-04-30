import { useState, useCallback } from "react";
import * as svc from "../api/traceabilityService";
import { useSelector } from "react-redux";
import GetButtons from "../../common/ModalButtons";

export default function useComponents() {
  const [loading, setLoading] = useState(false);
  const [tableHeader, setTableHeader] = useState("");

  const [data, setData] = useState(null); // Data arrays
  const stateId = useSelector((state) => state?.login?.login?.stateId);

  const load = useCallback(async (node) => {
    setLoading(true);
    console.log("payload data is -->", node);

    //  { pcbNo, modelId, sbuId, prodYear, prodId, pcbOrUnitType }
    try {
      //   {
      //     "type": "Components",
      //     "osd": "TG:CTNAD09000 BG:CTNAE09000 PY:2025",
      //     "leftChild": "CTNAD09000",
      //     "sbuId": 1,
      //     "uniqueItemId": "CTNAB09000",
      //     "unitName": "PCB-CU-LOGIC",
      //     "modelId": 1,
      //     "processId": 9,
      //     "rightChild": "CTNAE09000",
      //     "prodYear": 2025,
      //     "prodId": 4,
      //     "sbuName": "EM",
      //     "key": "UADM"
      // }

      const {
        uniqueItemId: pcbNo,
        modelId,
        sbuId,
        prodYear,
        prodId,
        key: pcbOrUnitType,
      } = node;
      const payload = {
        pcbNo,
        modelId,
        sbuId,
        prodYear,
        prodId,
        pcbOrUnitType,
        stateId,
      };
      const res = await svc.getComponentDetailsByPcbOrUnitTypeFn(payload);
      setData(res.data);

      setTableHeader(`${payload.pcbOrUnitType}-${payload.pcbNo}`);
      setLoading(false);
      return res;
    } catch (error) {
      console.log("error issue ", error);
      setLoading(false);
      setData(null);
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: null,
      });
    }
  }, []);

  return {
    load,
    loading,
    data,
    setData,
    tableHeader,
  };
}
