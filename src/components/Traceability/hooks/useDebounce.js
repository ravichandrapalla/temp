import { useEffect, useState } from "react";

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Update the debounced value after the specified delay
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Clear the previous timeout if the value changes during the delay
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]); // Re-run the effect whenever value or delay changes

  return debouncedValue;
}

export default useDebounce;
