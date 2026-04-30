import React from "react";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
const validEndPoints = ["/production"];

const Footer = ({ data, prodType, userLoginDetails }) => {
  const location = useLocation();
  const endPoint = location.pathname;
  const { user } = userLoginDetails;

  const productionSubType = useSelector(
    (state) =>
      state?.productionDetails?.productionDetails?.productionSubType?.UnitName
  );
  const modelName = data?.modelName?.ModelName;

  const isValidEndPoint = validEndPoints.find((e) => e === endPoint);

  return (
    <div className="w-full p-3 flex items-center justify-evenly bg-[#367f5780] h-[5%] text-black absolute bottom-0 font-bold tracking-wider">
      <p>StateCode: {data?.stateCode}</p>
      <p>Model: {modelName}</p>
      {!isValidEndPoint && <p>SBU : {data?.sbuName}</p>}
      <p>Production Year: {data?.prodYear}</p>
      <p>Operator Id: {user?.SMFDBUserName}</p>
      {isValidEndPoint && prodType.UnitName && (
        <p>Unit Type: {prodType.UnitName}</p>
      )}
      {isValidEndPoint && productionSubType && <p>PCB: {productionSubType}</p>}
    </div>
  );
};

export default Footer;
