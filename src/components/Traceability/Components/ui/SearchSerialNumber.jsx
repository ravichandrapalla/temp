import React from "react";
import SearchBarWithFieldToggle from "./SearchBar";

const SearchSerialNumber = () => {
  const onSearch = (text) => {
    console.log("search --> ", text);
  };
  return (
    <div className="flex flex-col">
      <div>
        <SearchBarWithFieldToggle
          onSearch={onSearch}
          label={"Search By Serial Number"}
        />
      </div>
    </div>
  );
};

export default SearchSerialNumber;
