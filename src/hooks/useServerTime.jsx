import React, { useState, useEffect } from "react";

function useTimer(formattedTime) {
  const [time, setTime] = useState(formattedTime);
  const [num, setNum] = useState(0);

  useEffect(() => {
    if (!time) return;
    console.log("time --->", time);
    const intervalId = setInterval(() => {
      setTime((prev) => prev + "2");
      console.log(time);
    }, 1000);
    return () => {
      clearInterval(intervalId);
    };
  }, []);
  return time;
}

export default useTimer;
