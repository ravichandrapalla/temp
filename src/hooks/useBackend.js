import axios from "axios";
import React from "react";
import { useEffect } from "react";
import { useState } from "react";
import { isBackendWorkingApi } from "../utils/url";

const useBackend = () => {
  const [isBackendWorking, setIsBackendWorking] = useState(false);

  useEffect(() => {
    async function callApi() {
      try {
        const resp = await axios.get(isBackendWorkingApi);
        if (resp.status === 200) {
          setIsBackendWorking(true);
        } else {
          setIsBackendWorking(false);
        }
        return;
      } catch (error) {
        setIsBackendWorking(false);
        // modal.show({
        //   header: "Backend Issue",
        //   msg: "Backend hit Failed",
        //   status: "error",
        //   footer: "",
        // });
        console.log(error);
      }
    }
    const intervalId = setInterval(() => {
      callApi();
    }, 10000);
    callApi();
    return () => {
      clearInterval(intervalId);
    };
  }, [url]);
  return { isBackendWorking };
};

export default useBackend;
