import React, { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
const SingleSelectDropdown = ({
  options,
  selectedOption,
  setSelectedOption,
  disabled = false,
  label,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isOpen && !event.target.closest(".relative.inline-block")) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleOptionClick = (option) => {
    if (!disabled) {
      setSelectedOption(option);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative inline-block w-64">
      <div
        className={`bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-md flex items-center justify-between w-full border ${
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
        }`}
        onClick={() => {
          if (!disabled) {
            setIsOpen(!isOpen);
          }
        }}
      >
        <span>{selectedOption || label}</span>
        <ChevronDown size={20} className="text-gray-500" />
      </div>
      {isOpen && (
        <div className="absolute z-10 mt-2 bg-white border border-gray-300 shadow-md rounded-md w-full">
          <ul className="p-2">
            {options.map((option, index) => (
              <li
                key={index}
                className={`p-2 cursor-pointer flex items-center font-semibold text-black ${
                  option === selectedOption
                    ? "bg-gray-300"
                    : "hover:bg-gray-100"
                }`}
                onClick={() => handleOptionClick(option)}
              >
                {option}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
export default SingleSelectDropdown;
