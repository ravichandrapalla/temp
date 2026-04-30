import React from "react";
import SearchBarWithFieldToggle from "./ui/SearchBar";
import { useSelector } from "react-redux";
import MyPage from "./MainPage";
import MainPage from "./MainPage";

const SearchSerialNumber = ({ label }) => {
  const onSearch = (text) => {
    console.log("search --> ", text);
  };
  const handleGetDetailsBySerialNumber = () => {
    const payload = {
      type: "",
      PartSlNo: "BCULA02145",
      SbuID: 1,
      Model: "M3",
    };
  };

  return (
    <div className="flex flex-col">
      <div>
        {/* <SearchBarWithFieldToggle onSearch={onSearch} label={label} /> */}
        <MainPage label={label} />
      </div>
    </div>
  );
};

export default SearchSerialNumber;
