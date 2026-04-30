import React, { useState, useEffect } from "react";
function RealTimeClock({ initialDateTime }) {
  const currDate = initialDateTime.split(" ")[0];
  const [currentTime, setCurrentTime] = useState(new Date(initialDateTime));

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentTime((prevTime) => {
        const newTime = new Date(prevTime.getTime() + 1000);
        return newTime;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  return (
    <div className="flex flex-col justify-start mr-2 bg-[#2f1847]">
      <div className="py-1 px-2 text-white w-full border-b ">{currDate}</div>
      <div className="py-1 px-2 text-white w-full">{formattedTime}</div>
    </div>
  );
}
export default RealTimeClock;
