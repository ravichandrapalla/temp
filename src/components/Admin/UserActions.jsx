import React, { useState } from "react";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import AddUser from "./AddUser/AddUser";
import UpdateUser from "./UpdateUser/UpdateUser";

const tabsArray = ["ADD USER", "UPDATE USER"];

const UserActions = () => {
  const [value, setValue] = useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <div className="w-full h-[95%] overflow-hidden">
      <div className=" flex flex-col border-b-2 overflow-hidden ">
        <div className="h-full overflow-hidden w-full">
          <Tabs
            value={value}
            onChange={handleChange}
            sx={{
              // padding: "1rem",
              display: "flex",
              height: "100%",
              overflow: "hidden",
            }}
          >
            {tabsArray.map((t, index) => (
              <Tab
                label={t}
                key={t}
                sx={{
                  width: "30%",
                  "&:hover": {
                    backgroundColor: "transparent",
                  },
                  backgroundColor: value === index ? "#d1d5db" : "white",
                  // color: "tomato",s
                }}
              />
            ))}
          </Tabs>
        </div>
      </div>
      <div className="h-[80%] fixed w-full overflow-auto">
        {value === 0 && <AddUser />}
        {value === 1 && <UpdateUser />}
      </div>
    </div>
  );
};

export default UserActions;
