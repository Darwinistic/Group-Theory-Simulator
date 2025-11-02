import React from "react";

const DropFields = ({
  droppedElements,
  setDroppedElements,
  draggingElement,
  hoverIndex,
  hoverPosition,
  setHoverIndex,
  setHoverPosition,
}) => {
  const handleDrop = (e, index, position) => {
    e.preventDefault();
    const newDroppedElements = [...droppedElements];
    if (position === "left") {
      newDroppedElements.splice(index, 0, draggingElement);
    } else if (position === "right") {
      newDroppedElements.splice(index + 1, 0, draggingElement);
    }
    setDroppedElements(newDroppedElements);
    setHoverIndex(null);
    setHoverPosition(null);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    const fieldRect = e.target.getBoundingClientRect();
    const position =
      e.clientX < fieldRect.left + fieldRect.width / 2 ? "left" : "right";
    setHoverIndex(index);
    setHoverPosition(position);
  };

  return (
    <div className="drop-fields">
      {droppedElements.length === 0 ? (
        <div
          className="drop-field empty"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDrop(e, 0, "left")}
        >
          Drop Here
        </div>
      ) : (
        droppedElements.map((element, index) => (
          <div
            key={index}
            className={`drop-field ${
              hoverIndex === index && hoverPosition === "left"
                ? "highlight-left"
                : hoverIndex === index && hoverPosition === "right"
                ? "highlight-right"
                : ""
            }`}
            onDragOver={(e) => handleDragOver(e, index)}
            onDrop={(e) => handleDrop(e, index, hoverPosition)}
          >
            {hoverIndex === index && hoverPosition === "left" && (
              <div className="placeholder"></div>
            )}
            {element}
            {hoverIndex === index && hoverPosition === "right" && (
              <div className="placeholder"></div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default DropFields;
