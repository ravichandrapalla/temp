import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import GetButtons from "./ModalButtons";

const ServerClock = ({ serverTimeUrl, syncInterval = 100000 }) => {
  const [time, setTime] = useState(null);
  const offsetRef = useRef(0);

  // Fetch server time & calculate offset
  const syncWithServer = async () => {
    try {
      const res = await axios.get(serverTimeUrl);
      const serverTime = res?.data?.data?.[0]?.ServerDateTime;

      if (!serverTime) return;

      const serverDate = new Date(serverTime.replace(" ", "T"));
      offsetRef.current = serverDate.getTime() - Date.now();

      setTime(new Date(Date.now() + offsetRef.current));
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
    }
  };

  // Initial sync + periodic re-sync
  useEffect(() => {
    syncWithServer();

    const resyncInterval = setInterval(syncWithServer, syncInterval);
    return () => clearInterval(resyncInterval);
  }, [serverTimeUrl, syncInterval]);

  // High-precision ticking
  useEffect(() => {
    const tick = setInterval(() => {
      setTime(new Date(Date.now() + offsetRef.current));
    }, 1000);

    return () => clearInterval(tick);
  }, []);

  if (!time) return null;

  const date = time.toLocaleDateString();
  const formattedTime = time.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  return (
    <div className="flex flex-col justify-start mr-2 bg-[#2f1847]">
      <div className="py-1 px-2 text-white w-full border-b">{date}</div>
      <div className="py-1 px-2 text-white w-full">{formattedTime}</div>
    </div>
  );
};

export default ServerClock;
