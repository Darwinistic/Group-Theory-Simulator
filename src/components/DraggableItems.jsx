import React from "react";

const DraggableItems = ({ elements, onDragStart }) => {
  return (
    <div className="draggable-items">
      {elements.map((element) => (
        <div
          key={element}
          className="draggable-item"
          draggable
          onDragStart={(e) => onDragStart(e, element)}
        >
          {element}
        </div>
      ))}
    </div>
  );
};

export default DraggableItems;
