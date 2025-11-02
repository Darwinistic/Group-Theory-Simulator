import React, { useState, useEffect } from "react";

const MultiplyButton = ({ result, onMultiply }) => {
  const [animatedResult, setAnimatedResult] = useState(result);

  useEffect(() => {
    if (result !== animatedResult) {
      setAnimatedResult(result);
    }
  }, [result]);

  return (
    <div>
      <button onClick={onMultiply}>Multiply</button>
      <h4 className={`result ${animatedResult !== undefined ? "animate" : ""}`}>
        Result:{" "}
        {animatedResult !== undefined || animatedResult === 0
          ? animatedResult
          : "No result"}
      </h4>
    </div>
  );
};

export default MultiplyButton;
