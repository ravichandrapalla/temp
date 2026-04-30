import { useNavigate } from "react-router-dom";
import React from "react";

const BackButton = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length <= 1) {
      navigate("/");
    } else {
      navigate(-1);
    }
  };

  return (
    <button
      onClick={handleBack}
      className="bg-gray-300 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded"
    >
      Back
    </button>
  );
};

export default BackButton;
