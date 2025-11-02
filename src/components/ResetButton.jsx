import React from "react";

const ResetButton = ({ setDroppedElements, setResult }) => {
  const handleReset = () => {
    setDroppedElements([]); // Clear the dropped elements
    setResult(""); // Reset the result
  };

  return (
    <button onClick={handleReset} className="reset-button">
      Reset
    </button>
  );
};

export default ResetButton;
