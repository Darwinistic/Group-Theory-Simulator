import React, { useState } from "react";
import DropField from "./DropField";

const DropArea = ({ onDropComplete }) => {
  const [droppedElements, setDroppedElements] = useState([]);
  const [hoverIndex, setHoverIndex] = useState(null);

  const handleDrop = (e, index) => {
    e.preventDefault();
    const element = e.dataTransfer.getData("text"); // Retrieve dragged element
    const newDroppedElements = [...droppedElements];
    newDroppedElements.splice(index, 0, element); // Insert element at the correct index
    setDroppedElements(newDroppedElements);
    setHoverIndex(null);
    if (onDropComplete) onDropComplete(newDroppedElements);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault(); // Allow drop
    setHoverIndex(index);
  };

  const handleDragLeave = () => {
    setHoverIndex(null);
  };

  return (
    <div className="drop-fields">
      {droppedElements.length === 0 ? (
        <DropField
          isPlaceholder
          onDragOver={(e) => handleDragOver(e, 0)}
          onDrop={(e) => handleDrop(e, 0)}
        />
      ) : (
        droppedElements.map((element, index) => (
          <React.Fragment key={index}>
            {hoverIndex === index && (
              <DropField
                isPlaceholder
                onDragOver={(e) => handleDragOver(e, index)}
                onDrop={(e) => handleDrop(e, index)}
                onDragLeave={handleDragLeave}
              />
            )}
            <DropField content={element} />
          </React.Fragment>
        ))
      )}
      {hoverIndex === droppedElements.length && (
        <DropField
          isPlaceholder
          onDragOver={(e) => handleDragOver(e, droppedElements.length)}
          onDrop={(e) => handleDrop(e, droppedElements.length)}
          onDragLeave={handleDragLeave}
        />
      )}
    </div>
  );
};

export default DropArea;
